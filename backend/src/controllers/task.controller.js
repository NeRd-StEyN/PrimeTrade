const Task = require('../models/task.model');
const logger = require('../config/logger');

// ─── GET /tasks  (list tasks with filter/sort/pagination) ─────────────────────
exports.getTasks = async (req, res, next) => {
    try {
        const {
            status, priority, search,
            page = 1, limit = 10,
            sortBy = 'createdAt', order = 'desc',
        } = req.query;

        // Base filter: user sees only their tasks; admin can see all
        const filter = req.user.role === 'admin' ? {} : { owner: req.user._id };

        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (search) filter.$text = { $search: search };

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortOrder = order === 'asc' ? 1 : -1;

        const [tasks, total] = await Promise.all([
            Task.find(filter)
                .populate('owner', 'name email')
                .sort({ [sortBy]: sortOrder })
                .skip(skip)
                .limit(parseInt(limit)),
            Task.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            message: 'Tasks fetched successfully',
            data: {
                tasks,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / parseInt(limit)),
                },
            },
        });
    } catch (err) {
        next(err);
    }
};

// ─── GET /tasks/:id ───────────────────────────────────────────────────────────
exports.getTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id).populate('owner', 'name email');
        if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

        // Only owner or admin can view
        if (req.user.role !== 'admin' && task.owner._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        res.status(200).json({ success: true, data: { task } });
    } catch (err) {
        next(err);
    }
};

// ─── POST /tasks ──────────────────────────────────────────────────────────────
exports.createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate, tags } = req.body;
        const task = await Task.create({
            title, description, status, priority, dueDate, tags,
            owner: req.user._id,
        });
        logger.info(`Task created: "${title}" by user ${req.user._id}`);
        res.status(201).json({ success: true, message: 'Task created successfully', data: { task } });
    } catch (err) {
        next(err);
    }
};

// ─── PATCH /tasks/:id ─────────────────────────────────────────────────────────
exports.updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

        if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tags'];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) task[field] = req.body[field];
        });

        await task.save();
        logger.info(`Task updated: ${task._id}`);
        res.status(200).json({ success: true, message: 'Task updated successfully', data: { task } });
    } catch (err) {
        next(err);
    }
};

// ─── DELETE /tasks/:id ────────────────────────────────────────────────────────
exports.deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

        if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        await task.deleteOne();
        logger.info(`Task deleted: ${req.params.id}`);
        res.status(200).json({ success: true, message: 'Task deleted successfully' });
    } catch (err) {
        next(err);
    }
};
