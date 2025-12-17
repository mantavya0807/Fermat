import type { Product } from '../../types';
import { useStore } from '../../store/StoreContext';
import './ClothingGrid.css';

interface ClothingGridProps {
  products: Product[];
  onProductClick: (product: Product) => void;
}

export function ClothingGrid({ products, onProductClick }: ClothingGridProps) {
  const { addToCart, toggleSaved, isSaved } = useStore();

  return (
    <div className="clothing-grid">
      {products.map((product, index) => {
        // Masonry effect: vary heights
        const isLarge = index % 5 === 0 || index % 7 === 0;
        
        return (
          <article 
            key={product.id}
            className={`clothing-card ${isLarge ? 'large' : ''}`}
            style={{ animationDelay: `${index * 40}ms` }}
            onClick={() => onProductClick(product)}
          >
            <div className="clothing-card-image">
              <img src={product.imageUrl} alt={product.name} />
              <div className="clothing-card-overlay">
                <button 
                  className="clothing-quick-add"
                  onClick={(e) => { e.stopPropagation(); addToCart(product, 1); }}
                >
                  Quick Add
                </button>
              </div>
              <button 
                className={`clothing-save ${isSaved(product.id) ? 'saved' : ''}`}
                onClick={(e) => { e.stopPropagation(); toggleSaved(product.id); }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill={isSaved(product.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
            <div className="clothing-card-info">
              <span className="clothing-brand">{product.brand}</span>
              <h4 className="clothing-name">{product.name}</h4>
              <span className="clothing-price">${product.price.toFixed(2)}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

