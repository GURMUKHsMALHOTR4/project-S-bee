const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/login', authController.getLoginPage);
router.get('/register', authController.getRegisterPage);

router.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  authController.register
);

router.post('/login', authController.login);
router.get('/logout', authController.logout);

module.exports = router;
