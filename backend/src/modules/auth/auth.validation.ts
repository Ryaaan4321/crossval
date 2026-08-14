import { z } from 'zod';

export const signupSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    name:z.string(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export type SignupSchema = z.infer<typeof signupSchema>['body'];
export type LoginSchema = z.infer<typeof loginSchema>['body'];