import { prisma } from '../config/database';
import { Prisma } from '@prisma/client';

/**
 * VehicleService handles all business logic for vehicle operations.
 * Keeps controllers thin and focused only on HTTP concerns.
 */
export class VehicleService {
  /**
   * Creates a new vehicle in the inventory.
   */
  async createVehicle(data: {
    make: string;
    model: string;
    category: string;
    price: number;
    quantity: number;
    year?: number;
    color?: string;
    description?: string;
  }) {
    return prisma.vehicle.create({ data });
  }

  /**
   * Retrieves all vehicles from the inventory.
   */
  async getAllVehicles() {
    return prisma.vehicle.findMany({ orderBy: { createdAt: 'desc' } });
  }

  /**
   * Searches vehicles with optional filters.
   * Supports partial (case-insensitive) matching for make and model.
   */
  async searchVehicles(filters: {
    make?: string;
    model?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }) {
    const where: Prisma.VehicleWhereInput = {};

    if (filters.make) {
      where.make = { contains: filters.make };
    }
    if (filters.model) {
      where.model = { contains: filters.model };
    }
    if (filters.category) {
      where.category = { contains: filters.category };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
    }

    return prisma.vehicle.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  /**
   * Finds a vehicle by its ID.
   * @throws Error if vehicle is not found
   */
  async getVehicleById(id: number) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw new Error('VEHICLE_NOT_FOUND');
    return vehicle;
  }

  /**
   * Updates a vehicle's details.
   * @throws Error if vehicle is not found
   */
  async updateVehicle(id: number, data: Partial<{
    make: string;
    model: string;
    category: string;
    price: number;
    quantity: number;
    year: number;
    color: string;
    description: string;
  }>) {
    await this.getVehicleById(id); // Ensures vehicle exists
    return prisma.vehicle.update({ where: { id }, data });
  }

  /**
   * Deletes a vehicle from the inventory.
   * @throws Error if vehicle is not found
   */
  async deleteVehicle(id: number) {
    await this.getVehicleById(id); // Ensures vehicle exists
    return prisma.vehicle.delete({ where: { id } });
  }

  /**
   * Purchases a vehicle, decrementing its quantity by 1.
   * @throws Error if vehicle is out of stock
   */
  async purchaseVehicle(id: number) {
    const vehicle = await this.getVehicleById(id);

    if (vehicle.quantity <= 0) {
      throw new Error('OUT_OF_STOCK');
    }

    return prisma.vehicle.update({
      where: { id },
      data: { quantity: { decrement: 1 } },
    });
  }

  /**
   * Restocks a vehicle, increasing its quantity by the given amount.
   * @throws Error if vehicle is not found
   */
  async restockVehicle(id: number, quantity: number) {
    await this.getVehicleById(id); // Ensures vehicle exists

    return prisma.vehicle.update({
      where: { id },
      data: { quantity: { increment: quantity } },
    });
  }
}

export const vehicleService = new VehicleService();
