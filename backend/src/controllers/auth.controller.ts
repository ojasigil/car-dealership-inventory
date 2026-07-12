import { Request, Response } from 'express';
import { authService } from '../services/auth.service';

/**
 * AuthController handles HTTP request/response for authentication routes.
 * Business logic is delegated to AuthService.
 */
export class AuthController {
  /**
   * POST /api/auth/register
   * Registers a new user account.
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { name, email, password } = req.body;
      const result = await authService.register(name, email, password);
      res.status(201).json(result);
    } catch (error: any) {
      if (error.message === 'EMAIL_ALREADY_EXISTS') {
        res.status(400).json({ message: 'An account with this email already exists.' });
        return;
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * POST /api/auth/login
   * Authenticates a user and returns a JWT token.
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.status(200).json(result);
    } catch (error: any) {
      if (error.message === 'INVALID_CREDENTIALS') {
        res.status(401).json({ message: 'Invalid email or password.' });
        return;
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

export const authController = new AuthController();
