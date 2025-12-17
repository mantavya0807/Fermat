import './EmptyState.css';

interface EmptyStateProps {
  onClearFilters: () => void;
  hasFilters: boolean;
}

export function EmptyState({ onClearFilters, hasFilters }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.3-4.3"/>
          <path d="M8 8h6"/>
        </svg>
      </div>
      <h3 className="empty-state-title">No products found</h3>
      <p className="empty-state-description">
        {hasFilters
          ? "We couldn't find any products matching your criteria. Try adjusting your filters or search terms."
          : "There are no products available at the moment."}
      </p>
      {hasFilters && (
        <button className="empty-state-button" onClick={onClearFilters}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18"/>
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
          </svg>
          Clear all filters
        </button>
      )}
    </div>
  );
}

