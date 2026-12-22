import { QueryResultRow } from 'pg';
import { query } from '../../config/db';

export interface UserRow extends QueryResultRow { id: number; name: string; email: string; password_hash: string; role: 'attendee' | 'organizer'; created_at: Date; }

export const authRepository = {
    async findByEmail(email: string) {
        const result = await query<UserRow>('SELECT * FROM users WHERE email = $1', [email]);
        return result.rows[0] ?? null;
    },
    async create(input: { name: string; email: string; passwordHash: string; role: 'attendee' | 'organizer' }) {
        const result = await query<UserRow>(
            'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
            [input.name, input.email, input.passwordHash, input.role]
        );
        return result.rows[0];
    }
};
