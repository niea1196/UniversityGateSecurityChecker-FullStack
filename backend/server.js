
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const gateRoutes = require("./routes/gateRoutes");
const logRoutes = require("./routes/logRoutes");
const recordRoutes = require("./routes/recordRoutes");
const scannerRoutes = require("./routes/scannerRoutes");
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
// User CRUD routes
app.use("/api/users", userRoutes);
app.use("/api/gates", gateRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/scanner", scannerRoutes);
// Main test route
app.get("/", (req, res) => {
    res.json({
        message: "University Gate Security Checker API is running!"
    });
});

// Test Supabase database connection
app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            success: true,
            message: "Supabase database connected successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
