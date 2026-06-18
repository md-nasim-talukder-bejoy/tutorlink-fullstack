// routes/tutorRoutes.js
const express = require('express');
const router = express.Router();
const tutorController = require('../controllers/tutorController');
const verifyToken = require('../middleware/authMiddleware');

// Route to setup/update profile (Protected: needs valid JWT token)
router.post('/setup', verifyToken, tutorController.createProfile);

// Route to search tutors (Public: anyone can search)
router.get('/search', tutorController.searchTutors);

module.exports = router;