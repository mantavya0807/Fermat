import { useState, useEffect, useCallback } from 'react';
import type { Product } from '../types';
import { useStore } from '../store/StoreContext';
import { QuantityControl } from './QuantityControl';
import './ProductModal.css';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { addToCart, toggleSaved, isSaved } = useStore();
  
  const saved = product ? isSaved(product.id) : false;

  // Handle open/close animations
  useEffect(() => {
    if (product) {
      setQuantity(1);
      setImageError(false);
      // Trigger enter animation
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    } else {
      setIsVisible(false);
    }
  }, [product]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    
    if (product) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [product]);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  }, [onClose]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      handleClose();
    }
  };

  const handleToggleSaved = () => {
    if (product) {
      toggleSaved(product.id);
      handleClose();
    }
  };

  if (!product) return null;

  const fallbackImage = `https://via.placeholder.com/500x500/1a1a2e/a78bfa?text=${encodeURIComponent(product.name.slice(0, 15))}`;

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <svg 
        key={i} 
        className={`star ${i < Math.floor(rating) ? 'filled' : i < rating ? 'half' : 'empty'}`} 
        width="16" 
        height="16" 
        viewBox="0 0 24 24" 
        fill={i < rating ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ));
  };

  return (
    <div 
      className={`modal-overlay ${isVisible ? 'visible' : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className={`modal-container ${isVisible ? 'visible' : ''}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Close button */}
        <button className="modal-close" onClick={handleClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {/* Image side */}
        <div className="modal-image-wrapper">
          <img
            src={imageError ? fallbackImage : product.imageUrl}
            alt={product.name}
            className="modal-product-image"
            onError={() => setImageError(true)}
          />
          
          {/* Floating badges */}
          <div className="modal-badges">
            {product.purchase_count > 0 && (
              <span className="modal-badge popular">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
                {product.purchase_count} sold
              </span>
            )}
            {!product.inStock && (
              <span className="modal-badge out-of-stock">Sold Out</span>
            )}
          </div>
        </div>

        {/* Content side */}
        <div className="modal-content">
          <div className="modal-header">
            <span className="modal-brand">{product.brand}</span>
            <span className="modal-category">{product.category}</span>
          </div>

          <h2 id="modal-title" className="modal-title">{product.name}</h2>

          <div className="modal-rating-row">
            <div className="modal-stars">{renderStars(product.rating)}</div>
            <span className="modal-rating-text">{product.rating.toFixed(1)} rating</span>
          </div>

          <p className="modal-price">${product.price.toFixed(2)}</p>

          <p className="modal-description">{product.description}</p>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="modal-tags">
              {product.tags.map(tag => (
                <span key={tag} className="modal-tag">{tag}</span>
              ))}
            </div>
          )}

          {/* Stock indicator */}
          <div className={`modal-stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}`}>
            <span className="stock-dot" />
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </div>

          {/* Actions */}
          <div className="modal-actions">
            {product.inStock && (
              <div className="modal-quantity-row">
                <span className="quantity-label">Qty</span>
                <QuantityControl
                  value={quantity}
                  onChange={setQuantity}
                  min={1}
                  max={10}
                />
              </div>
            )}

            <div className="modal-buttons">
              <button
                className="modal-btn-cart"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                Add to Bag
              </button>

              <button
                className={`modal-btn-save ${saved ? 'saved' : ''}`}
                onClick={handleToggleSaved}
              >
                <svg 
                  width="20" 
                  height="20" 
                  viewBox="0 0 24 24" 
                  fill={saved ? 'currentColor' : 'none'} 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
