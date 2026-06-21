const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Vui lòng nhập tên"],
      trim: true,
      minlength: [2, "Tên phải có ít nhất 2 ký tự"],
      maxlength: [50, "Tên không quá 50 ký tự"],
    },

    email: {
      type: String,
      required: [true, "Vui lòng nhập email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/,
        "Email không hợp lệ",
      ],
    },

    password: {
      type: String,
      required: [true, "Vui lòng nhập mật khẩu"],
      minlength: [6, "Mật khẩu ít nhất 6 ký tự"],
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "ctv", "admin"],
      default: "user",
    },

    interests: {
      type: [String],
      default: [],
    },

    authorRequest: {
      type: Boolean,
      default: false,
    },

    avatar: {
      type: String,
      default: null,
    },

    bio: {
      type: String,
      trim: true,
      maxlength: [200, "Giới thiệu không quá 200 ký tự"],
      default: "",
    },

    savedArticles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Article",
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Hash password before save
UserSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) {
      return next();
    }

    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive fields
UserSchema.methods.toJSON = function () {
  const obj = this.toObject();

  delete obj.password;

  return obj;
};

module.exports = mongoose.model("User", UserSchema);
