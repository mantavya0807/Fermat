import type { Product } from '../../types';
import { useStore } from '../../store/StoreContext';
import './SportsGrid.css';

interface SportsGridProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

export function SportsGrid({ products, onProductClick }: SportsGridProps) {
  const { addToCart, toggleSaved, isSaved } = useStore();

  return (
    <div className="sports-grid">
      {products.map((product, index) => {
        // Dynamic asymmetric pattern
        const pattern = index % 6;
        const isWide = pattern === 0 || pattern === 3;
        
        return (
          <article 
            key={product.id}
            className={`sports-card ${isWide ? 'wide' : ''}`}
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => onProductClick(product)}
          >
            <div className="sports-card-image">
              <img src={product.imageUrl} alt={product.name} />
              <div className="sports-card-overlay" />
              
              {/* Action badge */}
              {product.purchase_count > 30 && (
                <div className="sports-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                  Trending
                </div>
              )}

              {/* Hover content */}
              <div className="sports-hover-content">
                <button 
                  className="sports-action-btn cart"
                  onClick={(e) => { e.stopPropagation(); addToCart(product, 1); }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="21" r="1"/>
                    <circle cx="20" cy="21" r="1"/>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                  </svg>
                </button>
                <button 
                  className={`sports-action-btn save ${isSaved(product.id) ? 'saved' : ''}`}
                  onClick={(e) => { e.stopPropagation(); toggleSaved(product.id); }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={isSaved(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="sports-card-info">
              <span className="sports-brand">{product.brand}</span>
              <h4 className="sports-name">{product.name}</h4>
              <div className="sports-footer">
                <span className="sports-price">${product.price.toFixed(2)}</span>
                <div className="sports-rating">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  {product.rating.toFixed(1)}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

