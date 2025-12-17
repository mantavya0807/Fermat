import type { Product } from '../types';
import { ProductCard } from './ProductCard';
import './ProductGrid.css';

interface ProductGridProps {
  products: Product[];
  hasMore: boolean;
  onLoadMore: () => void;
  loading: boolean;
  onProductClick: (product: Product) => void;
}

export function ProductGrid({ products, hasMore, onLoadMore, loading, onProductClick }: ProductGridProps) {
  return (
    <div className="product-grid-container">
      <div className="product-grid">
        {products.map((product, index) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            index={index} 
            onClick={() => onProductClick(product)}
          />
        ))}
      </div>
      
      {hasMore && (
        <div className="load-more-container">
          <button 
            className="load-more-button"
            onClick={onLoadMore}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Loading...
              </>
            ) : (
              'Load More Products'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
