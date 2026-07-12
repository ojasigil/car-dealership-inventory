import React, { useState } from 'react';

interface SearchBarProps {
  onSearch: (filters: {
    make?: string;
    model?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }) => void;
}

const CATEGORIES = ['', 'Sedan', 'SUV', 'Sports', 'Electric', 'Truck', 'Hatchback'];

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    make: '', model: '', category: '', minPrice: '', maxPrice: '',
  });


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const updated = { ...filters, [e.target.name]: e.target.value };
    setFilters(updated);
    onSearch({
      make: updated.make || undefined,
      model: updated.model || undefined,
      category: updated.category || undefined,
      minPrice: updated.minPrice ? parseFloat(updated.minPrice) : undefined,
      maxPrice: updated.maxPrice ? parseFloat(updated.maxPrice) : undefined,
    });
  };

  const clearFilters = () => {
    setFilters({ make: '', model: '', category: '', minPrice: '', maxPrice: '' });
    onSearch({});
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="search-bar">
      <div className="search-row">
        <input
          id="search-make"
          className="input"
          type="text"
          name="make"
          value={filters.make}
          onChange={handleChange}
          placeholder="🔍 Search by Make..."
        />
        <input
          id="search-model"
          className="input"
          type="text"
          name="model"
          value={filters.model}
          onChange={handleChange}
          placeholder="🔍 Search by Model..."
        />
        <select
          id="search-category"
          className="input"
          name="category"
          value={filters.category}
          onChange={handleChange}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c || 'All Categories'}</option>
          ))}
        </select>
      </div>
      <div className="search-row">
        <input
          id="search-minprice"
          className="input"
          type="number"
          name="minPrice"
          value={filters.minPrice}
          onChange={handleChange}
          placeholder="Min Price ($)"
          min={0}
        />
        <input
          id="search-maxprice"
          className="input"
          type="number"
          name="maxPrice"
          value={filters.maxPrice}
          onChange={handleChange}
          placeholder="Max Price ($)"
          min={0}
        />
        {hasFilters && (
          <button className="btn btn-outline-sm" onClick={clearFilters} id="clear-filters-btn">
            ✕ Clear Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
