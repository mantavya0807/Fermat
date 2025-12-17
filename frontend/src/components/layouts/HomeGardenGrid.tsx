import type { Product } from '../../types';
import { useStore } from '../../store/StoreContext';
import './HomeGardenGrid.css';

interface HomeGardenGridProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

export function HomeGardenGrid({ products, onProductClick }: HomeGardenGridProps) {
  const { addToCart, toggleSaved, isSaved } = useStore();

  return (
    <div className="home-garden-grid">
      {products.map((product, index) => (
        <article 
          key={product.id}
          className="home-card"
          style={{ animationDelay: `${index * 60}ms` }}
          onClick={() => onProductClick(product)}
        >
          <div className="home-card-image">
            <img src={product.imageUrl} alt={product.name} />
            <div className="home-card-gradient" />
            
            <button 
              className={`home-save ${isSaved(product.id) ? 'saved' : ''}`}
              onClick={(e) => { e.stopPropagation(); toggleSaved(product.id); }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={isSaved(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          </div>

          <div className="home-card-content">
            <div className="home-card-header">
              <span className="home-brand">{product.brand}</span>
              <div className="home-rating">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                {product.rating.toFixed(1)}
              </div>
            </div>

            <h4 className="home-name">{product.name}</h4>
            <p className="home-desc">{product.description}</p>

            <div className="home-card-footer">
              <span className="home-price">${product.price.toFixed(2)}</span>
              <button 
                className="home-add-btn"
                onClick={(e) => { e.stopPropagation(); addToCart(product, 1); }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

