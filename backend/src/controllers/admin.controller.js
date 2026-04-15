const User = require('../models/user.model');
const Task = require('../models/task.model');

// ─── GET /admin/users ─────────────────────────────────────────────────────────
exports.getAllUsers = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, role, search } = req.query;
        const filter = {};
        if (role) filter.role = role;
        if (search) filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [users, total] = await Promise.all([
            User.find(filter).select('-password -refreshToken').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
            User.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            data: { users, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) } },
        });
    } catch (err) { next(err); }
};

// ─── PATCH /admin/users/:id/role ──────────────────────────────────────────────
exports.updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role.' });
        }
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password -refreshToken');
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        res.status(200).json({ success: true, message: `User role updated to ${role}`, data: { user } });
    } catch (err) { next(err); }
};

// ─── PATCH /admin/users/:id/status ────────────────────────────────────────────
exports.toggleUserStatus = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        user.isActive = !user.isActive;
        await user.save({ validateBeforeSave: false });
        res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: { user: user.toSafeObject() } });
    } catch (err) { next(err); }
};

// ─── GET /admin/stats ─────────────────────────────────────────────────────────
exports.getDashboardStats = async (req, res, next) => {
    try {
        const [totalUsers, totalTasks, tasksByStatus, recentUsers] = await Promise.all([
            User.countDocuments(),
            Task.countDocuments(),
            Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
        ]);

        res.status(200).json({
            success: true,
            data: { totalUsers, totalTasks, tasksByStatus, recentUsers },
        });
    } catch (err) { next(err); }
};

// ─── DELETE /admin/users/:id ──────────────────────────────────────────────────
exports.deleteUser = async (req, res, next) => {
    try {
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
        }
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
        await Task.deleteMany({ owner: req.params.id });
        res.status(200).json({ success: true, message: 'User and their tasks deleted.' });
    } catch (err) { next(err); }
};
