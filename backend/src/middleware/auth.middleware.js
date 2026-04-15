const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const logger = require('../config/logger');

// ─── Generate Tokens ──────────────────────────────────────────────────────────
const generateTokens = (userId) => {
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
    const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    });
    return { token, refreshToken };
};

// ─── Protect Route (requires valid JWT) ───────────────────────────────────────
exports.protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization?.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check user still exists and is active
        const user = await User.findById(decoded.id).select('-password -refreshToken');
        if (!user || !user.isActive) {
            return res.status(401).json({ success: false, message: 'User not found or deactivated.' });
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Invalid token.' });
        }
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
        }
        logger.error('Auth middleware error:', err);
        return res.status(500).json({ success: false, message: 'Authentication error.' });
    }
};

// ─── Restrict to Roles ────────────────────────────────────────────────────────
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${roles.join(' or ')}.`,
            });
        }
        next();
    };
};

exports.generateTokens = generateTokens;
