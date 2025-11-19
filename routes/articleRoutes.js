// routes/articleRoutes.js
const express = require("express");
const router = express.Router();

const articleController = require("../controllers/articleController");
const cache = require("../middleware/cacheMiddleware");

// Homepage - maps to homePage()
router.get("/", cache(180), articleController.homePage);

// Category page - also uses homePage() with ?category=
router.get("/category/:slug", cache(180), async (req, res, next) => {
    req.query.category = req.params.slug;
    articleController.homePage(req, res, next);
});

// Single Article page
router.get("/article/:slug", cache(600), articleController.viewArticle);

// Search route
router.get("/search", cache(120), articleController.search);

// Admin pages
router.get("/admin/dashboard", articleController.adminDashboard);
router.get("/admin/create", articleController.getCreatePage);
router.post("/admin/create", articleController.createArticle);
router.get("/admin/edit/:id", articleController.getEditPage);
router.post("/admin/edit/:id", articleController.updateArticle);
router.get("/admin/delete/:id", articleController.deleteArticle);

module.exports = router;
