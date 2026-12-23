import { query, withTransaction } from '../../config/db';
// import { PoolClient } from 'pg';

export const eventRepository = {
    async create(input: any, organizerId: number) {
        const result = await query(
            `INSERT INTO events (organizer_id, title, description, location, event_date, ticket_price, total_seats, available_seats)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$7) RETURNING *`,
            [organizerId, input.title, input.description, input.location, input.event_date, input.ticket_price, input.total_seats]
        );
        return result.rows[0];
    },
    async list(filters: { search?: string; location?: string; page: number; limit: number; upcoming: boolean }) {
        const values: unknown[] = [];
        const conditions: string[] = [];
        if (filters.upcoming) conditions.push('event_date >= NOW()');
        if (filters.search) { values.push(`%${filters.search}%`); conditions.push(`(title ILIKE $${values.length} OR description ILIKE $${values.length})`); }
        if (filters.location) { values.push(`%${filters.location}%`); conditions.push(`location ILIKE $${values.length}`); }
        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const countResult = await query(`SELECT COUNT(*)::int AS total FROM events ${where}`, values);
        values.push(filters.limit, (filters.page - 1) * filters.limit);
        const result = await query(
            `SELECT e.*, u.name AS organizer_name FROM events e JOIN users u ON u.id=e.organizer_id ${where.replaceAll('event_date', 'e.event_date').replaceAll('title', 'e.title').replaceAll('description', 'e.description').replaceAll('location', 'e.location')} ORDER BY e.event_date ASC LIMIT $${values.length - 1} OFFSET $${values.length}`,
            values
        );
        return { events: result.rows, pagination: { page: filters.page, limit: filters.limit, total: countResult.rows[0].total, totalPages: Math.ceil(countResult.rows[0].total / filters.limit) } };
    },
    async findById(id: number) {
        const result = await query('SELECT e.*, u.name AS organizer_name FROM events e JOIN users u ON u.id=e.organizer_id WHERE e.id=$1', [id]);
        return result.rows[0] ?? null;
    },
    async update(id: number, organizerId: number, input: Record<string, unknown>) {
        return withTransaction(async (client) => {
            const current = await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [id]);
            if (!current.rows[0]) return { kind: 'missing' as const };
            if (current.rows[0].organizer_id !== organizerId) return { kind: 'forbidden' as const };
            const currentEvent = current.rows[0];
            if (input.total_seats !== undefined) {
                const sold = currentEvent.total_seats - currentEvent.available_seats;
                if (Number(input.total_seats) < sold) return { kind: 'seats' as const };
            }
            const allowed = ['title', 'description', 'location', 'event_date', 'ticket_price', 'total_seats'];
            const keys = allowed.filter((key) => input[key] !== undefined);
            const values = keys.map((key) => input[key]);
            if (input.total_seats !== undefined) {
                const sold = currentEvent.total_seats - currentEvent.available_seats;
                values.push(Number(input.total_seats) - sold);
                keys.push('available_seats');
            }
            values.push(id);
            const sets = keys.map((key, index) => `${key}=$${index + 1}`);
            sets.push('updated_at=NOW()');
            const updated = await client.query(`UPDATE events SET ${sets.join(', ')} WHERE id=$${values.length} RETURNING *`, values);
            return { kind: 'ok' as const, event: updated.rows[0] };
        });
    },
    async remove(id: number, organizerId: number) {
        return withTransaction(async (client) => {
            const event = await client.query('SELECT * FROM events WHERE id=$1 FOR UPDATE', [id]);
            if (!event.rows[0]) return { kind: 'missing' as const };
            if (event.rows[0].organizer_id !== organizerId) return { kind: 'forbidden' as const };
            const active = await client.query("SELECT 1 FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1", [id]);
            if (active.rowCount) return { kind: 'active' as const };
            await client.query('DELETE FROM events WHERE id=$1', [id]);
            return { kind: 'ok' as const };
        });
    }
};
