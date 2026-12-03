
const pool = require("../config/db");

// GET: View all users and search users
exports.getUsers = async (req, res) => {
    try {
        const search = req.query.search || "";

        const result = await pool.query(
            `SELECT * FROM users
             WHERE user_name ILIKE $1
             OR barcode ILIKE $1
             OR user_course ILIKE $1
             ORDER BY user_id DESC`,
            [`%${search}%`]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Failed to retrieve users." });
    }
};

// POST: Add a new user
exports.createUser = async (req, res) => {
    try {
        const {
            barcode,
            user_name,
            user_course,
            contact_number,
            user_status
        } = req.body;

        if (!barcode || !user_name || !user_course) {
            return res.status(400).json({
                message: "Barcode, name, and course are required."
            });
        }

        const result = await pool.query(
            `INSERT INTO users
             (barcode, user_name, user_course, contact_number, user_status)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                barcode,
                user_name,
                user_course,
                contact_number || null,
                user_status || "Active"
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "This barcode is already registered."
            });
        }

        console.error(error.message);
        res.status(500).json({ message: "Failed to add user." });
    }
};

// PUT: Update a user
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            barcode,
            user_name,
            user_course,
            contact_number,
            user_status
        } = req.body;

        if (!barcode || !user_name || !user_course) {
            return res.status(400).json({
                message: "Barcode, name, and course are required."
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET barcode = $1,
                 user_name = $2,
                 user_course = $3,
                 contact_number = $4,
                 user_status = $5
             WHERE user_id = $6
             RETURNING *`,
            [
                barcode,
                user_name,
                user_course,
                contact_number || null,
                user_status || "Active",
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "This barcode is already registered."
            });
        }

        console.error(error.message);
        res.status(500).json({ message: "Failed to update user." });
    }
};

// DELETE: Delete a user
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM users WHERE user_id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        res.json({ message: "User deleted successfully." });
    } catch (error) {
        if (error.code === "23503") {
            return res.status(409).json({
                message: "Cannot delete this user because related records exist."
            });
        }

        console.error(error.message);
        res.status(500).json({ message: "Failed to delete user." });
    }
};
