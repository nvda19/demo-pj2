const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/auth");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

// @route POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, interests } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu phải có ít nhất 6 ký tự",
      });
    }

    const existing = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Email đã được sử dụng",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: "user",
      interests: Array.isArray(interests) ? interests : [],
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        authorRequest: user.authorRequest,
        interests: user.interests,
      },
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});
// @route POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ success: false, message: "Vui lòng nhập email và mật khẩu" });

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Email hoặc mật khẩu không đúng" });
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        authorRequest: user.authorRequest,
        interests: user.interests,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @route PUT /api/auth/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio },
      { new: true, runValidators: true },
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route PUT /api/auth/interests
router.put("/interests", protect, async (req, res) => {
  try {
    const { interests } = req.body;

    if (!Array.isArray(interests)) {
      return res.status(400).json({
        success: false,
        message: "Danh sách lĩnh vực không hợp lệ",
      });
    }

    const allowedInterests = [
      "Thời sự",
      "Thế giới",
      "Kinh tế",
      "Công nghệ",
      "Thể thao",
      "Giải trí",
      "Sức khỏe",
      "Giáo dục",
    ];

    const cleanInterests = interests.filter((item) =>
      allowedInterests.includes(item),
    );

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { interests: cleanInterests },
      { new: true, runValidators: true },
    ).select("_id name email role avatar authorRequest bio interests");

    res.json({
      success: true,
      message: "Đã cập nhật lĩnh vực quan tâm",
      user,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @route GET /api/auth/users - Get all users (admin only)
router.get("/users", protect, authorize("admin"), async (req, res) => {
  try {
    const users = await User.find()
      .select("_id name email role avatar createdAt")
      .sort({ createdAt: -1 });
    res.json({ success: true, total: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route PUT /api/auth/users/:id - Update user role (admin only)
router.put("/users/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "ctv", "admin"].includes(role)) {
      return res
        .status(400)
        .json({ success: false, message: "Role không hợp lệ" });
    }

    if (req.user._id.toString() === req.params.id && role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "Không thể thay đổi quyền của chính mình",
      });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true },
    ).select("_id name email role avatar createdAt");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Người dùng không tồn tại" });
    }
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route POST /api/auth/request-author - User requests to become author
router.post("/request-author", protect, async (req, res) => {
  try {
    if (req.user.role === "ctv" || req.user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Bạn đã là cộng tác viên hoặc admin",
      });
    }

    if (req.user.authorRequest) {
      return res.status(400).json({
        success: false,
        message: "Bạn đã gửi yêu cầu trước đó",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { authorRequest: true },
      { new: true },
    ).select("_id name email role authorRequest");
    res.json({ success: true, message: "Đã gửi yêu cầu", user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route GET /api/auth/author-requests - Get all author requests (admin only)
router.get(
  "/author-requests",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const requests = await User.find({ authorRequest: true })
        .select("_id name email role authorRequest createdAt")
        .sort({ createdAt: -1 });
      res.json({ success: true, total: requests.length, requests });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
);

// @route PUT /api/auth/author-requests/:id/approve - Approve author request (admin only)
router.put(
  "/author-requests/:id/approve",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { role: "ctv", authorRequest: false },
        { new: true },
      ).select("_id name email role authorRequest createdAt");
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "Yêu cầu không tồn tại" });
      }
      res.json({ success: true, message: "Đã chấp nhận yêu cầu", user });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  },
);

// @route PUT /api/auth/author-requests/:id/reject - Reject author request (admin only)
router.put(
  "/author-requests/:id/reject",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { authorRequest: false },
        { new: true },
      ).select("_id name email role authorRequest createdAt");
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "Yêu cầu không tồn tại" });
      }
      res.json({ success: true, message: "Đã từ chối yêu cầu", user });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  },
);

// @route DELETE /api/auth/users/:id - Delete user admin only
router.delete("/users/:id", protect, authorize("admin"), async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: "Không thể xóa chính tài khoản của mình",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Người dùng không tồn tại",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Xóa người dùng thành công",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

// @route PUT /api/auth/change-password
// @desc Change current user's password
router.put("/change-password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu hiện tại không đúng",
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: "Đổi mật khẩu thành công",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
});

module.exports = router;
