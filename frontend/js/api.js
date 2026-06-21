const API_BASE =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000/api"
    : "/api";

class NewsAPI {
  constructor() {
    this.token = localStorage.getItem("token");
  }

  getHeaders(json = true) {
    const headers = {};

    if (json) {
      headers["Content-Type"] = "application/json";
    }

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request(path, method = "GET", body = null) {
    try {
      const options = {
        method,
        headers: this.getHeaders(),
      };

      if (body !== null) {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(API_BASE + path, options);

      let data;
      try {
        data = await response.json();
      } catch (error) {
        return {
          success: false,
          message: "Phản hồi từ máy chủ không hợp lệ",
        };
      }

      if (response.status === 401) {
        this.logout();
        window.location.href = "login.html";
        return {
          success: false,
          message: "Phiên đăng nhập đã hết hạn",
        };
      }

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Yêu cầu thất bại",
          ...data,
        };
      }

      return data;
    } catch (error) {
      console.error("API request error:", error);

      return {
        success: false,
        message: "Không thể kết nối đến máy chủ",
      };
    }
  }

  saveAuthData(data) {
    if (data.token) {
      this.token = data.token;
      localStorage.setItem("token", data.token);
    }

    if (data.user) {
      localStorage.setItem("user", JSON.stringify(data.user));
    }
  }

  // AUTH
  async register(name, email, password, interests = []) {
    const data = await this.request("/auth/register", "POST", {
      name,
      email,
      password,
      interests,
    });

    if (data && data.success) {
      this.saveAuthData(data);
    }

    return data;
  }

  async login(email, password) {
    const data = await this.request("/auth/login", "POST", {
      email,
      password,
    });

    if (data && data.success) {
      this.saveAuthData(data);
    }

    return data;
  }

  logout() {
    this.token = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  getUser() {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      this.logout();
      return null;
    }
  }

  isLoggedIn() {
    return Boolean(this.token);
  }

  isAdmin() {
    const user = this.getUser();
    return user && user.role === "admin";
  }

  isCTV() {
    const user = this.getUser();
    return user && user.role === "ctv";
  }

  canManageArticles() {
    const user = this.getUser();
    return user && (user.role === "admin" || user.role === "ctv");
  }

  // ARTICLES
  async getArticles(params = {}) {
    const cleanParams = {};

    Object.keys(params).forEach((key) => {
      if (
        params[key] !== undefined &&
        params[key] !== null &&
        params[key] !== ""
      ) {
        cleanParams[key] = params[key];
      }
    });

    const query = new URLSearchParams(cleanParams).toString();
    return this.request(query ? `/articles?${query}` : "/articles");
  }

  async getTrending() {
    return this.request("/articles/trending");
  }

  async getArticle(slug) {
    return this.request(`/articles/${encodeURIComponent(slug)}`);
  }

  async createArticle(data) {
    return this.request("/articles", "POST", data);
  }

  async updateArticle(id, data) {
    return this.request(`/articles/${encodeURIComponent(id)}`, "PUT", data);
  }

  async deleteArticle(id) {
    return this.request(`/articles/${encodeURIComponent(id)}`, "DELETE");
  }

  async likeArticle(id) {
    return this.request(`/articles/${encodeURIComponent(id)}/like`, "POST");
  }

  async dislikeArticle(id) {
    return this.request(`/articles/${encodeURIComponent(id)}/dislike`, "POST");
  }

  async addComment(id, content) {
    return this.request(
      `/articles/${encodeURIComponent(id)}/comments`,
      "POST",
      {
        content,
      },
    );
  }

  async addReply(articleId, commentId, content) {
    return this.request(
      `/articles/${encodeURIComponent(articleId)}/comments/${encodeURIComponent(
        commentId,
      )}/replies`,
      "POST",
      { content },
    );
  }

  async deleteComment(articleId, commentId) {
    return this.request(
      `/articles/${encodeURIComponent(articleId)}/comments/${encodeURIComponent(
        commentId,
      )}`,
      "DELETE",
    );
  }

  async deleteReply(articleId, commentId, replyId) {
    return this.request(
      `/articles/${encodeURIComponent(articleId)}/comments/${encodeURIComponent(
        commentId,
      )}/replies/${encodeURIComponent(replyId)}`,
      "DELETE",
    );
  }

  async getAdminArticles() {
    return this.request("/articles/admin/all");
  }

  async getAdminArticle(id) {
    return this.request(`/articles/admin/${encodeURIComponent(id)}`);
  }

  async approveArticle(id) {
    return this.request(`/articles/${encodeURIComponent(id)}/approve`, "PUT");
  }

  async rejectArticle(id, reason) {
    return this.request(`/articles/${encodeURIComponent(id)}/reject`, "PUT", {
      reason,
    });
  }

