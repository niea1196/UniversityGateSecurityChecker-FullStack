const express = require("express");
const router = express.Router();

const { verifyBarcode } = require("../controllers/scannerController");

router.post("/verify", verifyBarcode);

module.exports = router;
