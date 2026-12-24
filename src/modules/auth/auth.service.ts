import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { authRepository, PublicUser } from './auth.repository';
import { LoginInput, SignupInput } from './auth.validation';

export interface LoginResult {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'attendee' | 'organizer';
  };
}

export const authService = {
  async signup(input: SignupInput): Promise<PublicUser> {
    const email = input.email.toLowerCase();
    const existingUser = await authRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError(409, 'Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);

    try {
      return await authRepository.create({
        name: input.name,
        email,
        password: hashedPassword,
        role: input.role
      });
    } catch (error) {
      const dbError = error as { code?: string };

      if (dbError.code === '23505') {
        throw new AppError(409, 'Email is already registered');
      }

      throw error;
    }
  },

  async login(input: LoginInput): Promise<LoginResult> {
    const email = input.email.toLowerCase();
    const user = await authRepository.findByEmail(email);

    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(input.password, user.password);

    if (!passwordMatches) {
      throw new AppError(401, 'Invalid email or password');
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }
};
