import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const signUpSchema = z.object({
  fullName: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8)
});

export const customerOnboardSchema = z.object({
  fullName: z.string().min(3),
  email: z.string().email(),
  phone: z.string().min(6),
  bvn: z.string().optional(),
  nin: z.string().optional(),
  address: z.string().optional(),
  occupation: z.string().optional(),
  nextOfKin: z.string().optional()
});
