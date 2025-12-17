import { useState, useEffect } from 'react';
import { useStore } from '../store/StoreContext';
import { getProducts } from '../api/products';
import type { Product } from '../types';
import type { Route } from '../hooks/useRouter';
import './SavedPage.css';

interface SavedPageProps {
  onNavigate: (route: Route) => void;
  onProductClick: (product: Product) => void;
}

export function SavedPage({ onNavigate, onProductClick }: SavedPageProps) {
  const { saved, toggleSaved, addToCart } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedProducts = async () => {
      if (saved.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Fetch all products and filter by saved IDs
        const response = await getProducts({}, 100, 0);
        const savedProducts = response.items.filter(p => saved.includes(p.id));
        setProducts(savedProducts);
      } catch (error) {
        console.error('Failed to fetch saved products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedProducts();
  }, [saved]);

  const handleMoveToCart = (product: Product) => {
    addToCart(product, 1);
    toggleSaved(product.id);
  };

  if (loading) {
    return (
      <div className="saved-page page-transition">
        <div className="saved-container">
          <div className="saved-loading">
            <div className="spinner-large" />
            <p>Loading your saved items...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="saved-page page-transition">
      <div className="saved-container">
        <button className="saved-back" onClick={() => onNavigate('/')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/>
            <polyline points="12 19 5 12 12 5"/>
          </svg>
          Back to Shopping
        </button>

        <div className="saved-header">
          <h1 className="saved-title">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            Saved Items
          </h1>
          <span className="saved-count">{saved.length} {saved.length === 1 ? 'item' : 'items'}</span>
        </div>

        {products.length === 0 ? (
          <div className="saved-empty">
            <div className="saved-empty-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <h2>No saved items yet</h2>
            <p>Start adding products to your wishlist by clicking the heart icon.</p>
            <button className="saved-empty-btn" onClick={() => onNavigate('/')}>
              Browse Products
            </button>
          </div>
        ) : (
          <div className="saved-grid">
            {products.map((product, index) => (
              <article 
                key={product.id} 
                className="saved-card"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div 
                  className="saved-card-image"
                  onClick={() => onProductClick(product)}
                >
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200/1a1a2e/a78bfa?text=Product';
                    }}
                  />
                  {!product.inStock && (
                    <span className="saved-card-badge">Out of Stock</span>
                  )}
                </div>

                <div className="saved-card-info">
                  <div className="saved-card-meta">
                    <span className="saved-card-category">{product.category}</span>
                    <span className="saved-card-brand">{product.brand}</span>
                  </div>

                  <h3 
                    className="saved-card-name"
                    onClick={() => onProductClick(product)}
                  >
                    {product.name}
                  </h3>

                  <div className="saved-card-rating">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    <span>{product.rating.toFixed(1)}</span>
                  </div>

                  <p className="saved-card-price price">${product.price.toFixed(2)}</p>

                  <div className="saved-card-actions">
                    <button 
                      className="saved-card-btn primary"
                      onClick={() => handleMoveToCart(product)}
                      disabled={!product.inStock}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="21" r="1"/>
                        <circle cx="20" cy="21" r="1"/>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                      </svg>
                      Move to Cart
                    </button>
                    <button 
                      className="saved-card-btn secondary"
                      onClick={() => toggleSaved(product.id)}
                      aria-label="Remove from wishlist"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

