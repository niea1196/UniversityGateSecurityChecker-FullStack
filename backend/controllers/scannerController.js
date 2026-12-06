
const pool = require("../config/db");

// Save every barcode scan to entry_logs
const saveEntryLog = async (userId, barcode, status, gateId) => {
    await pool.query(
        `INSERT INTO entry_logs
         (user_id, gate_id, scanned_barcode, verification_status)
         VALUES ($1, $2, $3, $4)`,
        [userId, gateId, barcode, status]
    );
};

// POST: Verify a student barcode
exports.verifyBarcode = async (req, res) => {
    try {
        const { barcode, gate_id } = req.body;

        if (!barcode || !/^\d{9}$/.test(barcode)) {
            return res.status(400).json({
                success: false,
                status: "Denied",
                message: "Invalid barcode. Please enter a 9-digit student ID."
            });
        }

        const result = await pool.query(
            `SELECT user_id, barcode, user_name, user_course, user_status
             FROM users
             WHERE barcode = $1`,
            [barcode]
        );

        if (result.rows.length === 0) {
           await saveEntryLog(null, barcode, "Denied", gate_id);

            return res.json({
                success: false,
                status: "Denied",
                message: "Student not found. Barcode is not registered."
            });
        }

        const student = result.rows[0];

        if (student.user_status !== "Active") {
            await saveEntryLog(student.user_id, barcode, "Denied", gate_id);

            return res.json({
                success: false,
                status: "Denied",
                message: "Student account is inactive.",
                student
            });
        }
        
        await saveEntryLog(student.user_id, barcode, "Verified", gate_id);
        
        return res.json({
            success: true,
            status: "Verified",
            message: "Student verified successfully.",
            student
        });

    } catch (error) {
        console.error("Barcode verification failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to verify student barcode or save entry log."
        });
    }
};
