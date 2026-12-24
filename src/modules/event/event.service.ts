import { AppError } from '../../utils/AppError';
import { eventRepository } from './event.repository';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export const eventService = {
  create(input: CreateEventInput, organizerId: number) {
    return eventRepository.create(input, organizerId);
  },

  list(search?: string) {
    return eventRepository.list(search);
  },

  async getById(id: number) {
    const event = await eventRepository.findById(id);

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    return event;
  },

  async update(id: number, userId: number, input: UpdateEventInput) {
    const result = await eventRepository.update(id, userId, input);

    if (result.kind === 'missing') {
      throw new AppError(404, 'Event not found');
    }

    if (result.kind === 'forbidden') {
      throw new AppError(403, 'You are not allowed to update this event');
    }

    if (result.kind === 'seats') {
      throw new AppError(400, 'Total seats cannot be lower than confirmed tickets already sold');
    }

    return result.event;
  },

  async remove(id: number, userId: number): Promise<void> {
    const result = await eventRepository.remove(id, userId);

    if (result.kind === 'missing') {
      throw new AppError(404, 'Event not found');
    }

    if (result.kind === 'forbidden') {
      throw new AppError(403, 'You are not allowed to delete this event');
    }

    if (result.kind === 'active') {
      throw new AppError(400, 'Cannot delete an event with confirmed bookings');
    }
  }
};
