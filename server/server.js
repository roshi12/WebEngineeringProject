const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const multer = require('multer');

const app = express();
connectDB();

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));

// Global Error Handler (CRITICAL for debugging 500 errors)
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err.stack); // This prints the real error in your terminal
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: `Upload Error: ${err.message}` });
    }
    res.status(500).json({ message: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));