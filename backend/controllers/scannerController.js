const pool = require("../config/db");

// POST: Verify a student barcode
exports.verifyBarcode = async (req, res) => {
    try {
        const { barcode } = req.body;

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
            return res.json({
                success: false,
                status: "Denied",
                message: "Student not found. Barcode is not registered."
            });
        }

        const student = result.rows[0];

        if (student.user_status !== "Active") {
            return res.json({
                success: false,
                status: "Denied",
                message: "Student account is inactive.",
                student
            });
        }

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
            message: "Failed to verify student barcode."
        });
    }
};
