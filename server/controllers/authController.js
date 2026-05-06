const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
    try {
        const { name, email, password, adminSecret } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email is already registered." });
        
        const hashedPassword = await bcrypt.hash(password, 10);
        let userRole = (adminSecret === 'eduvault_admin_2024') ? 'admin' : 'user';
        
        await User.create({ name, email, password: hashedPassword, role: userRole });
        res.status(201).json({ message: `Registered successfully as ${userRole}` });
    } catch (err) { res.status(500).json({ message: "Server error during registration" }); }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        
        const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
        
        res.json({ 
            token, 
            user: { name: user.name, email: user.email, role: user.role, bookmarks: user.bookmarks } 
        });
    } catch (err) { res.status(500).json({ message: "Server error during login" }); }
};

// NEW: Toggle Bookmark (Add or Remove from Library)
exports.toggleBookmark = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const resourceId = req.params.id;

        const isBookmarked = user.bookmarks.includes(resourceId);

        if (isBookmarked) {
            // Remove if already exists
            user.bookmarks = user.bookmarks.filter(id => id.toString() !== resourceId);
        } else {
            // Add if doesn't exist
            user.bookmarks.push(resourceId);
        }

        await user.save();
        res.json({ message: isBookmarked ? "Removed from Library" : "Saved to Library", bookmarks: user.bookmarks });
    } catch (err) {
        res.status(500).json({ message: "Error updating library" });
    }
};

// NEW: Get User Library
exports.getBookmarks = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('bookmarks');
        res.json(user.bookmarks);
    } catch (err) {
        res.status(500).json({ message: "Error fetching library" });
    }
};