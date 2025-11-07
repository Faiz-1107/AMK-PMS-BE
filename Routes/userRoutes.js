const express = require("express");
const router = express.Router();
const { verifyToken, verifyAdmin, verifyAdminOrOwner } = require("../Middleware/auth");
const {
  createUser,
  getUser,
  getUserById,
  getCurrentUser,
  updateUser,
  deleteUser,
  loginUser,
  addUser
} = require("../Controller/userController");

// Public routes (no authentication required)
router.post("/submit", createUser);
router.post("/login", loginUser);

// Protected routes (authentication required)
// Get current user profile
router.get("/me", verifyToken, getCurrentUser);

// Get all users (Admin only) 
router.get("/", verifyToken, verifyAdmin, getUser);

// Get user by ID (Admin or own user)
router.get("/:id", verifyToken, verifyAdminOrOwner, getUserById); 

// Update user (Admin or own user)
router.put("/update/:id", verifyToken, verifyAdminOrOwner, updateUser);

// Delete user (Admin only, cannot delete themselves)
router.delete("/delete/:id", verifyToken, verifyAdmin, deleteUser);

router.post("/add", verifyToken, verifyAdmin, addUser);

module.exports = router;
