import { QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { UserRole } from '../../middleware/auth.middleware';

export interface UserRow extends QueryResultRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<UserRow, 'password'>;

export const authRepository = {
  async findByEmail(email: string): Promise<UserRow | null> {
    const result = await query<UserRow>(
      `SELECT id, name, email, password, role, created_at, updated_at
       FROM users
       WHERE email = $1`,
      [email]
    );

    return result.rows[0] ?? null;
  },

  async create(input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }): Promise<PublicUser> {
    const result = await query<PublicUser>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [input.name, input.email, input.password, input.role]
    );

    return result.rows[0];
  }
};
