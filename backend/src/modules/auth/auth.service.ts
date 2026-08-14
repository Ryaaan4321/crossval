import { userRepository } from "../users/user.repository.js";
import { signToken } from "../../utils/jwt.js";
import { ApiError } from "../../utils/ApiError.js";
import type { SignupInput,LoginInput,AuthResult } from "./auth.types.js";
export const authService = {
  signup: async ({ email, password ,name}: SignupInput): Promise<AuthResult> => {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }
    const user = await userRepository.create(email, password,name);
    const token = signToken(user._id);
    return {
      user: { id: user._id.toString(), email: user.email },
      token,
    };
  },

  login: async ({ email, password }: LoginInput): Promise<AuthResult> => {
    const user = await userRepository.findByEmail(email, true); 
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    const token = signToken(user._id);
    return {
      user: { id: user._id.toString(), email: user.email },
      token,
    };
  },
};