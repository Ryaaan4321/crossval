import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';
import dotenv from 'dotenv'
dotenv.config();
let isConnected = false;
export const connectDB = async (): Promise<void> => {
  if (isConnected) {
    logger.warn('connectDB called but already connected');
    return;
  }
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    isConnected = true;
    logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    logger.error('MongoDB connection failed', err);
    process.exit(1);
  }
};
export const disconnectDB = async (): Promise<void> => {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
  logger.info('MongoDB disconnected');
};
mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected unexpectedly');
  isConnected = false;
});
mongoose.connection.on('error', (err) => {
  logger.error('MongoDB connection error', err);
});