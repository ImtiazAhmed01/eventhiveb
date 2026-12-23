import { query, withTransaction } from '../../config/db';

export const bookingRepository = {
    async create(eventId: number, attendeeId: number, tickets: number) {
        return withTransaction(async (client) => {
            const eventResult = await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [eventId]);
            if (!eventResult.rows[0]) return { kind: 'missing' as const };
            const event = eventResult.rows[0];
            if (event.organizer_id === attendeeId) return { kind: 'own_event' as const };
            if (new Date(event.event_date).getTime() <= Date.now()) return { kind: 'passed' as const };
            if (event.available_seats < tickets) return { kind: 'seats' as const };
            const totalPrice = (Number(event.ticket_price) * tickets).toFixed(2);
            const bookingResult = await client.query(
                `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
         VALUES ($1,$2,$3,$4,'confirmed') RETURNING *`,
                [eventId, attendeeId, tickets, totalPrice]
            );
            await client.query('UPDATE events SET available_seats=available_seats-$1, updated_at=NOW() WHERE id=$2', [tickets, eventId]);
            return { kind: 'ok' as const, booking: bookingResult.rows[0] };
        });
    },
    async listMine(attendeeId: number) {
        const result = await query(
            `SELECT b.id, b.event_id, b.attendee_id, b.tickets_booked, b.total_price, b.status, b.created_at, b.updated_at,
        json_build_object(
          'id', e.id, 'title', e.title, 'description', e.description, 'location', e.location,
          'event_date', e.event_date, 'ticket_price', e.ticket_price, 'total_seats', e.total_seats,
          'available_seats', e.available_seats, 'organizer_id', e.organizer_id
        ) AS event
       FROM bookings b JOIN events e ON e.id=b.event_id
       WHERE b.attendee_id=$1 ORDER BY b.created_at DESC`, [attendeeId]
        );
        return result.rows;
    },
    async cancel(id: number, attendeeId: number) {
        return withTransaction(async (client) => {
            const bookingResult = await client.query('SELECT * FROM bookings WHERE id=$1 FOR UPDATE', [id]);
            if (!bookingResult.rows[0]) return { kind: 'missing' as const };
            const booking = bookingResult.rows[0];
            if (booking.attendee_id !== attendeeId) return { kind: 'forbidden' as const };
            if (booking.status === 'cancelled') return { kind: 'cancelled' as const };
            const eventResult = await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [booking.event_id]);
            if (!eventResult.rows[0]) return { kind: 'missing_event' as const };
            if (new Date(eventResult.rows[0].event_date).getTime() <= Date.now()) return { kind: 'passed' as const };
            const updated = await client.query(
                "UPDATE bookings SET status='cancelled', updated_at=NOW() WHERE id=$1 RETURNING *", [id]
            );
            await client.query('UPDATE events SET available_seats=LEAST(total_seats, available_seats+$1), updated_at=NOW() WHERE id=$2', [booking.tickets_booked, booking.event_id]);
            return { kind: 'ok' as const, booking: updated.rows[0] };
        });
    }
};
