import type { SortOption } from '../types';
import './SortDropdown.css';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
  totalResults: number;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: '', label: 'Most Popular' },
  { value: 'priceAsc', label: 'Price: Low to High' },
  { value: 'priceDesc', label: 'Price: High to Low' },
  { value: 'ratingDesc', label: 'Highest Rated' },
];

export function SortDropdown({ value, onChange, totalResults }: SortDropdownProps) {
  return (
    <div className="sort-dropdown">
      <span className="sort-results">
        {totalResults.toLocaleString()} {totalResults === 1 ? 'product' : 'products'}
      </span>
      <div className="sort-control">
        <label htmlFor="sort-select" className="sort-label">Sort by:</label>
        <select
          id="sort-select"
          className="sort-select"
          value={value}
          onChange={(e) => onChange(e.target.value as SortOption)}
        >
          {SORT_OPTIONS.map(opt => (
            <option key={opt.value || 'default'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <svg className="sort-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
    </div>
  );
}

