import { prisma } from '../config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/**
 * AuthService handles all business logic for user authentication.
 * Separated from the controller to follow the Single Responsibility Principle.
 */
export class AuthService {
  /**
   * Registers a new user with hashed password.
   * @throws Error if email is already in use
   */
  async register(name: string, email: string, password: string) {
    // Check if email is already taken
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error('EMAIL_ALREADY_EXISTS');
    }

    // Hash password with bcrypt (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user in the database
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    // Generate JWT token
    const token = this.generateToken(user.id, user.email, user.role);
    return { user, token };
  }

  /**
   * Authenticates a user with email and password.
   * @throws Error if credentials are invalid
   */
  async login(email: string, password: string) {
    // Find user by email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Compare provided password with stored hash
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('INVALID_CREDENTIALS');
    }

    // Return user (excluding password) and token
    const { password: _, ...userWithoutPassword } = user;
    const token = this.generateToken(user.id, user.email, user.role);
    return { user: userWithoutPassword, token };
  }

  /**
   * Generates a signed JWT token for a user.
   */
  private generateToken(id: number, email: string, role: string): string {
    const secret = process.env.JWT_SECRET || 'fallback-secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    return jwt.sign({ id, email, role }, secret, { expiresIn } as jwt.SignOptions);
  }
}

export const authService = new AuthService();
