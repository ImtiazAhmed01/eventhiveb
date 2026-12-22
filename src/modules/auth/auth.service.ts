import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { authRepository } from './auth.repository';

export const authService = {
    async register(input: { name: string; email: string; password: string; role: 'attendee' | 'organizer' }) {
        const email = input.email.toLowerCase();
        if (await authRepository.findByEmail(email)) throw new ApiError(409, 'Email already exists');
        const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
        try {
            const user = await authRepository.create({ ...input, email, passwordHash });
            const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
            return { user, token };
        } catch (error: any) {
            if (error?.code === '23505') throw new ApiError(409, 'Email already exists');
            throw error;
        }
    },
    async login(input: { email: string; password: string }) {
        const user = await authRepository.findByEmail(input.email.toLowerCase());
        if (!user || !(await bcrypt.compare(input.password, user.password_hash))) throw new ApiError(401, 'Invalid email or password');
        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
        const { password_hash: _passwordHash, ...safeUser } = user;
        return { user: safeUser, token };
    }
};
