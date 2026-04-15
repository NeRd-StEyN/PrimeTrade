const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { generateTokens } = require('../middleware/auth.middleware');
const logger = require('../config/logger');

// ─── Helper: Send auth response ───────────────────────────────────────────────
const sendAuthResponse = async (user, statusCode, message, res) => {
    const { token, refreshToken } = generateTokens(user._id);

    // Store hashed refresh token
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    res.status(statusCode).json({
        success: true,
        message,
        data: {
            user: user.toSafeObject(),
            token,
            refreshToken,
        },
    });
};

// ─── POST /auth/register ──────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        // Prevent non-admins from creating admin accounts via API
        const safeRole = role === 'admin' ? 'user' : (role || 'user');

        const user = await User.create({ name, email, password, role: safeRole });
        logger.info(`New user registered: ${email} [${safeRole}]`);
        await sendAuthResponse(user, 201, 'Registration successful', res);
    } catch (err) {
        next(err);
    }
};

// ─── POST /auth/login ─────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password +refreshToken');
        if (!user || !user.isActive) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        logger.info(`User logged in: ${email}`);
        await sendAuthResponse(user, 200, 'Login successful', res);
    } catch (err) {
        next(err);
    }
};

// ─── POST /auth/refresh ───────────────────────────────────────────────────────
exports.refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(401).json({ success: false, message: 'Refresh token required.' });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.id).select('+refreshToken');

        if (!user || user.refreshToken !== refreshToken) {
            return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
        }

        await sendAuthResponse(user, 200, 'Token refreshed', res);
    } catch (err) {
        if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
        }
        next(err);
    }
};

// ─── POST /auth/logout ────────────────────────────────────────────────────────
exports.logout = async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
        res.status(200).json({ success: true, message: 'Logged out successfully.' });
    } catch (err) {
        next(err);
    }
};

// ─── GET /auth/me ─────────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
    res.status(200).json({ success: true, data: { user: req.user } });
};
