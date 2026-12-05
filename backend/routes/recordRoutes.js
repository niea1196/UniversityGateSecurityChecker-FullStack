
const express = require("express");
const router = express.Router();

const { getRecords } = require("../controllers/recordController");

// GET all security records
router.get("/", getRecords);

module.exports = router;
