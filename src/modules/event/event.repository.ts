import { QueryResultRow } from 'pg';
import { query, withTransaction } from '../../config/db';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export interface EventRow extends QueryResultRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRow {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

export const eventRepository = {
  async create(input: CreateEventInput, organizerId: number): Promise<EventRow> {
    const result = await query<EventRow>(
      `INSERT INTO events (
         title, description, category, date, location, total_seats, available_seats, price, organizer_id
       )
       VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
       RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at`,
      [
        input.title,
        input.description,
        input.category,
        input.date,
        input.location,
        input.total_seats,
        input.price.toFixed(2),
        organizerId
      ]
    );

    return result.rows[0];
  },

  async list(search?: string): Promise<EventRow[]> {
    const params: unknown[] = [];
    let whereClause = '';

    if (search) {
      params.push(`%${search}%`);
      whereClause = 'WHERE title ILIKE $1 OR description ILIKE $1';
    }

    const result = await query<EventRow>(
      `SELECT id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at
       FROM events
       ${whereClause}
       ORDER BY created_at DESC`,
      params
    );

    return result.rows;
  },

  async findById(id: number): Promise<EventWithOrganizer | null> {
    const result = await query<EventWithOrganizer>(
      `SELECT
         e.id,
         e.title,
         e.description,
         e.category,
         e.date,
         e.location,
         e.total_seats,
         e.available_seats,
         e.price,
         e.organizer_id,
         json_build_object(
           'id', u.id,
           'name', u.name,
           'email', u.email
         ) AS organizer,
         e.created_at,
         e.updated_at
       FROM events e
       JOIN users u ON u.id = e.organizer_id
       WHERE e.id = $1`,
      [id]
    );

    return result.rows[0] ?? null;
  },

  async update(id: number, userId: number, input: UpdateEventInput) {
    return withTransaction(async (client) => {
      const existingResult = await client.query<EventRow>(
        'SELECT * FROM events WHERE id = $1 FOR UPDATE',
        [id]
      );
      const existingEvent = existingResult.rows[0];

      if (!existingEvent) {
        return { kind: 'missing' as const };
      }

      if (existingEvent.organizer_id !== userId) {
        return { kind: 'forbidden' as const };
      }

      const fields: string[] = [];
      const values: unknown[] = [];

      const updatableEntries: Array<[string, unknown]> = [
        ['title', input.title],
        ['description', input.description],
        ['category', input.category],
        ['date', input.date],
        ['location', input.location],
        ['price', input.price !== undefined ? input.price.toFixed(2) : undefined],
        ['total_seats', input.total_seats]
      ];

      for (const [column, value] of updatableEntries) {
        if (value !== undefined) {
          values.push(value);
          fields.push(`${column} = $${values.length}`);
        }
      }

      if (input.total_seats !== undefined) {
        const soldResult = await client.query<{ sold: number }>(
          `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
           FROM bookings
           WHERE event_id = $1 AND status = 'confirmed'`,
          [id]
        );
        const soldSeats = soldResult.rows[0].sold;
        const newAvailableSeats = input.total_seats - soldSeats;

        if (newAvailableSeats < 0) {
          return { kind: 'seats' as const };
        }

        values.push(newAvailableSeats);
        fields.push(`available_seats = $${values.length}`);
      }

      fields.push('updated_at = NOW()');
      values.push(id);

      const updatedResult = await client.query<EventRow>(
        `UPDATE events
         SET ${fields.join(', ')}
         WHERE id = $${values.length}
         RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at`,
        values
      );

      return { kind: 'ok' as const, event: updatedResult.rows[0] };
    });
  },

  async remove(id: number, userId: number) {
    return withTransaction(async (client) => {
      const existingResult = await client.query<EventRow>(
        'SELECT * FROM events WHERE id = $1 FOR UPDATE',
        [id]
      );
      const existingEvent = existingResult.rows[0];

      if (!existingEvent) {
        return { kind: 'missing' as const };
      }

      if (existingEvent.organizer_id !== userId) {
        return { kind: 'forbidden' as const };
      }

      const confirmedBookings = await client.query(
        `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
        [id]
      );

      if (confirmedBookings.rowCount && confirmedBookings.rowCount > 0) {
        return { kind: 'active' as const };
      }

      await client.query('DELETE FROM events WHERE id = $1', [id]);
      return { kind: 'ok' as const };
    });
  }
};
