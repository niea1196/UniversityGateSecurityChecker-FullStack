
const express = require("express");
const router = express.Router();

const {
    getUsers,
    createUser,
    updateUser,
    deleteUser
} = require("../controllers/userController");

// GET all users / search users
router.get("/", getUsers);

// ADD a user
router.post("/", createUser);

// UPDATE a user
router.put("/:id", updateUser);

// DELETE a user
router.delete("/:id", deleteUser);

module.exports = router;
