
const pool = require("../config/db");

// GET: Retrieve all security records with student information
exports.getRecords = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                r.record_id,
                u.barcode,
                u.user_name,
                u.user_course,
                r.entry_date,
                r.entry_time,
                r.record_status
             FROM records r
             INNER JOIN users u
                ON r.user_id = u.user_id
             ORDER BY r.record_id DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Failed to retrieve security records:", error.message);

        res.status(500).json({
            message: "Failed to retrieve security records."
        });
    }
};
