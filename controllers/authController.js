// controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const createToken = (user) => {
    return jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

exports.getLoginPage = (req, res) => res.render('login', { title: 'Login' });
exports.getRegisterPage = (req, res) => res.render('register', { title: 'Register' });

exports.register = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { name, email, password } = req.body;
        let user = await User.findOne({ where: { email }});
        if (user) return res.status(400).json({ message: 'Email exists' });

        user = await User.create({ name, email, password, role: 'editor' });
        const token = createToken(user);
        res.cookie('token', token, { httpOnly: true });
        res.redirect('/');
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email }});
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = createToken(user);
        res.cookie('token', token, { httpOnly: true });
        res.redirect('/admin/dashboard');
    } catch (err) {
        next(err);
    }
};

exports.logout = (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
};

exports.getLoginPage = (req, res) => res.render('login', { title: 'Login' });
exports.getRegisterPage = (req, res) => res.render('register', { title: 'Register' });
