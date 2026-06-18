// controllers/tutorController.js
const db = require('../config/db');

// 1. Create or Update Tutor Profile
exports.createProfile = async (req, res) => {
    const { subjects, area, medium, salary_range } = req.body;
    const userId = req.user.id; // Comes from the auth middleware

    if (!subjects || !area || !medium) {
        return res.status(400).json({ error: "Please fill in all required fields." });
    }

    try {
        // Check if tutor profile already exists for this user
        const [existing] = await db.query("SELECT id FROM tutors WHERE user_id = ?", [userId]);

        if (existing.length > 0) {
            // Update existing profile
            const updateSql = "UPDATE tutors SET subjects = ?, area = ?, medium = ?, salary_range = ? WHERE user_id = ?";
            await db.query(updateSql, [subjects, area, medium, salary_range, userId]);
            return res.status(200).json({ message: "Profile updated successfully!" });
        }

        // Insert new profile if it doesn't exist
        const insertSql = "INSERT INTO tutors (user_id, subjects, area, medium, salary_range) VALUES (?, ?, ?, ?, ?)";
        await db.query(insertSql, [userId, subjects, area, medium, salary_range]);

        res.status(201).json({ message: "Tutor profile created successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Server error: " + error.message });
    }
};

// 2. High-Performance Search Filters (Zero-Buffering)
exports.searchTutors = async (req, res) => {
    const { area, subject, medium } = req.query;

    try {
        // Base query with inner join to get tutor name from users table
        let sql = `
            SELECT tutors.*, users.name, users.identifier 
            FROM tutors 
            INNER JOIN users ON tutors.user_id = users.id 
            WHERE tutors.is_approved = 1
        `;
        const params = [];

        // Dynamically add search filters if provided by user
        if (area) {
            sql += " AND tutors.area LIKE ?";
            params.push(`%${area}%`);
        }
        if (subject) {
            sql += " AND tutors.subjects LIKE ?";
            params.push(`%${subject}%`);
        }
        if (medium) {
            sql += " AND tutors.medium = ?";
            params.push(medium);
        }

        // Execute query efficiently using database connection pooling
        const [tutors] = await db.query(sql, params);
        res.status(200).json(tutors);
    } catch (error) {
        res.status(500).json({ error: "Search failed: " + error.message });
    }
};