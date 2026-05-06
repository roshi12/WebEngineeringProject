const express = require('express');
const router = express.Router();
const { register, login, toggleBookmark, getBookmarks } = require('../controllers/authController');
const auth = require('../middleware/authMiddleware'); // Import middleware

router.post('/register', register);
router.post('/login', login);

// NEW: Library Routes
router.post('/bookmark/:id', auth, toggleBookmark);
router.get('/bookmarks', auth, getBookmarks);

module.exports = router;