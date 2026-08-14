import { Router } from 'express';
import { authController } from './auth.controller.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { signupSchema,loginSchema } from './auth.validation.js';

const authRoutes = Router();

authRoutes.post('/signup', validate(signupSchema), authController.signup);
authRoutes.post('/login', validate(loginSchema), authController.login);

export default authRoutes;