import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(255),
    password: z.string().min(8).max(72),
    role: z.enum(['attendee', 'organizer']).optional().default('attendee')
}).strict();

export const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1)
}).strict();
