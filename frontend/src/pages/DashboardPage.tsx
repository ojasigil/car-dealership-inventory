import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import VehicleCard from '../components/VehicleCard';
import VehicleModal from '../components/VehicleModal';
import RestockModal from '../components/RestockModal';
import type { Vehicle } from '../types';
import {
  getVehicles, searchVehicles, createVehicle,
  updateVehicle, deleteVehicle, purchaseVehicle, restockVehicle,
} from '../services/api';

interface Toast { message: string; type: 'success' | 'error' }

const DashboardPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<Toast | null>(null);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [restockTarget, setRestockTarget] = useState<Vehicle | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadVehicles = useCallback(async () => {
    try {
      const data = await getVehicles();
      setVehicles(data);
    } catch {
      showToast('Failed to load vehicles.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadVehicles(); }, [loadVehicles]);

  const handleSearch = async (filters: Parameters<typeof searchVehicles>[0]) => {
    const hasFilters = Object.values(filters).some((v) => v !== undefined && v !== '');
    try {
      const data = hasFilters ? await searchVehicles(filters) : await getVehicles();
      setVehicles(data);
    } catch {
      showToast('Search failed.', 'error');
    }
  };

  const handlePurchase = async (id: number) => {
    try {
      const updated = await purchaseVehicle(id);
      setVehicles((prev) => prev.map((v) => v.id === id ? updated : v));
      showToast('✅ Vehicle purchased successfully!', 'success');
    } catch {
      showToast('❌ Purchase failed. Vehicle may be out of stock.', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await deleteVehicle(id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      showToast('✅ Vehicle deleted.', 'success');
    } catch {
      showToast('❌ Delete failed.', 'error');
    }
  };

  const handleVehicleSubmit = async (data: Omit<Vehicle, 'id' | 'createdAt'>) => {
    if (editingVehicle) {
      const updated = await updateVehicle(editingVehicle.id, data);
      setVehicles((prev) => prev.map((v) => v.id === editingVehicle.id ? updated : v));
      showToast('✅ Vehicle updated!', 'success');
    } else {
      const created = await createVehicle(data);
      setVehicles((prev) => [created, ...prev]);
      showToast('✅ Vehicle added!', 'success');
    }
    setEditingVehicle(null);
    setShowVehicleModal(false);
  };

  const handleRestock = async (id: number, quantity: number) => {
    const updated = await restockVehicle(id, quantity);
    setVehicles((prev) => prev.map((v) => v.id === id ? updated : v));
    showToast(`✅ Restocked ${quantity} units!`, 'success');
    setRestockTarget(null);
  };

  const openEditModal = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setShowVehicleModal(true);
  };

  return (
    <div className="dashboard">
      <Navbar />

      {toast && (
        <div className={`toast toast-${toast.type}`} id="toast-message">{toast.message}</div>
      )}

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              <span className="gradient-text">Vehicle Inventory</span>
            </h1>
            <p className="dashboard-subtitle">
              {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} available
            </p>
          </div>
          {isAdmin && (
            <button
              className="btn btn-primary"
              id="add-vehicle-btn"
              onClick={() => { setEditingVehicle(null); setShowVehicleModal(true); }}
            >
              ＋ Add Vehicle
            </button>
          )}
        </div>

        <SearchBar onSearch={handleSearch} />

        {loading ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="vehicle-card skeleton" />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🚗</span>
            <h3>No vehicles found</h3>
            <p>Try adjusting your search filters.</p>
          </div>
        ) : (
          <div className="vehicle-grid">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                isAdmin={isAdmin}
                onPurchase={handlePurchase}
                onEdit={openEditModal}
                onDelete={handleDelete}
                onRestock={setRestockTarget}
              />
            ))}
          </div>
        )}
      </main>

      {showVehicleModal && (
        <VehicleModal
          vehicle={editingVehicle}
          onSubmit={handleVehicleSubmit}
          onClose={() => { setShowVehicleModal(false); setEditingVehicle(null); }}
        />
      )}

      {restockTarget && (
        <RestockModal
          vehicle={restockTarget}
          onSubmit={handleRestock}
          onClose={() => setRestockTarget(null)}
        />
      )}
    </div>
  );
};

export default DashboardPage;