  // IMAGE UPLOAD
  async uploadImage(file) {
    try {
      const formData = new FormData();
      formData.append("image", file);

      const options = {
        method: "POST",
        headers: {},
        body: formData,
      };

      if (this.token) {
        options.headers["Authorization"] = `Bearer ${this.token}`;
      }

      const response = await fetch(API_BASE + "/articles/upload", options);

      let data;
      try {
        data = await response.json();
      } catch (error) {
        return {
          success: false,
          message: "Phản hồi từ máy chủ không hợp lệ",
        };
      }

      if (response.status === 401) {
        this.logout();
        window.location.href = "login.html";
        return {
          success: false,
          message: "Phiên đăng nhập đã hết hạn",
        };
      }

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Upload ảnh thất bại",
          ...data,
        };
      }

      return data;
    } catch (error) {
      console.error("Upload image error:", error);

      return {
        success: false,
        message: "Không thể upload ảnh",
      };
    }
  }

  // USERS - chỉ admin được dùng
  async getAllUsers() {
    return this.request("/auth/users");
  }

  async updateUserRole(userId, role) {
    return this.request(`/auth/users/${encodeURIComponent(userId)}`, "PUT", {
      role,
    });
  }

  async deleteUser(userId) {
    return this.request(`/auth/users/${encodeURIComponent(userId)}`, "DELETE");
  }

  // CTV REQUESTS
  async requestCTV() {
    return this.request("/auth/request-author", "POST");
  }

  async getCTVRequests() {
    return this.request("/auth/author-requests");
  }

  async approveCTVRequest(userId) {
    return this.request(
      `/auth/author-requests/${encodeURIComponent(userId)}/approve`,
      "PUT",
    );
  }

  async rejectCTVRequest(userId) {
    return this.request(
      `/auth/author-requests/${encodeURIComponent(userId)}/reject`,
      "PUT",
    );
  }

  // Giữ lại alias cũ để các file HTML/JS cũ chưa bị lỗi ngay
  async requestAuthor() {
    return this.requestCTV();
  }

  async getAuthorRequests() {
    return this.getCTVRequests();
  }

  async approveAuthorRequest(userId) {
    return this.approveCTVRequest(userId);
  }

  async rejectAuthorRequest(userId) {
    return this.rejectCTVRequest(userId);
  }

  async getProfile() {
    return this.request("/auth/me");
  }

  async updateProfile(name, bio) {
    const data = await this.request("/auth/profile", "PUT", {
      name,
      bio,
    });

    if (data && data.success && data.user) {
      const currentUser = this.getUser() || {};

      const updatedUser = {
        ...currentUser,
        id: data.user._id || data.user.id || currentUser.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        avatar: data.user.avatar,
        authorRequest: data.user.authorRequest,
        interests: data.user.interests,
        bio: data.user.bio,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
    }

    return data;
  }

  async changePassword(currentPassword, newPassword) {
    return this.request("/auth/change-password", "PUT", {
      currentPassword,
      newPassword,
    });
  }
  async updateInterests(interests) {
    const data = await this.request("/auth/interests", "PUT", {
      interests,
    });

    if (data && data.success && data.user) {
      const currentUser = this.getUser() || {};

      const updatedUser = {
        ...currentUser,
        id: data.user._id || data.user.id || currentUser.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        avatar: data.user.avatar,
        authorRequest: data.user.authorRequest,
        interests: data.user.interests,
        bio: data.user.bio,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
    }

    return data;
  }
}

const api = new NewsAPI();

// Utility
function timeAgo(date) {
  const now = new Date();
  const targetDate = new Date(date);

  if (Number.isNaN(targetDate.getTime())) {
    return "";
  }

  const diff = Math.floor((now - targetDate) / 1000);

  if (diff < 60) return "vừa xong";
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)} ngày trước`;

  return targetDate.toLocaleDateString("vi-VN");
}

function formatViews(n) {
  const views = Number(n) || 0;

  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M`;
  }

  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}k`;
  }

  return views.toString();
}

function categoryColor(category) {
  const colors = {
    "Thời sự": "#ef4444",
    "Thế giới": "#3b82f6",
    "Kinh tế": "#10b981",
    "Công nghệ": "#8b5cf6",
    "Thể thao": "#f59e0b",
    "Giải trí": "#ec4899",
    "Sức khỏe": "#06b6d4",
    "Giáo dục": "#84cc16",
  };

  return colors[category] || "#6b7280";
}

function toast(message, type = "success") {
  const el = document.createElement("div");

  el.className = `toast toast-${type}`;
  el.textContent = message;

  document.body.appendChild(el);

  setTimeout(() => {
    el.classList.add("show");
  }, 10);

  setTimeout(() => {
    el.classList.remove("show");

    setTimeout(() => {
      el.remove();
    }, 300);
  }, 3000);
}
