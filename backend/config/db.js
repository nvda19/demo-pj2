const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/news-app";
    if (!process.env.MONGODB_URI) {
      console.warn(
        "⚠️ MONGODB_URI not set in .env — falling back to mongodb://127.0.0.1:27017/news-app",
      );
    }
    const conn = await mongoose.connect(uri, {
      // mongoose v7 no longer requires these options, but keep for compatibility
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
