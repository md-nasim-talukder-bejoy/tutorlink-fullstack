const express = require('express');
const helmet = require('helmet');
require('dotenv').config();

const app = express();

// Use helmet middleware for cross-site scripting (XSS) and security headers
app.use(helmet());

// Regular express body parsers for json and url-encoded forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Link the public folder so HTML, CSS, and JS can be served
app.use(express.static('public'));

// Basic health check endpoint to see if server works
app.get('/api/status', (req, res) => {
    res.json({ message: "Server is up and running perfectly!" });
});

// Link the authentication routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Link the tutor profile and search routes
const tutorRoutes = require('./routes/tutorRoutes');
app.use('/api/tutors', tutorRoutes);

// Define the port from env file or default to 5000
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server started successfully on port ${PORT}`);
});