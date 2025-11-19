const express = require("express");
const router = express.Router();
const Blog = require("../../controllers/admin/blog");
const verifyToken = require("../../config/jwt");

// Admin routes
router.post("/admin/blogs", verifyToken, Blog.createBlogByAdmin);
router.get("/admin/blogs", verifyToken, Blog.getBlogsByAdmin);
router.get("/admin/blogs/:slug", verifyToken, Blog.getBlogBySlugByAdmin);
router.put("/admin/blogs/:slug", verifyToken, Blog.updateBlogBySlugByAdmin);
router.delete("/admin/blogs/:slug", verifyToken, Blog.deleteBlogBySlugByAdmin);

// Public routes
router.get("/blogs", Blog.getBlogsPublic);
router.get("/blogs/:slug", Blog.getBlogBySlugPublic);

module.exports = router;