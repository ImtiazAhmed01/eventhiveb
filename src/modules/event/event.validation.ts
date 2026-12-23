import { z } from 'zod';

const futureDate = z.string().datetime({ offset: true }).refine((value) => new Date(value).getTime() > Date.now(), 'Event date must be in the future');
export const createEventSchema = z.object({
    title: z.string().trim().min(3).max(180),
    description: z.string().trim().min(5),
    location: z.string().trim().min(2).max(255),
    event_date: futureDate,
    ticket_price: z.coerce.number().min(0).max(9999999999),
    total_seats: z.coerce.number().int().min(1).max(1000000)
}).strict();
export const updateEventSchema = z.object({
    title: z.string().trim().min(3).max(180).optional(),
    description: z.string().trim().min(5).optional(),
    location: z.string().trim().min(2).max(255).optional(),
    event_date: futureDate.optional(),
    ticket_price: z.coerce.number().min(0).max(9999999999).optional(),
    total_seats: z.coerce.number().int().min(1).max(1000000).optional()
}).strict().refine((data) => Object.keys(data).length > 0, 'At least one field must be provided');
export const idParamSchema = z.object({ id: z.coerce.number().int().positive() });
export const eventListQuerySchema = z.object({
    search: z.string().trim().optional(),
    location: z.string().trim().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    upcoming: z.enum(['true', 'false']).default('true')
});
