const express = require('express');
const router = express.Router();
const { 
    createResource, 
    getResources, 
    getMyUploads, 
    deleteResource, 
    updateResource,
    incrementDownload,
    getResourceById,
    addComment,
    getAdminDashboardData,
    getAdminStats,
    reportResource // 1. ADDED THIS IMPORT
} = require('../controllers/resourceController');

const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// --- 1. STATIC / SPECIFIC ROUTES (Must be first) ---
router.get('/my-uploads', auth, getMyUploads);
router.get('/admin/dashboard', auth, getAdminDashboardData);
router.get('/admin/stats', auth, getAdminStats);

// --- 2. GENERAL COLLECTION ROUTES ---
router.get('/', getResources);
router.post('/', auth, upload.single('file'), createResource);

// --- 3. SPECIFIC RESOURCE ACTION ROUTES ---
router.put('/:id', auth, updateResource);
router.delete('/:id', auth, deleteResource);
router.patch('/:id/download', incrementDownload);
router.post('/:id/comments', auth, addComment);
router.post('/:id/report', auth, reportResource); // 2. REGISTERED THE REPORT ROUTE

// --- 4. DYNAMIC ID ROUTE (Must be last) ---
router.get('/:id', getResourceById); 

module.exports = router;