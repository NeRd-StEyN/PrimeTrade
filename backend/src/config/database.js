const mongoose = require('mongoose');
const logger = require('./logger');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        logger.info(`✅ MongoDB connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        logger.error(`❌ MongoDB connection failed: ${error.message}`);
        throw error;
    }
};

module.exports = connectDB;
