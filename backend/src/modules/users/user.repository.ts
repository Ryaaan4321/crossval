import { UserModel } from './user.model.js';
import type { UserDoc } from './user.model.js';
import { Types } from 'mongoose';

export const userRepository = {
  create: async (email: string, password: string,name:string): Promise<UserDoc> => {
    return UserModel.create({ email, password,name });
  },
  findByEmail: async (email: string, withPassword = false): Promise<UserDoc | null> => {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (withPassword) query.select('+password');
    return query.exec();
  },
  findById: async (id: string | Types.ObjectId): Promise<UserDoc | null> => {
    return UserModel.findById(id).exec();
  },
};