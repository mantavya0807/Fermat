import type { Product } from '../../types';
import { useStore } from '../../store/StoreContext';
import './ElectronicsGrid.css';

interface ElectronicsGridProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

export function ElectronicsGrid({ products, onProductClick }: ElectronicsGridProps) {
  const { addToCart, toggleSaved, isSaved } = useStore();
  
  if (products.length === 0) return null;

  const [featured, ...rest] = products;

  return (
    <div className="electronics-grid">
      {/* Featured product spotlight */}
      {featured && (
        <article 
          className="electronics-featured"
          onClick={() => onProductClick(featured)}
        >
          <div className="featured-image">
            <img src={featured.imageUrl} alt={featured.name} />
            <div className="featured-badge">Featured</div>
          </div>
          <div className="featured-content">
            <span className="featured-brand">{featured.brand}</span>
            <h3 className="featured-name">{featured.name}</h3>
            <p className="featured-desc">{featured.description}</p>
            <div className="featured-footer">
              <span className="featured-price">${featured.price.toFixed(2)}</span>
              <div className="featured-actions">
                <button 
                  className="featured-btn-cart"
                  onClick={(e) => { e.stopPropagation(); addToCart(featured, 1); }}
                >
                  Add to Cart
                </button>
                <button 
                  className={`featured-btn-save ${isSaved(featured.id) ? 'saved' : ''}`}
                  onClick={(e) => { e.stopPropagation(); toggleSaved(featured.id); }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={isSaved(featured.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Regular grid */}
      <div className="electronics-regular">
        {rest.map((product, index) => (
          <article 
            key={product.id}
            className="electronics-card"
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => onProductClick(product)}
          >
            <div className="electronics-card-image">
              <img src={product.imageUrl} alt={product.name} />
              {product.purchase_count > 50 && (
                <span className="electronics-badge">Popular</span>
              )}
            </div>
            <div className="electronics-card-info">
              <span className="electronics-brand">{product.brand}</span>
              <h4 className="electronics-name">{product.name}</h4>
              <div className="electronics-rating">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                {product.rating.toFixed(1)}
              </div>
              <span className="electronics-price">${product.price.toFixed(2)}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

