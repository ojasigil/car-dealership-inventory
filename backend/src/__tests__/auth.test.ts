import request from 'supertest';
import app from '../app';
import { prisma } from '../config/database';

/**
 * Auth Routes Test Suite
 * TDD: These tests are written BEFORE implementation (RED phase)
 * They define the expected behavior of auth endpoints
 */
describe('Auth Endpoints', () => {
  // Clean database before each test for isolation
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  // ─── REGISTRATION ─────────────────────────────────────────────────────────

  describe('POST /api/auth/register', () => {
    it('should register a new user and return a token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'John Doe', email: 'john@test.com', password: 'password123' });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toMatchObject({ email: 'john@test.com', name: 'John Doe' });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should return 400 if email is already registered', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'John Doe', email: 'john@test.com', password: 'password123' });

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'John Doe', email: 'john@test.com', password: 'password123' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 422 if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'john@test.com' }); // missing name and password

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty('errors');
    });

    it('should return 422 if email format is invalid', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'John Doe', email: 'not-an-email', password: 'password123' });

      expect(res.status).toBe(422);
    });

    it('should return 422 if password is too short', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'John', email: 'john@test.com', password: '123' });

      expect(res.status).toBe(422);
    });

    it('should hash the password and not store it in plaintext', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'John Doe', email: 'john@test.com', password: 'password123' });

      const dbUser = await prisma.user.findUnique({ where: { email: 'john@test.com' } });
      expect(dbUser?.password).not.toBe('password123');
      expect(dbUser?.password).toMatch(/^\$2[ayb]\$.{56}$/); // bcrypt hash pattern
    });
  });

  // ─── LOGIN ────────────────────────────────────────────────────────────────

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Register a user to test login against
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Jane Doe', email: 'jane@test.com', password: 'password123' });
    });

    it('should login successfully and return a JWT token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@test.com', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toMatchObject({ email: 'jane@test.com' });
    });

    it('should return 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@test.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 401 for non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@test.com', password: 'password123' });

      expect(res.status).toBe(401);
    });

    it('should return 422 if email or password is missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'jane@test.com' }); // missing password

      expect(res.status).toBe(422);
    });
  });
});
