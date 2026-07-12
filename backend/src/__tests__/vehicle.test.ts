import request from 'supertest';
import app from '../app';
import { prisma } from '../config/database';

/**
 * Vehicle Routes Test Suite
 * TDD: Tests written BEFORE implementation (RED phase)
 */

let userToken: string;
let adminToken: string;
let vehicleId: number;

describe('Vehicle Endpoints', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany();
    await prisma.vehicle.deleteMany();

    // Register + login regular user
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Regular User', email: 'user@test.com', password: 'password123' });
    const userLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'password123' });
    userToken = userLogin.body.token;

    // Create admin directly in DB
    const bcrypt = await import('bcryptjs');
    await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@test.com',
        password: await bcrypt.hash('admin123', 10),
        role: 'ADMIN',
      },
    });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    adminToken = adminLogin.body.token;
  });

  afterAll(async () => {
    await prisma.vehicle.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  // ─── ADD VEHICLE ─────────────────────────────────────────────────────────

  describe('POST /api/vehicles', () => {
    it('should add a new vehicle when authenticated', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: 25000, quantity: 5 });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ make: 'Toyota', model: 'Camry', category: 'Sedan' });
      expect(res.body).toHaveProperty('id');
      vehicleId = res.body.id;
    });

    it('should return 401 if no token is provided', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .send({ make: 'Honda', model: 'Civic', category: 'Sedan', price: 22000, quantity: 3 });

      expect(res.status).toBe(401);
    });

    it('should return 422 if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Toyota' }); // missing model, category, price, quantity

      expect(res.status).toBe(422);
    });

    it('should return 422 if price is negative', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: -100, quantity: 5 });

      expect(res.status).toBe(422);
    });

    it('should return 422 if quantity is negative', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Toyota', model: 'Camry', category: 'Sedan', price: 25000, quantity: -1 });

      expect(res.status).toBe(422);
    });
  });

  // ─── GET ALL VEHICLES ────────────────────────────────────────────────────

  describe('GET /api/vehicles', () => {
    it('should return all vehicles when authenticated', async () => {
      const res = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('should return 401 if no token provided', async () => {
      const res = await request(app).get('/api/vehicles');
      expect(res.status).toBe(401);
    });
  });

  // ─── SEARCH VEHICLES ─────────────────────────────────────────────────────

  describe('GET /api/vehicles/search', () => {
    beforeAll(async () => {
      // Add a few more vehicles for search testing
      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Honda', model: 'Civic', category: 'Sedan', price: 22000, quantity: 3 });

      await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Ford', model: 'Mustang', category: 'Sports', price: 45000, quantity: 2 });
    });

    it('should filter vehicles by make', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?make=Toyota')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.every((v: any) => v.make === 'Toyota')).toBe(true);
    });

    it('should filter vehicles by category', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?category=Sports')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.every((v: any) => v.category === 'Sports')).toBe(true);
    });

    it('should filter vehicles by price range', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?minPrice=20000&maxPrice=30000')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.every((v: any) => v.price >= 20000 && v.price <= 30000)).toBe(true);
    });

    it('should filter vehicles by model', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?model=Mustang')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.every((v: any) => v.model === 'Mustang')).toBe(true);
    });

    it('should return empty array if no vehicles match', async () => {
      const res = await request(app)
        .get('/api/vehicles/search?make=Lamborghini')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  // ─── UPDATE VEHICLE ──────────────────────────────────────────────────────

  describe('PUT /api/vehicles/:id', () => {
    it('should update a vehicle when authenticated', async () => {
      const res = await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ price: 27000, color: 'Blue' });

      expect(res.status).toBe(200);
      expect(res.body.price).toBe(27000);
    });

    it('should return 404 for non-existent vehicle', async () => {
      const res = await request(app)
        .put('/api/vehicles/99999')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ price: 27000 });

      expect(res.status).toBe(404);
    });

    it('should return 401 without auth token', async () => {
      const res = await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .send({ price: 27000 });

      expect(res.status).toBe(401);
    });
  });

  // ─── DELETE VEHICLE (Admin Only) ─────────────────────────────────────────

  describe('DELETE /api/vehicles/:id', () => {
    it('should return 403 if user is not admin', async () => {
      const res = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });

    it('should delete a vehicle when user is admin', async () => {
      const res = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message');
    });

    it('should return 404 for already deleted vehicle', async () => {
      const res = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  // ─── PURCHASE VEHICLE ────────────────────────────────────────────────────

  describe('POST /api/vehicles/:id/purchase', () => {
    let purchaseVehicleId: number;

    beforeAll(async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'Tesla', model: 'Model 3', category: 'Electric', price: 42000, quantity: 3 });
      purchaseVehicleId = res.body.id;
    });

    it('should decrease vehicle quantity by 1 on purchase', async () => {
      const before = await request(app)
        .get('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`);
      const beforeQty = before.body.find((v: any) => v.id === purchaseVehicleId)?.quantity;

      const res = await request(app)
        .post(`/api/vehicles/${purchaseVehicleId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.quantity).toBe(beforeQty - 1);
    });

    it('should return 400 if quantity is 0 (out of stock)', async () => {
      // Deplete the stock
      await prisma.vehicle.update({ where: { id: purchaseVehicleId }, data: { quantity: 0 } });

      const res = await request(app)
        .post(`/api/vehicles/${purchaseVehicleId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/out of stock/i);
    });
  });

  // ─── RESTOCK VEHICLE (Admin Only) ────────────────────────────────────────

  describe('POST /api/vehicles/:id/restock', () => {
    let restockVehicleId: number;

    beforeAll(async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ make: 'BMW', model: 'X5', category: 'SUV', price: 65000, quantity: 0 });
      restockVehicleId = res.body.id;
    });

    it('should increase vehicle quantity when admin restocks', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${restockVehicleId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 10 });

      expect(res.status).toBe(200);
      expect(res.body.quantity).toBe(10);
    });

    it('should return 403 if regular user tries to restock', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${restockVehicleId}/restock`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 5 });

      expect(res.status).toBe(403);
    });

    it('should return 422 if restock quantity is not provided or invalid', async () => {
      const res = await request(app)
        .post(`/api/vehicles/${restockVehicleId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: -5 });

      expect(res.status).toBe(422);
    });
  });
});
