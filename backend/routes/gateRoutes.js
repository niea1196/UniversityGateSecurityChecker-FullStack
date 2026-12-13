
const express = require("express");
const router = express.Router();

const {
    getGates,
    createGate,
    updateGate,
    deleteGate
} = require("../controllers/gateController");

router.get("/", getGates);

router.post("/", createGate);

router.put("/:id", updateGate);

router.delete("/:id", deleteGate);

module.exports = router;
