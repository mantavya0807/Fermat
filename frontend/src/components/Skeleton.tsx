import './Skeleton.css';

interface SkeletonProps {
  count?: number;
}

export function ProductGridSkeleton({ count = 8 }: SkeletonProps) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} index={index} />
      ))}
    </div>
  );
}

function ProductCardSkeleton({ index }: { index: number }) {
  return (
    <div 
      className="skeleton-card"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="skeleton-image" />
      <div className="skeleton-info">
        <div className="skeleton-meta">
          <div className="skeleton-badge" />
          <div className="skeleton-brand" />
        </div>
        <div className="skeleton-title" />
        <div className="skeleton-description">
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
        <div className="skeleton-rating" />
        <div className="skeleton-price" />
      </div>
    </div>
  );
}

