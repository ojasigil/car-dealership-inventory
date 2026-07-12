import { Request, Response } from 'express';
import { vehicleService } from '../services/vehicle.service';

/**
 * VehicleController handles HTTP request/response for vehicle routes.
 * Business logic is delegated to VehicleService.
 */
export class VehicleController {
  /**
   * POST /api/vehicles
   * Adds a new vehicle to the inventory.
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const vehicle = await vehicleService.createVehicle(req.body);
      res.status(201).json(vehicle);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * GET /api/vehicles
   * Returns all vehicles in the inventory.
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const vehicles = await vehicleService.getAllVehicles();
      res.status(200).json(vehicles);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * GET /api/vehicles/search
   * Searches vehicles with optional query filters.
   */
  async search(req: Request, res: Response): Promise<void> {
    try {
      const { make, model, category, minPrice, maxPrice } = req.query;
      const vehicles = await vehicleService.searchVehicles({
        make: make as string | undefined,
        model: model as string | undefined,
        category: category as string | undefined,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      });
      res.status(200).json(vehicles);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * PUT /api/vehicles/:id
   * Updates an existing vehicle's details.
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const vehicle = await vehicleService.updateVehicle(id, req.body);
      res.status(200).json(vehicle);
    } catch (error: any) {
      if (error.message === 'VEHICLE_NOT_FOUND') {
        res.status(404).json({ message: 'Vehicle not found' });
        return;
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * DELETE /api/vehicles/:id
   * Removes a vehicle from the inventory. Admin only.
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      await vehicleService.deleteVehicle(id);
      res.status(200).json({ message: 'Vehicle deleted successfully' });
    } catch (error: any) {
      if (error.message === 'VEHICLE_NOT_FOUND') {
        res.status(404).json({ message: 'Vehicle not found' });
        return;
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * POST /api/vehicles/:id/purchase
   * Purchases a vehicle, decreasing its quantity by 1.
   */
  async purchase(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const vehicle = await vehicleService.purchaseVehicle(id);
      res.status(200).json(vehicle);
    } catch (error: any) {
      if (error.message === 'VEHICLE_NOT_FOUND') {
        res.status(404).json({ message: 'Vehicle not found' });
        return;
      }
      if (error.message === 'OUT_OF_STOCK') {
        res.status(400).json({ message: 'Vehicle is out of stock' });
        return;
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }

  /**
   * POST /api/vehicles/:id/restock
   * Restocks a vehicle, increasing its quantity. Admin only.
   */
  async restock(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const { quantity } = req.body;
      const vehicle = await vehicleService.restockVehicle(id, quantity);
      res.status(200).json(vehicle);
    } catch (error: any) {
      if (error.message === 'VEHICLE_NOT_FOUND') {
        res.status(404).json({ message: 'Vehicle not found' });
        return;
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

export const vehicleController = new VehicleController();
