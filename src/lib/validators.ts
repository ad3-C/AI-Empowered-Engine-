import { z } from 'zod';

export const generateContentSchema = z.object({
  topic: z.string().min(5).max(200),
  category: z.enum(['business', 'technology', 'health', 'education', 'research']),
  language: z.string().min(2).max(5),
  userId: z.string(),
  basePrice: z.number().min(100).max(100000).optional(),
});

export const checkoutSchema = z.object({
  userId: z.string(),
  productId: z.string(),
  quantity: z.number().int().min(1).max(100),
  buyerName: z.string().min(2),
  buyerEmail: z.string().email(),
  buyerPhone: z.string().min(10),
  shippingAddress: z.string().min(5),
});

export const userRegistrationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().optional(),
  tier: z.enum(['GENERAL', 'RESEARCHER', 'STUDENT']).optional(),
});

export type GenerateContentInput = z.infer<typeof generateContentSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type UserRegistrationInput = z.infer<typeof userRegistrationSchema>;
