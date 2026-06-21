const mongoose = require("mongoose");

const ArticleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Vui lòng nhập tiêu đề"],
    trim: true,
    maxlength: [200, "Tiêu đề không quá 200 ký tự"],
  },
  slug: {
    type: String,
    unique: true,
  },
  summary: {
    type: String,
    required: [true, "Vui lòng nhập tóm tắt"],
    maxlength: [500, "Tóm tắt không quá 500 ký tự"],
  },
  content: {
    type: String,
    required: [true, "Vui lòng nhập nội dung"],
  },
  thumbnail: {
    type: String,
    default: null,
  },
  categories: [
    {
      type: String,
      required: [true, "Vui lòng chọn danh mục"],
      enum: [
        "Thời sự",
        "Thế giới",
        "Kinh tế",
        "Công nghệ",
        "Thể thao",
        "Giải trí",
        "Sức khỏe",
        "Giáo dục",
      ],
    },
  ],
  category: {
    type: String,
    required: [true, "Vui lòng chọn danh mục"],
    enum: [
      "Thời sự",
      "Thế giới",
      "Kinh tế",
      "Công nghệ",
      "Thể thao",
      "Giải trí",
      "Sức khỏe",
      "Giáo dục",
    ],
  },
  tags: [
    {
      type: String,
      trim: true,
    },
  ],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  status: {
    type: String,
    enum: ["draft", "pending", "published", "archived", "rejected"],
    default: "draft",
  },
  rejectReason: {
    type: String,
    default: "",
    maxlength: [500, "Lý do từ chối không quá 500 ký tự"],
  },
  rejectedAt: {
    type: Date,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  views: {
    type: Number,
    default: 0,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  dislikes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  comments: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      name: String,
      content: String,
      createdAt: { type: Date, default: Date.now },
      replies: [
        {
          user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          name: String,
          content: String,
          createdAt: { type: Date, default: Date.now },
        },
      ],
    },
  ],
  publishedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto-generate slug from title
ArticleSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    const vietnameseMap = {
      à: "a",
      á: "a",
      ả: "a",
      ã: "a",
      ạ: "a",
      ă: "a",
      ằ: "a",
      ắ: "a",
      ẳ: "a",
      ẵ: "a",
      ặ: "a",
      â: "a",
      ầ: "a",
      ấ: "a",
      ẩ: "a",
      ẫ: "a",
      ậ: "a",
      è: "e",
      é: "e",
      ẻ: "e",
      ẽ: "e",
      ẹ: "e",
      ê: "e",
      ề: "e",
      ế: "e",
      ể: "e",
      ễ: "e",
      ệ: "e",
      ì: "i",
      í: "i",
      ỉ: "i",
      ĩ: "i",
      ị: "i",
      ò: "o",
      ó: "o",
      ỏ: "o",
      õ: "o",
      ọ: "o",
      ô: "o",
      ồ: "o",
      ố: "o",
      ổ: "o",
      ỗ: "o",
      ộ: "o",
      ơ: "o",
      ờ: "o",
      ớ: "o",
      ở: "o",
      ỡ: "o",
      ợ: "o",
      ù: "u",
      ú: "u",
      ủ: "u",
      ũ: "u",
      ụ: "u",
      ư: "u",
      ừ: "u",
      ứ: "u",
      ử: "u",
      ữ: "u",
      ự: "u",
      ỳ: "y",
      ý: "y",
      ỷ: "y",
      ỹ: "y",
      ỵ: "y",
      đ: "d",
      À: "A",
      Á: "A",
      Ả: "A",
      Ã: "A",
      Ạ: "A",
      Đ: "D",
    };
    let slug = this.title.toLowerCase();
    for (let [key, val] of Object.entries(vietnameseMap)) {
      slug = slug.split(key).join(val);
    }
    slug = slug
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
    this.slug = slug + "-" + Date.now();
  }
  if (
    this.isModified("status") &&
    this.status === "published" &&
    !this.publishedAt
  ) {
    this.publishedAt = new Date();
  }
  next();
});

// Index for search
ArticleSchema.index({ title: "text", summary: "text", content: "text" });
ArticleSchema.index({ category: 1, status: 1 });
ArticleSchema.index({ publishedAt: -1 });

module.exports = mongoose.model("Article", ArticleSchema);
