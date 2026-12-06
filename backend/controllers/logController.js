
const pool = require("../config/db");

// GET: Retrieve all entry logs with student and gate information
exports.getLogs = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                el.log_id,
                el.scanned_barcode,
                u.user_name,
                u.user_course,
                gc.gate_name,
                el.entry_date,
                el.entry_time,
                el.verification_status
             FROM entry_logs el
             LEFT JOIN users u
                ON el.user_id = u.user_id
             LEFT JOIN gate_checkpoints gc
                ON el.gate_id = gc.gate_id
             ORDER BY el.log_id DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Failed to retrieve entry logs:", error.message);

        res.status(500).json({
            message: "Failed to retrieve entry logs."
        });
    }
};
