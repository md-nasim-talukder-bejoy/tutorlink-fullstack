// controllers/authController.js
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// Helper function to send email via Nodemailer
const sendOTPEmail = async (email, otp) => {
    // Configure the mail server settings using environment variables
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your Tuition Finder OTP Code',
        text: `Your OTP code for verification is: ${otp}. It will expire in 5 minutes.`
    };

    // Send the actual mail asynchronously
    await transporter.sendMail(mailOptions);
};

// 1. Request OTP Controller
exports.requestOTP = async (req, res) => {
    const { identifier } = req.body; // Expecting email or phone number

    if (!identifier) {
        return res.status(400).json({ error: "Please provide an email or phone number" });
    }

    try {
        // Generate a random 6-digit number
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        // Set expiry time to 5 minutes from now
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Store OTP in database using connection pooling (Async/Await)
        const sql = "INSERT INTO otp_verifications (identifier, otp_code, expires_at) VALUES (?, ?, ?)";
        await db.query(sql, [identifier, otpCode, expiresAt]);

        // If it is an email, send it using nodemailer
        if (identifier.includes('@')) {
            await sendOTPEmail(identifier, otpCode);
        } else {
            // For production, you will integrate Bangladeshi SMS API here
            console.log(`SMS OTP sent to ${identifier}: ${otpCode}`);
        }

        res.status(200).json({ message: "OTP sent successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Server error while sending OTP: " + error.message });
    }
};

// 2. Register User Controller (Verifies OTP and creates account)
exports.register = async (req, res) => {
    const { name, identifier, password, role, otp } = req.body;

    if (!name || !identifier || !password || !role || !otp) {
        return res.status(400).json({ error: "All fields are required" });
    }

    try {
        // Check if the OTP is valid and not expired
        const [otpRows] = await db.query(
            "SELECT * FROM otp_verifications WHERE identifier = ? AND otp_code = ? AND expires_at > NOW() ORDER BY id DESC LIMIT 1",
            [identifier, otp]
        );

        if (otpRows.length === 0) {
            return res.status(400).json({ error: "Invalid or expired OTP code" });
        }

        // Check if user already exists
        const [userRows] = await db.query("SELECT id FROM users WHERE identifier = ?", [identifier]);
        if (userRows.length > 0) {
            return res.status(400).json({ error: "User already registered with this email/phone" });
        }

        // Encrypt the password using Bcrypt for ultimate security
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert new user into database
        const insertUserSql = "INSERT INTO users (name, identifier, password, role) VALUES (?, ?, ?, ?)";
        const [result] = await db.query(insertUserSql, [name, identifier, hashedPassword, role]);

        // Clean up: delete the used OTP from database
        await db.query("DELETE FROM otp_verifications WHERE identifier = ?", [identifier]);

        res.status(201).json({ message: "User registered successfully!", userId: result.insertId });
    } catch (error) {
        res.status(500).json({ error: "Registration failed: " + error.message });
    }
};

// 3. Login Controller (Validates credentials and gives JWT token)
exports.login = async (req, res) => {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
        return res.status(400).json({ error: "Please enter all fields" });
    }

    try {
        // Find user by email or phone
        const [rows] = await db.query("SELECT * FROM users WHERE identifier = ?", [identifier]);
        if (rows.length === 0) {
            return res.status(400).json({ error: "Invalid credentials" });
        }

        const user = rows[0];

        // Compare entered password with the encrypted database hash
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid credentials" });
        }

        // Create a protected session using JSON Web Token (JWT)
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' } // Session valid for 1 day
        );

        res.status(200).json({
            message: "Logged in successfully!",
            token: token,
            user: { id: user.id, name: user.name, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ error: "Login failed: " + error.message });
    }
};