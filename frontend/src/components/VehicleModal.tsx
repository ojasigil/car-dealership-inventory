import React, { useState, useEffect } from 'react';
import type { Vehicle } from '../types';

interface VehicleModalProps {
  vehicle?: Vehicle | null;
  onSubmit: (data: Omit<Vehicle, 'id' | 'createdAt'>) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES = ['Sedan', 'SUV', 'Sports', 'Electric', 'Truck', 'Hatchback'];

const VehicleModal: React.FC<VehicleModalProps> = ({ vehicle, onSubmit, onClose }) => {
  const [form, setForm] = useState({
    make: '', model: '', category: 'Sedan', price: '',
    quantity: '', year: '', color: '', description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (vehicle) {
      setForm({
        make: vehicle.make, model: vehicle.model, category: vehicle.category,
        price: String(vehicle.price), quantity: String(vehicle.quantity),
        year: vehicle.year ? String(vehicle.year) : '',
        color: vehicle.color || '', description: vehicle.description || '',
      });
    }
  }, [vehicle]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.make || !form.model || !form.price || !form.quantity) {
      setError('Make, Model, Price and Quantity are required.');
      return;
    }
    setLoading(true);
    try {
      await onSubmit({
        make: form.make.trim(),
        model: form.model.trim(),
        category: form.category,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity),
        year: form.year ? parseInt(form.year) : undefined,
        color: form.color.trim() || undefined,
        description: form.description.trim() || undefined,
      });
      onClose();
    } catch {
      setError('Failed to save vehicle. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{vehicle ? '✏️ Edit Vehicle' : '➕ Add New Vehicle'}</h2>
          <button className="modal-close" onClick={onClose} id="modal-close-btn">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group">
              <label>Make *</label>
              <input id="vehicle-make" className="input" name="make" value={form.make} onChange={handleChange} placeholder="e.g. Toyota" required />
            </div>
            <div className="form-group">
              <label>Model *</label>
              <input id="vehicle-model" className="input" name="model" value={form.model} onChange={handleChange} placeholder="e.g. Camry" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select id="vehicle-category" className="input" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Year</label>
              <input id="vehicle-year" className="input" name="year" type="number" value={form.year} onChange={handleChange} placeholder="e.g. 2024" min={1900} max={2030} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price ($) *</label>
              <input id="vehicle-price" className="input" name="price" type="number" value={form.price} onChange={handleChange} placeholder="e.g. 25000" min={0} step="0.01" required />
            </div>
            <div className="form-group">
              <label>Quantity *</label>
              <input id="vehicle-quantity" className="input" name="quantity" type="number" value={form.quantity} onChange={handleChange} placeholder="e.g. 5" min={0} required />
            </div>
          </div>
          <div className="form-group">
            <label>Color</label>
            <input id="vehicle-color" className="input" name="color" value={form.color} onChange={handleChange} placeholder="e.g. Midnight Black" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea id="vehicle-description" className="input" name="description" value={form.description} onChange={handleChange} placeholder="Optional description..." rows={3} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" id="vehicle-submit-btn" disabled={loading}>
              {loading ? 'Saving...' : vehicle ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VehicleModal;
