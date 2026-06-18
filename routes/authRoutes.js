// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Route to request an OTP (for registration/verification)
router.post('/request-otp', authController.requestOTP);

// Route to register a user after verifying the OTP
router.post('/register', authController.register);

// Route to login a user and get a secure JWT token
router.post('/login', authController.login);

module.exports = router;