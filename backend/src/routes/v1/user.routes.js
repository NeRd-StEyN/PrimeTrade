const express = require('express');
const User = require('../../models/user.model');
const { protect } = require('../../middleware/auth.middleware');
const { body } = require('express-validator');
const { validate } = require('../../middleware/error.middleware');

const router = express.Router();
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profile management
 */

/**
 * @swagger
 * /users/profile:
 *   get:
 *     summary: Get own profile
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: User profile
 */
router.get('/profile', (req, res) => {
    res.status(200).json({ success: true, data: { user: req.user } });
});

/**
 * @swagger
 * /users/profile:
 *   patch:
 *     summary: Update own profile
 *     tags: [Users]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.patch(
    '/profile',
    [
        body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 chars'),
    ],
    validate,
    async (req, res, next) => {
        try {
            const { name } = req.body;
            const user = await User.findByIdAndUpdate(
                req.user._id,
                { name },
                { new: true, runValidators: true }
            ).select('-password -refreshToken');
            res.status(200).json({ success: true, message: 'Profile updated', data: { user } });
        } catch (err) { next(err); }
    }
);

/**
 * @swagger
 * /users/change-password:
 *   post:
 *     summary: Change own password
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password changed
 */
router.post(
    '/change-password',
    [
        body('currentPassword').notEmpty().withMessage('Current password required'),
        body('newPassword').isLength({ min: 8 }).withMessage('New password min 8 chars')
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must have uppercase, lowercase, and number'),
    ],
    validate,
    async (req, res, next) => {
        try {
            const user = await User.findById(req.user._id).select('+password');
            const isMatch = await user.comparePassword(req.body.currentPassword);
            if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
            user.password = req.body.newPassword;
            await user.save();
            res.status(200).json({ success: true, message: 'Password changed successfully.' });
        } catch (err) { next(err); }
    }
);

module.exports = router;
