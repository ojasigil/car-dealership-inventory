import { Router } from 'express';
import { body } from 'express-validator';
import { vehicleController } from '../controllers/vehicle.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';

const router = Router();

/**
 * Vehicle routes — all protected by JWT authentication
 */

// Validation chains
const createVehicleValidation = [
  body('make').trim().notEmpty().withMessage('Make is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
];

const restockValidation = [
  body('quantity').isInt({ min: 1 }).withMessage('Restock quantity must be a positive integer'),
];

// GET /api/vehicles/search — must be defined BEFORE /:id to avoid conflict
router.get('/search', authenticate, vehicleController.search.bind(vehicleController));

// GET /api/vehicles — list all vehicles
router.get('/', authenticate, vehicleController.getAll.bind(vehicleController));

// POST /api/vehicles — add new vehicle
router.post(
  '/',
  authenticate,
  createVehicleValidation,
  validate,
  vehicleController.create.bind(vehicleController)
);

// PUT /api/vehicles/:id — update vehicle
router.put(
  '/:id',
  authenticate,
  vehicleController.update.bind(vehicleController)
);

// DELETE /api/vehicles/:id — delete vehicle (admin only)
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  vehicleController.delete.bind(vehicleController)
);

// POST /api/vehicles/:id/purchase — purchase a vehicle
router.post(
  '/:id/purchase',
  authenticate,
  vehicleController.purchase.bind(vehicleController)
);

// POST /api/vehicles/:id/restock — restock (admin only)
router.post(
  '/:id/restock',
  authenticate,
  requireAdmin,
  restockValidation,
  validate,
  vehicleController.restock.bind(vehicleController)
);

export default router;
