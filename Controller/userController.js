const User = require("../Model/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Login API - Generate JWT Token
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        if (!process.env.JWT_SECRET_KEY) {
            console.error("JWT_SECRET_KEY is not set in environment variables");
            return res.status(500).json({
                message: "Server configuration error",
                error: "JWT_SECRET_KEY is missing. Please set it in your .env file."
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET_KEY,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
        });
    } catch (err) {
        console.error("Login error:", err);
        console.error("Error details:", {
            message: err.message,
            stack: err.stack,
            name: err.name
        });
        res.status(500).json({
            message: "Server error",
            error: err.message || String(err) || "Unknown error occurred"
        });
    }
};

// Add user in Modal
const addUser = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            country,
            state,
            city,
            password,
            confirmPassword,
            organization,
            role,
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email, and password are required"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const hashedConfirmPassword = confirmPassword ? await bcrypt.hash(confirmPassword, 10) : undefined;

        const newUser = new User({
            name,
            email,
            phone,
            country,
            state,
            city,
            password: hashedPassword,
            confirmPassword: hashedConfirmPassword,
            organization,
            role: role || 'user'
        });

        await newUser.save();
        res.status(201).json({ message: "User saved successfully!" });
    } catch (err) {
        console.error("Error saving user:", err);
        res.status(500).json({
            message: "Failed to save user",
            error: err.message || String(err),
        });
    }
};

// Create User Signup
const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;


        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'user'
        });

        await newUser.save();
        res.status(201).json({ message: "User saved successfully!" });
    } catch (err) {
        console.error("Error saving user:", err);
        res.status(500).json({
            message: "Failed to save user",
            error: err.message || err,
        });
    }
};

// Get All Users (Admin only)
const getUser = async (req, res) => {
    try {
        const users = await User.find().select('-password -confirmPassword');
        res.status(200).json({ message: "Fetched successfully!", data: users });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch users", error: err });
    }
};

// Get User By ID (Admin or own user)
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('-password -confirmPassword');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "User fetched successfully!", data: user });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch user", error: err });
    }
};

// Get Current User Profile
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password -confirmPassword');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "User fetched successfully!", data: user });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch user", error: err });
    }
};

// Update User (Admin can update anyone, User can only update themselves)
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, role } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        if (role && req.user.role === 'admin') {
            updateData.role = role;
        }

        const updated = await User.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password -confirmPassword');

        res.status(200).json({ message: "User updated successfully", data: updated });
    } catch (err) {
        console.error("Update error:", err);
        res.status(500).json({ message: "Update failed", error: err.message });
    }
};

// Delete User (Admin can delete anyone except themselves, Users cannot delete)
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (req.user.userId.toString() === id.toString()) {
            return res.status(403).json({ message: "You cannot delete your own account" });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const deleted = await User.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed", error: err });
    }
};

module.exports = {
    createUser,
    getUser,
    getUserById,
    getCurrentUser,
    updateUser,
    deleteUser,
    loginUser,
    addUser
};
