import { QueryResultRow } from 'pg';
import { query, withTransaction } from '../../config/db';
import { EventRow } from '../event/event.repository';

export interface BookingRow extends QueryResultRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: 'confirmed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface UserBookingItem extends QueryResultRow {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: 'confirmed' | 'cancelled';
  created_at: Date;
}

export const bookingRepository = {
  async create(eventId: number, attendeeId: number, ticketsBooked: number) {
    return withTransaction(async (client) => {
      const eventResult = await client.query<EventRow>(
        'SELECT * FROM events WHERE id = $1 FOR UPDATE',
        [eventId]
      );
      const event = eventResult.rows[0];

      if (!event) {
        return { kind: 'missing' as const };
      }

      if (event.organizer_id === attendeeId) {
        return { kind: 'own_event' as const };
      }

      if (new Date(event.date).getTime() <= Date.now()) {
        return { kind: 'passed' as const };
      }

      if (event.available_seats < ticketsBooked) {
        return { kind: 'seats' as const };
      }

      const totalPrice = (Number(event.price) * ticketsBooked).toFixed(2);

      await client.query(
        `UPDATE events
         SET available_seats = available_seats - $1, updated_at = NOW()
         WHERE id = $2`,
        [ticketsBooked, eventId]
      );

      const bookingResult = await client.query<BookingRow>(
        `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
         VALUES ($1, $2, $3, $4, 'confirmed')
         RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
        [eventId, attendeeId, ticketsBooked, totalPrice]
      );

      return { kind: 'ok' as const, booking: bookingResult.rows[0] };
    });
  },

  async listByAttendee(attendeeId: number): Promise<UserBookingItem[]> {
    const result = await query<UserBookingItem>(
      `SELECT
         b.id,
         json_build_object(
           'id', e.id,
           'title', e.title,
           'date', e.date,
           'location', e.location
         ) AS event,
         b.tickets_booked,
         b.total_price,
         b.status,
         b.created_at
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.attendee_id = $1
       ORDER BY b.created_at DESC`,
      [attendeeId]
    );

    return result.rows;
  },

  async cancel(id: number, userId: number) {
    return withTransaction(async (client) => {
      const bookingResult = await client.query<BookingRow>(
        'SELECT * FROM bookings WHERE id = $1 FOR UPDATE',
        [id]
      );
      const booking = bookingResult.rows[0];

      if (!booking) {
        return { kind: 'missing' as const };
      }

      if (booking.attendee_id !== userId) {
        return { kind: 'forbidden' as const };
      }

      if (booking.status === 'cancelled') {
        return { kind: 'cancelled' as const };
      }

      const eventResult = await client.query<EventRow>(
        'SELECT * FROM events WHERE id = $1 FOR UPDATE',
        [booking.event_id]
      );
      const event = eventResult.rows[0];

      if (!event) {
        return { kind: 'missing' as const };
      }

      if (new Date(event.date).getTime() <= Date.now()) {
        return { kind: 'passed' as const };
      }

      const updatedResult = await client.query<BookingRow>(
        `UPDATE bookings
         SET status = 'cancelled', updated_at = NOW()
         WHERE id = $1
         RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
        [id]
      );

      await client.query(
        `UPDATE events
         SET available_seats = LEAST(total_seats, available_seats + $1), updated_at = NOW()
         WHERE id = $2`,
        [booking.tickets_booked, booking.event_id]
      );

      return { kind: 'ok' as const, booking: updatedResult.rows[0] };
    });
  }
};
