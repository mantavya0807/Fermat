import { useState } from 'react';
import type { Filters, MetaResponse } from '../types';
import './FilterPanel.css';

interface FilterPanelProps {
  filters: Filters;
  meta: MetaResponse | null;
  onFilterChange: (key: keyof Filters, value: string) => void;
  onClearAll: () => void;
}

export function FilterPanel({ filters, meta, onFilterChange, onClearAll }: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasActiveFilters = 
    filters.category || 
    filters.brand || 
    filters.minPrice || 
    filters.maxPrice;

  const activeFilterCount = [
    filters.category,
    filters.brand,
    filters.minPrice,
    filters.maxPrice,
  ].filter(Boolean).length;

  return (
    <div className="filter-panel">
      {/* Mobile toggle */}
      <button 
        className="filter-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-label="Toggle filters"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
        </svg>
        <span>Filters</span>
        {activeFilterCount > 0 && (
          <span className="filter-count">{activeFilterCount}</span>
        )}
        <svg className={`filter-chevron ${isExpanded ? 'expanded' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {/* Filter content */}
      <div className={`filter-content ${isExpanded ? 'expanded' : ''}`}>
        <div className="filter-groups">
          {/* Category */}
          <div className="filter-group">
            <label htmlFor="filter-category" className="filter-label">Category</label>
            <select
              id="filter-category"
              className="filter-select"
              value={filters.category}
              onChange={(e) => onFilterChange('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {meta?.categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div className="filter-group">
            <label htmlFor="filter-brand" className="filter-label">Brand</label>
            <select
              id="filter-brand"
              className="filter-select"
              value={filters.brand}
              onChange={(e) => onFilterChange('brand', e.target.value)}
            >
              <option value="">All Brands</option>
              {meta?.brands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="filter-group filter-group-price">
            <label className="filter-label">Price Range</label>
            <div className="price-inputs">
              <input
                type="number"
                className="filter-input"
                placeholder={meta ? `$${Math.floor(meta.minPrice)}` : 'Min'}
                value={filters.minPrice}
                onChange={(e) => onFilterChange('minPrice', e.target.value)}
                min="0"
                step="1"
                aria-label="Minimum price"
              />
              <span className="price-separator">–</span>
              <input
                type="number"
                className="filter-input"
                placeholder={meta ? `$${Math.ceil(meta.maxPrice)}` : 'Max'}
                value={filters.maxPrice}
                onChange={(e) => onFilterChange('maxPrice', e.target.value)}
                min="0"
                step="1"
                aria-label="Maximum price"
              />
            </div>
          </div>
        </div>

        {/* Clear button */}
        {hasActiveFilters && (
          <button className="filter-clear-all" onClick={onClearAll}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Clear all filters
          </button>
        )}
      </div>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="filter-chips">
          {filters.category && (
            <FilterChip
              label={`Category: ${filters.category}`}
              onRemove={() => onFilterChange('category', '')}
            />
          )}
          {filters.brand && (
            <FilterChip
              label={`Brand: ${filters.brand}`}
              onRemove={() => onFilterChange('brand', '')}
            />
          )}
          {filters.minPrice && (
            <FilterChip
              label={`Min: $${filters.minPrice}`}
              onRemove={() => onFilterChange('minPrice', '')}
            />
          )}
          {filters.maxPrice && (
            <FilterChip
              label={`Max: $${filters.maxPrice}`}
              onRemove={() => onFilterChange('maxPrice', '')}
            />
          )}
        </div>
      )}
    </div>
  );
}

interface FilterChipProps {
  label: string;
  onRemove: () => void;
}

function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <span className="filter-chip">
      {label}
      <button 
        className="filter-chip-remove" 
        onClick={onRemove}
        aria-label={`Remove filter: ${label}`}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </span>
  );
}

