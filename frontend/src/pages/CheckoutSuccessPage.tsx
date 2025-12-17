import { useEffect, useState } from 'react';
import type { Route } from '../hooks/useRouter';
import './CheckoutSuccessPage.css';

interface CheckoutSuccessPageProps {
  onNavigate: (route: Route) => void;
}

export function CheckoutSuccessPage({ onNavigate }: CheckoutSuccessPageProps) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="success-page page-transition">
      {showConfetti && (
        <div className="confetti-container">
          {[...Array(50)].map((_, i) => (
            <div 
              key={i} 
              className="confetti"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['#E8A4A8', '#A78BFA', '#67E8F9', '#F4A699', '#4ADE80'][Math.floor(Math.random() * 5)]
              }}
            />
          ))}
        </div>
      )}

      <div className="success-content">
        <div className="success-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" className="circle-path" />
            <polyline points="22 4 12 14.01 9 11.01" className="check-path" />
          </svg>
        </div>

        <h1 className="success-title">Order Confirmed!</h1>
        <p className="success-message">
          Thank you for your purchase. We've sent a confirmation email with your order details.
        </p>

        <div className="success-order-info">
          <div className="order-info-item">
            <span className="order-info-label">Order Number</span>
            <span className="order-info-value">#{Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
          </div>
          <div className="order-info-item">
            <span className="order-info-label">Estimated Delivery</span>
            <span className="order-info-value">
              {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </span>
          </div>
        </div>

        <div className="success-actions">
          <button className="success-btn primary" onClick={() => onNavigate('/')}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

