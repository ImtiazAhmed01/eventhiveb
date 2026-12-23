import { ApiError } from '../../utils/ApiError';
import { bookingRepository } from './booking.repository';

export const bookingService = {
    async create(eventId: number, attendeeId: number, tickets: number) {
        const result = await bookingRepository.create(eventId, attendeeId, tickets);
        if (result.kind === 'missing') throw new ApiError(404, 'Event not found');
        if (result.kind === 'own_event') throw new ApiError(403, 'Organizers cannot book their own events');
        if (result.kind === 'passed') throw new ApiError(400, 'Cannot book an event that has already started');
        if (result.kind === 'seats') throw new ApiError(400, 'Insufficient available seats for this event');
        return result.booking;
    },
    listMine: (attendeeId: number) => bookingRepository.listMine(attendeeId),
    async cancel(id: number, attendeeId: number) {
        const result = await bookingRepository.cancel(id, attendeeId);
        if (result.kind === 'missing' || result.kind === 'missing_event') throw new ApiError(404, 'Booking not found');
        if (result.kind === 'forbidden') throw new ApiError(403, 'This booking belongs to another user');
        if (result.kind === 'cancelled') throw new ApiError(409, 'Booking is already cancelled');
        if (result.kind === 'passed') throw new ApiError(400, 'A booking cannot be cancelled after the event has started');
        return result.booking;
    }
};
