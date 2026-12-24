import { AppError } from '../../utils/AppError';
import { bookingRepository } from './booking.repository';

export const bookingService = {
  async create(eventId: number, userId: number, ticketsBooked: number) {
    const result = await bookingRepository.create(eventId, userId, ticketsBooked);

    if (result.kind === 'missing') {
      throw new AppError(404, 'Event not found');
    }

    if (result.kind === 'own_event') {
      throw new AppError(403, 'Organizers cannot book tickets for their own events');
    }

    if (result.kind === 'passed') {
      throw new AppError(400, 'Cannot book tickets for an event that has already started');
    }

    if (result.kind === 'seats') {
      throw new AppError(400, 'Insufficient available seats for this event');
    }

    return result.booking;
  },

  listMyBookings(userId: number) {
    return bookingRepository.listByAttendee(userId);
  },

  async cancel(id: number, userId: number) {
    const result = await bookingRepository.cancel(id, userId);

    if (result.kind === 'missing') {
      throw new AppError(404, 'Booking not found');
    }

    if (result.kind === 'forbidden') {
      throw new AppError(403, 'You are not allowed to cancel this booking');
    }

    if (result.kind === 'cancelled') {
      throw new AppError(409, 'Booking is already cancelled');
    }

    if (result.kind === 'passed') {
      throw new AppError(400, 'A booking cannot be cancelled after the event has started');
    }

    return result.booking;
  }
};
