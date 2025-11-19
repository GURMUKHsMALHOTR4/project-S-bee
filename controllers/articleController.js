// controllers/articleController.js
const Article = require('../models/Article');
const slugify = require('slugify');
const { getRedis } = require('../config/redisClient');
const { Op } = require('sequelize');

exports.homePage = async (req, res, next) => {
    try {
        const category = req.query.category || null;
        const whereClause = { isPublished: true };

        if (category && category !== 'All') {
            whereClause.category = category;
        }

        const articles = await Article.findAll({
            where: whereClause,
            order: [['publishedAt', 'DESC']],
            limit: 20,
            raw: true
        });

        res.render('index', {
            title: category ? `${category} News` : 'All News',
            articles,
            queryCategory: category
        });
    } catch (err) {
        next(err);
    }
};



exports.viewArticle = async (req, res, next) => {
    try {
        const slug = req.params.slug;
        const article = await Article.findOne({ where: { slug } });

        if (!article)
            return res.status(404).render('error', { message: 'Article not found', title: 'Not Found' });

        // Clean up content if truncated
        if (article.content && article.content.includes('[')) {
            article.content = article.content.split('[')[0].trim();
        }

        // Fetch 3 related articles from same category
        const relatedArticles = await Article.findAll({
            where: {
                category: article.category,
                slug: { [Op.ne]: slug },
            },
            order: [['publishedAt', 'DESC']],
            limit: 3,
            raw: true,
        });

        res.render('article', {
            title: article.title,
            article,
            relatedArticles,
            layout: 'layouts/layout'
        });
    } catch (err) {
        next(err);
    }
};



exports.adminDashboard = async (req, res, next) => {
    const articles = await Article.findAll({ order: [['createdAt','DESC']], raw: true });
    res.render('admin/dashboard', { title: 'Dashboard', articles, user: req.user });
};

exports.getCreatePage = (req, res) => res.render('admin/editArticle', { title: 'Create Article', article: {} });

exports.createArticle = async (req, res, next) => {
    try {
        const { title, summary, content, category } = req.body;

        const slug = slugify(title, { lower: true, strict: true });
        const image = req.file ? `/uploads/${req.file.filename}` : undefined;
        const article = await Article.create({ title, slug, summary, content, category, image, author: req.user.email });

        const io = req.app.get('io');
        if (io) io.emit('new-article', { title: article.title, slug: article.slug, publishedAt: article.publishedAt });

        res.redirect('/admin/dashboard');
    } catch (err) { next(err); }
};

exports.getEditPage = async (req, res) => {
    const article = await Article.findByPk(req.params.id, { raw: true });
    res.render('admin/editArticle', { title: 'Edit Article', article });
};

exports.updateArticle = async (req, res, next) => {
    try {
        const { title, summary, content, category } = req.body;

        const data = { title, summary, content, category };
        if (title) data.slug = slugify(title, { lower: true, strict: true });
        if (req.file) data.image = `/uploads/${req.file.filename}`;
        await Article.update(data, { where: { id: req.params.id }});
        res.redirect('/admin/dashboard');
    } catch (err) { next(err); }
};

exports.deleteArticle = async (req, res) => {
    await Article.destroy({ where: { id: req.params.id }});
    res.redirect('/admin/dashboard');
};

exports.search = async (req, res) => {
    const q = req.query.q || '';
    const whereClause = q ? {
        [Op.or]: [
            { title: { [Op.like]: `%${q}%` } },
            { summary: { [Op.like]: `%${q}%` } },
            { content: { [Op.like]: `%${q}%` } }
        ]
    } : {};
    const articles = await Article.findAll({ where: whereClause, order: [['publishedAt','DESC']], raw: true });
    res.render('index', { title: 'Search', articles });
};
