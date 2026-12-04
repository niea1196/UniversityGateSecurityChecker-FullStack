
const express = require("express");
const router = express.Router();

const { getLogs } = require("../controllers/logController");

// GET all entry logs
router.get("/", getLogs);

module.exports = router;
