import { Schema, model, Document as MongooseDocument } from 'mongoose';
import bcrypt from 'bcrypt';
import type { IUser } from './user.types.js';

export interface UserDoc extends Omit<IUser, '_id'>, MongooseDocument {
    comparePassword(candidate: string): Promise<boolean>;
}
const SALT_ROUNDS = 10;
const userSchema = new Schema<UserDoc>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false,
        },
        name:{
            type:String,
            required:true,       
        }
    },
    { timestamps: true }
);
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
    next();
});

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
    return bcrypt.compare(candidate, this.password);
};
userSchema.set('toJSON', {
    transform: (_doc, ret: Record<string, any>) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    },
});

export const UserModel = model<UserDoc>('User', userSchema);