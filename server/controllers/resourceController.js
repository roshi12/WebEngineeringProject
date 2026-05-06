const Resource = require('../models/Resource');
const User = require('../models/User');

// 1. Create Resource (With Cloudinary)
exports.createResource = async (req, res) => {
    try {
        const { title, description, subject, semester, university } = req.body;
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const resource = await Resource.create({
            title,
            description: description || "Academic Resource",
            subject,
            semester: Number(semester),
            university: university || "NUCES-FAST",
            fileUrl: req.file.path,
            uploadedBy: req.user.id
        });
        res.status(201).json(resource);
    } catch (err) {
        res.status(500).json({ message: "Upload Error: " + err.message });
    }
};

// 2. Get All Resources (Search, Filter, Pagination)
exports.getResources = async (req, res) => {
    try {
        const { search, semester, subject, university, page = 1, limit = 6 } = req.query;
        let query = {};
        
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { subject: { $regex: search, $options: 'i' } }
            ];
        }
        if (semester) query.semester = Number(semester);
        if (subject) query.subject = subject;
        if (university) query.university = university;

        const p = Math.max(1, parseInt(page));
        const l = Math.max(1, parseInt(limit));

        const resources = await Resource.find(query)
            .populate('uploadedBy', 'name')
            .sort({ createdAt: -1 })
            .limit(l)
            .skip((p - 1) * l);

        const count = await Resource.countDocuments(query);

        res.json({
            resources,
            totalPages: Math.ceil(count / l),
            currentPage: p
        });
    } catch (err) {
        res.status(500).json({ message: "Fetch Error: " + err.message });
    }
};

// 3. Get User's own uploads
exports.getMyUploads = async (req, res) => {
    try {
        const resources = await Resource.find({ uploadedBy: req.user.id });
        res.json(resources);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 4. Get Single Resource by ID (For Preview)
exports.getResourceById = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id).populate('uploadedBy', 'name university');
        if (!resource) return res.status(404).json({ message: "Resource not found" });
        res.json(resource);
    } catch (err) {
        res.status(500).json({ message: "Lookup Error: " + err.message });
    }
};

// 5. Update Resource
exports.updateResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ message: "Not found" });

        if (resource.uploadedBy.toString() !== req.user.id) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const updated = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 6. Increment Download Counter
exports.incrementDownload = async (req, res) => {
    try {
        const updated = await Resource.findByIdAndUpdate(
            req.params.id, 
            { $inc: { downloads: 1 } }, 
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 7. Add Comment
exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ message: "Resource not found" });

        resource.comments.push({
            user: req.user.id,
            userName: req.user.name || "Academic User",
            text,
            createdAt: new Date()
        });

        await resource.save();
        res.status(201).json(resource.comments);
    } catch (err) {
        res.status(500).json({ message: "Comment Error: " + err.message });
    }
};

// 8. Delete Resource (Owner or Admin)
exports.deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ message: "Not found" });
        
        const user = await User.findById(req.user.id);
        
        if (resource.uploadedBy.toString() !== req.user.id && user.role !== 'admin') {
            return res.status(401).json({ message: "Unauthorized to delete" });
        }
        
        await Resource.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 9. Report Resource (NEW: Flags content for Admin Queue)
exports.reportResource = async (req, res) => {
    try {
        const { reason } = req.body;
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ message: "Not found" });

        resource.reports.push({ 
            user: req.user.id, 
            reason: reason || "Suspected Violation",
            createdAt: new Date()
        });

        await resource.save();
        res.json({ message: "Report submitted to moderators" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 10. Get Admin Dashboard Comprehensive Data
exports.getAdminDashboardData = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const newUploads = await Resource.countDocuments({ createdAt: { $gte: twentyFourHoursAgo } });
        const reportedCount = await Resource.countDocuments({ "reports.0": { "$exists": true } });
        const reportedItems = await Resource.find({ "reports.0": { "$exists": true } }).populate('uploadedBy', 'name');
        const recentResources = await Resource.find().sort({ createdAt: -1 }).limit(5).populate('uploadedBy', 'name');
        const storageUsed = (await Resource.countDocuments()) * 0.85; // Simulated MBs

        res.json({
            stats: { totalUsers, newUploads, reportedCount, storageUsed: storageUsed.toFixed(2) },
            reportedItems,
            recentResources
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 11. Helper for simple Stats
exports.getAdminStats = async (req, res) => {
    try {
        const totalDocs = await Resource.countDocuments();
        const resources = await Resource.find();
        const totalDownloads = resources.reduce((acc, curr) => acc + (curr.downloads || 0), 0);
        res.json({ totalDocs, totalDownloads });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};