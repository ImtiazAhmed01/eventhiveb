import { z } from 'zod';

const validDateString = z
  .string()
  .trim()
  .min(1, 'Date is required')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid date format')
  .transform((value) => new Date(value).toISOString());

export const createEventSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1).max(100),
  date: validDateString,
  location: z.string().trim().min(1).max(255),
  total_seats: z.coerce.number().int().min(1).max(1000000),
  price: z.coerce.number().min(0).max(9999999999.99)
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1).max(180).optional(),
    description: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    date: validDateString.optional(),
    location: z.string().trim().min(1).max(255).optional(),
    total_seats: z.coerce.number().int().min(1).max(1000000).optional(),
    price: z.coerce.number().min(0).max(9999999999.99).optional()
  })
  .refine((data) => Object.keys(data).length > 0, 'At least one field must be provided');

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const eventListQuerySchema = z.object({
  search: z.string().trim().optional()
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
