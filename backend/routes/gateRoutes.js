
const express = require("express");
const router = express.Router();

const {
    getGates,
    createGate,
    updateGate,
    deleteGate
} = require("../controllers/gateController");

// GET all gate checkpoints
router.get("/", getGates);

// ADD a gate checkpoint
router.post("/", createGate);

// UPDATE a gate checkpoint
router.put("/:id", updateGate);

// DELETE a gate checkpoint
router.delete("/:id", deleteGate);

module.exports = router;
