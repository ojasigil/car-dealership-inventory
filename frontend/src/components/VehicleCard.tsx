import React, { useState } from 'react';
import type { Vehicle } from '../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  isAdmin: boolean;
  onPurchase: (id: number) => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (id: number) => void;
  onRestock: (vehicle: Vehicle) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Sedan: '#3b82f6',
  SUV: '#10b981',
  Sports: '#ef4444',
  Electric: '#8b5cf6',
  Truck: '#f59e0b',
  Hatchback: '#06b6d4',
};

const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle, isAdmin, onPurchase, onEdit, onDelete, onRestock,
}) => {
  const [purchasing, setPurchasing] = useState(false);
  const isOutOfStock = vehicle.quantity === 0;
  const categoryColor = CATEGORY_COLORS[vehicle.category] || '#6b7280';

  const handlePurchase = async () => {
    setPurchasing(true);
    await onPurchase(vehicle.id);
    setPurchasing(false);
  };

  return (
    <div className="vehicle-card" id={`vehicle-card-${vehicle.id}`}>
      <div className="vehicle-card-header">
        <span
          className="category-badge"
          style={{ background: categoryColor + '22', color: categoryColor, borderColor: categoryColor + '44' }}
        >
          {vehicle.category}
        </span>
        <span className={`stock-badge ${isOutOfStock ? 'out-of-stock' : 'in-stock'}`}>
          {isOutOfStock ? '● Out of Stock' : `● ${vehicle.quantity} in stock`}
        </span>
      </div>

      <div className="vehicle-card-body">
        <h3 className="vehicle-title">{vehicle.make} {vehicle.model}</h3>
        <div className="vehicle-meta">
          {vehicle.year && <span>📅 {vehicle.year}</span>}
          {vehicle.color && <span>🎨 {vehicle.color}</span>}
        </div>
        {vehicle.description && (
          <p className="vehicle-description">{vehicle.description}</p>
        )}
        <div className="vehicle-price">
          ${vehicle.price.toLocaleString('en-US')}
        </div>
      </div>

      <div className="vehicle-card-actions">
        <button
          id={`purchase-btn-${vehicle.id}`}
          className={`btn btn-primary ${isOutOfStock ? 'btn-disabled' : ''}`}
          disabled={isOutOfStock || purchasing}
          onClick={handlePurchase}
        >
          {purchasing ? 'Processing...' : isOutOfStock ? 'Out of Stock' : '🛒 Purchase'}
        </button>

        {isAdmin && (
          <div className="admin-actions">
            <button
              id={`edit-btn-${vehicle.id}`}
              className="btn btn-outline-sm"
              onClick={() => onEdit(vehicle)}
            >✏️ Edit</button>
            <button
              id={`restock-btn-${vehicle.id}`}
              className="btn btn-outline-sm btn-green"
              onClick={() => onRestock(vehicle)}
            >📦 Restock</button>
            <button
              id={`delete-btn-${vehicle.id}`}
              className="btn btn-danger-sm"
              onClick={() => onDelete(vehicle.id)}
            >🗑️ Delete</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleCard;
