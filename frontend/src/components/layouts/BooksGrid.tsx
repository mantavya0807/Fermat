import type { Product } from '../../types';
import { useStore } from '../../store/StoreContext';
import './BooksGrid.css';

interface BooksGridProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

export function BooksGrid({ products, onProductClick }: BooksGridProps) {
  const { addToCart, toggleSaved, isSaved } = useStore();

  return (
    <div className="books-grid">
      {products.map((product, index) => (
        <article 
          key={product.id}
          className="book-card"
          style={{ animationDelay: `${index * 40}ms` }}
          onClick={() => onProductClick(product)}
        >
          <div className="book-cover">
            <img src={product.imageUrl} alt={product.name} />
          </div>

          <div className="book-info">
            <div className="book-header">
              <h4 className="book-title">{product.name}</h4>
              <span className="book-author">by {product.brand}</span>
            </div>

            <p className="book-description">{product.description}</p>

            <div className="book-meta">
              <div className="book-rating">
                {[...Array(5)].map((_, i) => (
                  <svg 
                    key={i}
                    width="14" 
                    height="14" 
                    viewBox="0 0 24 24" 
                    fill={i < Math.floor(product.rating) ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                ))}
                <span className="rating-text">{product.rating.toFixed(1)}</span>
              </div>

              {product.tags && product.tags.length > 0 && (
                <div className="book-tags">
                  {product.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="book-tag">{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="book-actions">
            <span className="book-price">${product.price.toFixed(2)}</span>
            <div className="book-buttons">
              <button 
                className="book-btn add"
                onClick={(e) => { e.stopPropagation(); addToCart(product, 1); }}
              >
                Add to Cart
              </button>
              <button 
                className={`book-btn save ${isSaved(product.id) ? 'saved' : ''}`}
                onClick={(e) => { e.stopPropagation(); toggleSaved(product.id); }}
                aria-label={isSaved(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill={isSaved(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

