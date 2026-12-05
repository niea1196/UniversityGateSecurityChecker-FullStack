const express = require("express");
const router = express.Router();

const { verifyBarcode } = require("../controllers/scannerController");

// Verify a student barcode
router.post("/verify", verifyBarcode);

module.exports = router;
