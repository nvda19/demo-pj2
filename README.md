# 📰 Tin Tức - Ứng dụng Tin Tức Full-Stack

Ứng dụng tin tức đầy đủ tính năng với **Node.js + Express + MongoDB** (backend) và **HTML/CSS/JS** thuần (frontend).

---

## 🏗️ Cấu trúc dự án

```
news-app/
├── backend/
│   ├── config/
│   │   └── db.js              # Kết nối MongoDB
│   ├── middleware/
│   │   └── auth.js            # JWT Authentication middleware
│   ├── models/
│   │   ├── User.js            # Schema người dùng
│   │   └── Article.js         # Schema bài viết
│   ├── routes/
│   │   ├── auth.js            # API đăng nhập/đăng ký
│   │   └── articles.js        # API bài viết (CRUD)
│   ├── .env.example           # Mẫu biến môi trường
│   ├── server.js              # Entry point Express
│   ├── seed.js                # Dữ liệu mẫu
│   └── package.json
└── frontend/
    ├── css/
    │   └── style.css          # Stylesheet chính
    ├── js/
    │   └── api.js             # API client + utilities
    ├── index.html             # Trang chủ
    ├── article.html           # Chi tiết bài viết
    ├── login.html             # Đăng nhập
    ├── register.html          # Đăng ký
    └── admin.html             # Trang quản trị
```

---

## 🚀 Hướng dẫn cài đặt

### Yêu cầu hệ thống

- Node.js >= 16
- MongoDB >= 6 (local hoặc MongoDB Atlas)
- Trình duyệt hiện đại

### 1. Cài đặt Backend

```bash
cd backend
npm install

# Sao chép file cấu hình
cp .env.example .env

# Chỉnh sửa .env theo môi trường của bạn
# MONGODB_URI=mongodb://localhost:27017/newsapp
# JWT_SECRET=your_secret_key_here
```

### 2. Khởi động MongoDB

```bash
# Nếu dùng MongoDB local
mongod

# Hoặc dùng MongoDB Atlas, chỉnh MONGODB_URI trong .env
```

### 3. Seed dữ liệu mẫu

```bash
cd backend
npm run seed
```

Output:

```
✅ Seed dữ liệu thành công!
👤 Tài khoản admin: admin@newsapp.vn / 123456
✍️  Tài khoản tác giả: an@newsapp.vn / 123456
```

### 4. Khởi động Backend

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Server chạy tại: `http://localhost:5000`

### 5. Mở Frontend

```bash
# Dùng VS Code Live Server hoặc bất kỳ HTTP server nào
# Mở file frontend/index.html trong trình duyệt
# Hoặc dùng:
npx serve frontend

# Hoặc Python:
cd frontend && python -m http.server 3000
```

---

## 🔑 API Endpoints

### Authentication

| Method | Endpoint             | Mô tả                         |
| ------ | -------------------- | ----------------------------- |
| POST   | `/api/auth/register` | Đăng ký tài khoản             |
| POST   | `/api/auth/login`    | Đăng nhập                     |
| GET    | `/api/auth/me`       | Thông tin người dùng hiện tại |
| PUT    | `/api/auth/profile`  | Cập nhật hồ sơ                |

### Articles

| Method | Endpoint                     | Mô tả                                       |
| ------ | ---------------------------- | ------------------------------------------- |
| GET    | `/api/articles`              | Lấy danh sách bài viết (có phân trang, lọc) |
| GET    | `/api/articles/trending`     | Top 5 bài xem nhiều nhất                    |
| GET    | `/api/articles/:slug`        | Chi tiết bài viết                           |
| POST   | `/api/articles`              | Tạo bài viết mới (author/admin)             |
| PUT    | `/api/articles/:id`          | Cập nhật bài viết (author/admin)            |
| DELETE | `/api/articles/:id`          | Xóa bài viết (author/admin)                 |
| POST   | `/api/articles/:id/like`     | Thích/bỏ thích bài viết                     |
| POST   | `/api/articles/:id/comments` | Thêm bình luận                              |
| GET    | `/api/articles/admin/all`    | Quản lý bài viết (author/admin)             |

### Query Parameters (GET /api/articles)

- `page` - Số trang (mặc định: 1)
- `limit` - Số bài/trang (mặc định: 10)
- `category` - Lọc theo danh mục
- `search` - Tìm kiếm toàn văn
- `featured` - Lọc bài nổi bật (true/false)

---

## 👥 Phân quyền người dùng

| Role     | Quyền                         |
| -------- | ----------------------------- |
| `user`   | Đọc bài, bình luận, thích bài |
| `author` | + Viết, sửa, xóa bài của mình |
| `admin`  | + Quản lý toàn bộ bài viết    |

---

## ✨ Tính năng

- ✅ Trang chủ với bài viết nổi bật và trending
- ✅ Lọc theo danh mục (8 chuyên mục)
- ✅ Tìm kiếm toàn văn
- ✅ Phân trang
- ✅ Trang chi tiết bài viết
- ✅ Hệ thống bình luận
- ✅ Like/unlike bài viết
- ✅ Đăng ký / Đăng nhập (JWT)
- ✅ Trang quản trị (Dashboard + CRUD)
- ✅ Editor bài viết với rich text
- ✅ Responsive mobile
- ✅ Dữ liệu mẫu với 6 bài viết + 3 tài khoản

---

## 🛠️ Công nghệ sử dụng

**Backend:**

- Node.js + Express.js
- MongoDB + Mongoose ODM
- JWT (jsonwebtoken)
- bcryptjs (mã hóa mật khẩu)
- CORS, dotenv

**Frontend:**

- HTML5, CSS3, Vanilla JavaScript
- Google Fonts (Playfair Display + Source Sans 3)
- Fetch API (giao tiếp với backend)
- LocalStorage (lưu token)
