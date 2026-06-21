const express = require("express");
const router = express.Router();
const Article = require("../models/Article");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

const escapeHtml = (str = "") =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

// @GET /api/articles - Get all published articles
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, featured } = req.query;
    const query = { status: "published" };

    if (category) query.category = category;
    if (featured === "true") query.featured = true;
    if (search) query.$text = { $search: search };

    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .populate("author", "name avatar")
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select("-content -comments");

    res.json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      articles,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @GET /api/articles/admin/all - Get all articles (draft + published) for current user
router.get(
  "/admin/all",
  protect,
  authorize("ctv", "admin"),
  async (req, res) => {
    try {
      // If admin, return all articles; otherwise only articles by current user
      let query = {};
      if (req.user.role !== "admin") query.author = req.user._id;

      const articles = await Article.find(query)
        .populate("author", "name avatar")
        .sort({ createdAt: -1 })
        .select(
          "title slug category status views publishedAt createdAt summary thumbnail tags rejectReason rejectedAt _id",
        );

      res.json({
        success: true,
        total: articles.length,
        articles,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// @GET /api/articles/admin/:id - Get article detail for admin/ctv
router.get(
  "/admin/:id",
  protect,
  authorize("ctv", "admin"),
  async (req, res) => {
    try {
      const article = await Article.findById(req.params.id).populate(
        "author",
        "name avatar bio",
      );

      if (!article) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy bài viết",
        });
      }

      if (
        article.author._id.toString() !== req.user._id.toString() &&
        req.user.role !== "admin"
      ) {
        return res.status(403).json({
          success: false,
          message: "Không có quyền xem bài viết này",
        });
      }

      res.json({
        success: true,
        article,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err.message,
      });
    }
  },
);

// @GET /api/articles/trending - Get trending articles
router.get("/trending", async (req, res) => {
  try {
    const articles = await Article.find({ status: "published" })
      .populate("author", "name avatar")
      .sort({ views: -1 })
      .limit(5)
      .select("title slug thumbnail category views publishedAt author");
    res.json({ success: true, articles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/articles/upload - Upload image for article
router.post(
  "/upload",
  protect,
  authorize("ctv", "admin"),
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "Vui lòng chọn ảnh" });
      }

      const imageUrl = `/uploads/images/${req.file.filename}`;
      res.json({
        success: true,
        message: "Tải ảnh thành công",
        imageUrl,
      });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  },
);

// @GET /api/articles/:slug - Get single article
router.get("/:slug", async (req, res) => {
  try {
    const article = await Article.findOneAndUpdate(
      { slug: req.params.slug, status: "published" },
      { $inc: { views: 1 } },
      { new: true },
    )
      .populate("author", "name avatar bio")
      .populate("comments.user comments.replies.user", "name avatar");

    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });
    res.json({ success: true, article });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/articles/:id/comments - Add comment
router.post("/:id/comments", protect, async (req, res) => {
  try {
    const content = req.body.content ? req.body.content.trim() : "";

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Nội dung bình luận không được để trống",
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Bình luận không được vượt quá 1000 ký tự",
      });
    }

    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài viết",
      });
    }

    const comment = {
      user: req.user._id,
      name: req.user.name,
      content: escapeHtml(content),
    };

    article.comments.push(comment);
    await article.save();

    res.status(201).json({
      success: true,
      comment: article.comments[article.comments.length - 1],
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @POST /api/articles/:id/comments/:commentId/replies - Add reply to a comment
router.post("/:id/comments/:commentId/replies", protect, async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const content = req.body.content ? req.body.content.trim() : "";

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Nội dung phản hồi không được để trống",
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Phản hồi không được vượt quá 1000 ký tự",
      });
    }

    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài viết",
      });
    }

    const comment = article.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bình luận",
      });
    }

    const reply = {
      user: req.user._id,
      name: req.user.name,
      content: escapeHtml(content),
    };

    comment.replies.push(reply);
    await article.save();

    res.status(201).json({
      success: true,
      reply: comment.replies[comment.replies.length - 1],
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @DELETE /api/articles/:id/comments/:commentId - Delete a comment (owner or admin)
router.delete("/:id/comments/:commentId", protect, async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const article = await Article.findById(id);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });

    const comment = article.comments.id(commentId);
    if (!comment)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bình luận" });

    if (
      comment.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không có quyền xóa bình luận" });
    }

    article.comments.id(commentId).deleteOne();
    await article.save();
    res.json({ success: true, message: "Đã xóa bình luận" });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @DELETE /api/articles/:id/comments/:commentId/replies/:replyId - Delete a reply (owner or admin)
router.delete(
  "/:id/comments/:commentId/replies/:replyId",
  protect,
  async (req, res) => {
    try {
      const { id, commentId, replyId } = req.params;
      const article = await Article.findById(id);
      if (!article)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy bài viết" });

      const comment = article.comments.id(commentId);
      if (!comment)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy bình luận" });

      const reply = comment.replies.id(replyId);
      if (!reply)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy phản hồi" });

      if (
        reply.user.toString() !== req.user._id.toString() &&
        req.user.role !== "admin"
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không có quyền xóa phản hồi" });
      }

      comment.replies.id(replyId).deleteOne();
      await article.save();
      res.json({ success: true, message: "Đã xóa phản hồi" });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  },
);

// @PUT /api/articles/:id/approve - Admin approve pending article
router.put("/:id/approve", protect, authorize("admin"), async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài viết",
      });
    }

    if (article.status !== "pending" && article.status !== "rejected") {
      return res.status(400).json({
        success: false,
        message: "Chỉ có thể duyệt bài đang chờ duyệt hoặc đã bị từ chối",
      });
    }

    article.status = "published";
    article.publishedAt = new Date();
    article.rejectReason = "";
    article.rejectedAt = undefined;

    await article.save();

    res.json({
      success: true,
      message: "Đã duyệt và đăng bài viết",
      article,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @PUT /api/articles/:id/reject - Admin reject pending article with reason
router.put("/:id/reject", protect, authorize("admin"), async (req, res) => {
  try {
    const reason = req.body.reason ? req.body.reason.trim() : "";

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập lý do từ chối",
      });
    }

    if (reason.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Lý do từ chối không được vượt quá 500 ký tự",
      });
    }

    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài viết",
      });
    }

    if (article.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Chỉ có thể từ chối bài viết đang chờ duyệt",
      });
    }

    article.status = "rejected";
    article.rejectReason = escapeHtml(reason);
    article.rejectedAt = new Date();

    await article.save();

    res.json({
      success: true,
      message: "Đã từ chối bài viết",
      article,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @POST /api/articles - Create article
router.post("/", protect, authorize("ctv", "admin"), async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "summary",
      "content",
      "thumbnail",
      "category",
      "tags",
      "status",
      "featured",
    ];

    const articleData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        articleData[field] = req.body[field];
      }
    });

    articleData.author = req.user._id;

    // CTV chỉ được tạo bản nháp, không được tự đăng
    if (req.user.role === "ctv") {
      if (articleData.status === "published") {
        articleData.status = "pending";
      } else {
        articleData.status = "draft";
      }

      articleData.featured = false;
    }

    // Admin nếu không chọn status thì mặc định là draft
    if (!articleData.status) {
      articleData.status = "draft";
    }

    // Chỉ admin mới được set featured
    if (req.user.role !== "admin") {
      articleData.featured = false;
    }

    const article = await Article.create(articleData);

    res.status(201).json({
      success: true,
      article,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @PUT /api/articles/:id - Update article
router.put("/:id", protect, authorize("ctv", "admin"), async (req, res) => {
  try {
    let article = await Article.findById(req.params.id);

    if (!article) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });
    }

    if (
      article.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không có quyền chỉnh sửa" });
    }

    const allowedFields = [
      "title",
      "summary",
      "content",
      "thumbnail",
      "category",
      "tags",
      "status",
      "featured",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (req.user.role === "ctv") {
      const requestedStatus = updateData.status || article.status;

      if (requestedStatus === "published" || requestedStatus === "pending") {
        updateData.status = "pending";
        updateData.rejectReason = "";
        updateData.rejectedAt = undefined;
      } else {
        updateData.status = "draft";
      }

      updateData.featured = false;
    }

    // Chỉ admin mới được set bài nổi bật
    if (req.user.role !== "admin") {
      delete updateData.featured;
    }

    article = await Article.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, article });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
// @DELETE /api/articles/:id - Delete article
router.delete("/:id", protect, authorize("ctv", "admin"), async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });
    if (
      article.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không có quyền xóa" });
    }
    await article.deleteOne();
    res.json({ success: true, message: "Đã xóa bài viết" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/articles/:id/like - Like/unlike article
router.post("/:id/like", protect, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });

    const idx = article.likes.indexOf(req.user._id);
    if (idx === -1) {
      article.likes.push(req.user._id);
      // Remove from dislikes if user disliked before
      const dislikeIdx = article.dislikes.indexOf(req.user._id);
      if (dislikeIdx !== -1) {
        article.dislikes.splice(dislikeIdx, 1);
      }
    } else {
      article.likes.splice(idx, 1);
    }
    await article.save();
    res.json({
      success: true,
      likes: article.likes.length,
      dislikes: article.dislikes.length,
      liked: idx === -1,
      disliked: article.dislikes.indexOf(req.user._id) !== -1,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @POST /api/articles/:id/dislike - Dislike/undislike article
router.post("/:id/dislike", protect, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });

    const idx = article.dislikes.indexOf(req.user._id);
    if (idx === -1) {
      article.dislikes.push(req.user._id);
      // Remove from likes if user liked before
      const likeIdx = article.likes.indexOf(req.user._id);
      if (likeIdx !== -1) {
        article.likes.splice(likeIdx, 1);
      }
    } else {
      article.dislikes.splice(idx, 1);
    }
    await article.save();
    res.json({
      success: true,
      likes: article.likes.length,
      dislikes: article.dislikes.length,
      liked: article.likes.indexOf(req.user._id) !== -1,
      disliked: idx === -1,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
