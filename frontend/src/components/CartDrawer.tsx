import { useState, useEffect } from 'react';
import { useStore } from '../store/StoreContext';
import { QuantityControl } from './QuantityControl';
import './CartDrawer.css';

interface CartDrawerProps {
  onCheckout: () => void;
}

export function CartDrawer({ onCheckout }: CartDrawerProps) {
  const { 
    cart, 
    isCartOpen, 
    closeCart, 
    removeFromCart, 
    updateQuantity, 
    cartTotal,
    cartCount 
  } = useStore();
  
  const [isClosing, setIsClosing] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        handleClose();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      closeCart();
      setIsClosing(false);
    }, 250);
  };

  const handleRemove = (productId: string) => {
    setRemovingId(productId);
    setTimeout(() => {
      removeFromCart(productId);
      setRemovingId(null);
    }, 200);
  };

  const handleCheckout = () => {
    handleClose();
    setTimeout(onCheckout, 300);
  };

  if (!isCartOpen && !isClosing) return null;

  return (
    <div 
      className={`cart-drawer-overlay ${isClosing ? 'closing' : ''}`}
      onClick={handleClose}
    >
      <aside 
        className={`cart-drawer ${isClosing ? 'closing' : ''}`}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <header className="cart-drawer-header">
          <h2 className="cart-drawer-title">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            Your Cart
            {cartCount > 0 && (
              <span className="cart-count-badge">{cartCount}</span>
            )}
          </h2>
          <button 
            className="cart-drawer-close" 
            onClick={handleClose}
            aria-label="Close cart"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </header>

        {/* Content */}
        <div className="cart-drawer-content">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1"/>
                  <circle cx="20" cy="21" r="1"/>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
              </div>
              <p className="cart-empty-text">Your cart is empty</p>
              <p className="cart-empty-subtext">Add some products to get started!</p>
              <button className="cart-empty-button" onClick={handleClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="cart-items">
              {cart.map((item, index) => (
                <li 
                  key={item.product.id} 
                  className={`cart-item ${removingId === item.product.id ? 'removing' : ''}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="cart-item-image">
                    <img 
                      src={item.product.imageUrl} 
                      alt={item.product.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x80/1a1a2e/a78bfa?text=Product';
                      }}
                    />
                  </div>
                  
                  <div className="cart-item-details">
                    <h4 className="cart-item-name">{item.product.name}</h4>
                    <p className="cart-item-brand">{item.product.brand}</p>
                    <p className="cart-item-price price">${item.product.price.toFixed(2)}</p>
                  </div>
                  
                  <div className="cart-item-actions">
                    <QuantityControl
                      value={item.quantity}
                      onChange={(qty) => updateQuantity(item.product.id, qty)}
                      min={1}
                      max={10}
                      size="sm"
                    />
                    <button 
                      className="cart-item-remove"
                      onClick={() => handleRemove(item.product.id)}
                      aria-label={`Remove ${item.product.name} from cart`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                  
                  <div className="cart-item-total">
                    <span className="cart-item-total-label">Subtotal</span>
                    <span className="cart-item-total-value price">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <footer className="cart-drawer-footer">
            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Subtotal ({cartCount} items)</span>
                <span className="price">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="cart-summary-row shipping">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="cart-summary-row total">
                <span>Total</span>
                <span className="price">${cartTotal.toFixed(2)}</span>
              </div>
            </div>
            
            <button className="checkout-button" onClick={handleCheckout}>
              Proceed to Checkout
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

