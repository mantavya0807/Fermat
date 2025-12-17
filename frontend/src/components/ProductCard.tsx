import { useState } from 'react';
import type { Product } from '../types';
import { useStore } from '../store/StoreContext';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  index: number;
  onClick: () => void;
}

export function ProductCard({ product, index, onClick }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { addToCart, toggleSaved, isSaved } = useStore();
  
  const saved = isSaved(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    
    setIsAddingToCart(true);
    addToCart(product, 1);
    setTimeout(() => setIsAddingToCart(false), 600);
  };

  const handleToggleSaved = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSaved(product.id);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <svg key={i} className="star filled" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <svg key={i} className="star half" width="14" height="14" viewBox="0 0 24 24">
            <defs>
              <linearGradient id={`half-${product.id}`}>
                <stop offset="50%" stopColor="var(--rating-filled)"/>
                <stop offset="50%" stopColor="var(--rating-empty)"/>
              </linearGradient>
            </defs>
            <polygon fill={`url(#half-${product.id})`} points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        );
      } else {
        stars.push(
          <svg key={i} className="star empty" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        );
      }
    }
    return stars;
  };

  const fallbackImage = `https://via.placeholder.com/300x300/1a1a2e/a78bfa?text=${encodeURIComponent(product.name.slice(0, 20))}`;

  return (
    <article 
      className={`product-card ${!product.inStock ? 'out-of-stock' : ''}`}
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="product-image-container">
        <img
          src={imageError ? fallbackImage : product.imageUrl}
          alt={product.name}
          className="product-image"
          loading="lazy"
          onError={() => setImageError(true)}
        />
        
        {/* Quick action buttons */}
        <div className="product-quick-actions">
          <button
            className={`quick-action-btn save-btn ${saved ? 'saved' : ''}`}
            onClick={handleToggleSaved}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <svg 
              width="18" 
              height="18" 
              viewBox="0 0 24 24" 
              fill={saved ? 'currentColor' : 'none'} 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>

        {/* Badges */}
        {!product.inStock && (
          <span className="product-badge out-of-stock">Out of Stock</span>
        )}
        {product.purchase_count > 0 && (
          <span className="product-badge popularity">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
            {product.purchase_count} sold
          </span>
        )}
      </div>

      <div className="product-info">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-brand">{product.brand}</span>
        </div>

        <h3 className="product-name" title={product.name}>
          {product.name}
        </h3>

        <p className="product-description" title={product.description}>
          {product.description}
        </p>

        <div className="product-rating">
          <div className="stars" aria-label={`Rating: ${product.rating} out of 5`}>
            {renderStars(product.rating)}
          </div>
          <span className="rating-value">{product.rating.toFixed(1)}</span>
        </div>

        <div className="product-footer">
          <span className="product-price price">
            ${product.price.toFixed(2)}
          </span>
          
          <button
            className={`add-to-cart-btn ${isAddingToCart ? 'adding' : ''}`}
            onClick={handleAddToCart}
            disabled={!product.inStock}
            aria-label="Add to cart"
          >
            {isAddingToCart ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
