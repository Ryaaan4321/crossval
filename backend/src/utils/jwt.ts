import jwt from 'jsonwebtoken';
import type{ SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Types } from 'mongoose';

export interface JwtPayload {
  userId: string;
}

export const signToken = (userId: Types.ObjectId | string): string => {
  const payload: JwtPayload = { userId: userId.toString() };
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};