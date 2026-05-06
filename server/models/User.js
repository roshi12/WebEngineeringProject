const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // NEW: Array of references to the Resource model
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }]
});

module.exports = mongoose.model('User', userSchema);