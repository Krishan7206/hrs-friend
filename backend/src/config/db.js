const mongoose = require('mongoose');
const logger = require('./logger');

// Detect placeholder / missing MONGODB_URI
const isPlaceholderURI = (uri) => {
  if (!uri) return true;
  if (uri.includes('username:password')) return true;
  if (uri.includes('<') || uri.includes('>')) return true;
  return false;
};

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;

  // ─── Dev Fallback: use in-memory MongoDB ───────────────────────────────────
  if (isPlaceholderURI(uri) || process.env.NODE_ENV === 'development_memory') {
    logger.warn('⚠️  No real MONGODB_URI detected. Starting with in-memory MongoDB for development.');
    logger.warn('   Data will be lost on server restart. Set MONGODB_URI in .env for persistence.');

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();

      // Graceful shutdown: stop the in-memory server when process exits
      process.on('exit', () => mongod.stop());
      process.on('SIGINT', async () => { await mongod.stop(); process.exit(0); });
      process.on('SIGTERM', async () => { await mongod.stop(); process.exit(0); });
    } catch (err) {
      logger.error('Failed to start in-memory MongoDB:', err.message);
      logger.error('Please set a real MONGODB_URI in your backend/.env file.');
      process.exit(1);
    }
  }
  // ───────────────────────────────────────────────────────────────────────────

  const maxRetries = 5;
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });

      logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);

      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected. Attempting reconnect...');
      });

      return conn;
    } catch (error) {
      retries++;
      logger.error(`MongoDB connection attempt ${retries}/${maxRetries} failed:`, error.message);

      if (retries >= maxRetries) {
        logger.error('Max retries reached. Could not connect to MongoDB.');
        throw error;
      }

      const waitTime = Math.pow(2, retries) * 1000;
      logger.info(`Retrying in ${waitTime / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
};

module.exports = connectDB;
