import React, { useState } from 'react';
import type { Vehicle } from '../types';

interface RestockModalProps {
  vehicle: Vehicle;
  onSubmit: (id: number, quantity: number) => Promise<void>;
  onClose: () => void;
}

const RestockModal: React.FC<RestockModalProps> = ({ vehicle, onSubmit, onClose }) => {
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(quantity);
    if (!qty || qty < 1) { setError('Please enter a valid quantity (minimum 1).'); return; }
    setLoading(true);
    try {
      await onSubmit(vehicle.id, qty);
      onClose();
    } catch {
      setError('Restock failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📦 Restock Vehicle</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <p className="modal-subtitle">
            <strong>{vehicle.make} {vehicle.model}</strong><br />
            Current stock: <span className="highlight">{vehicle.quantity}</span>
          </p>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label>Quantity to Add *</label>
            <input
              id="restock-quantity"
              className="input"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity..."
              min={1}
              required
              autoFocus
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" id="restock-submit-btn" disabled={loading}>
              {loading ? 'Restocking...' : 'Confirm Restock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RestockModal;
