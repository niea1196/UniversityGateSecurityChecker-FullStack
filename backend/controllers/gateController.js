
const pool = require("../config/db");

// GET: View all gate checkpoints
exports.getGates = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM gate_checkpoints
 WHERE gate_status = 'Active'
 ORDER BY gate_id DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to retrieve gate checkpoints."
        });
    }
};

// POST: Add a new gate checkpoint
exports.createGate = async (req, res) => {
    try {
        const { campus, gate_name, gate_status } = req.body;

        if (!campus || !gate_name) {
            return res.status(400).json({
                message: "Campus and gate name are required."
            });
        }

        const result = await pool.query(
            `INSERT INTO gate_checkpoints
             (campus, gate_name, gate_status)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [campus, gate_name, gate_status || "Active"]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to add gate checkpoint."
        });
    }
};

// PUT: Update a gate checkpoint
exports.updateGate = async (req, res) => {
    try {
        const { id } = req.params;
        const { campus, gate_name, gate_status } = req.body;

        if (!campus || !gate_name || !gate_status) {
            return res.status(400).json({
                message: "Campus, gate name, and status are required."
            });
        }

        const result = await pool.query(
            `UPDATE gate_checkpoints
             SET campus = $1,
                 gate_name = $2,
                 gate_status = $3
             WHERE gate_id = $4
             RETURNING *`,
            [campus, gate_name, gate_status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Gate checkpoint not found."
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to update gate checkpoint."
        });
    }
};

// DELETE: Delete a gate checkpoint
exports.deleteGate = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM gate_checkpoints
             WHERE gate_id = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Gate checkpoint not found."
            });
        }

        res.json({
            message: "Gate checkpoint deleted successfully."
        });
    } catch (error) {
        if (error.code === "23503") {
            return res.status(409).json({
                message: "Cannot delete this checkpoint because entry logs are linked to it."
            });
        }

        console.error(error.message);
        res.status(500).json({
            message: "Failed to delete gate checkpoint."
        });
    }
};
