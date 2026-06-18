// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

// Middleware to verify if the user is logged in using JWT
module.exports = (req, res, next) => {
    // Get token from the request header
    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Access denied. No token provided." });
    }

    try {
        // Verify token using our secret key from .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Attach user info (id, role) to the request
        next(); // Move to the next controller function
    } catch (error) {
        res.status(400).json({ error: "Invalid or expired token." });
    }
};