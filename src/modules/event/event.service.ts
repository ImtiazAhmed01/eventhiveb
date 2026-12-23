import { ApiError } from '../../utils/ApiError';
import { eventRepository } from './event.repository';

export const eventService = {
    create: (input: any, organizerId: number) => eventRepository.create(input, organizerId),
    list: (filters: any) => eventRepository.list({ ...filters, upcoming: filters.upcoming === 'true' }),
    async get(id: number) {
        const event = await eventRepository.findById(id);
        if (!event) throw new ApiError(404, 'Event not found');
        return event;
    },
    async update(id: number, userId: number, input: Record<string, unknown>) {
        const result = await eventRepository.update(id, userId, input);
        if (result.kind === 'missing') throw new ApiError(404, 'Event not found');
        if (result.kind === 'forbidden') throw new ApiError(403, 'You do not own this event');
        if (result.kind === 'seats') throw new ApiError(400, 'Total seats cannot be lower than tickets already sold');
        return result.event;
    },
    async remove(id: number, userId: number) {
        const result = await eventRepository.remove(id, userId);
        if (result.kind === 'missing') throw new ApiError(404, 'Event not found');
        if (result.kind === 'forbidden') throw new ApiError(403, 'You do not own this event');
        if (result.kind === 'active') throw new ApiError(400, 'Event deletion is prohibited while active bookings exist');
    }
};
