import type { CategoryConfig } from '../data/categoryConfig';
import './CategoryHero.css';

interface CategoryHeroProps {
  category: CategoryConfig;
  productCount: number;
  brandCount: number;
  priceRange: { min: number; max: number };
}

export function CategoryHero({ category, productCount, brandCount, priceRange }: CategoryHeroProps) {
  return (
    <section 
      className="category-hero"
      style={{
        '--hero-primary': category.primaryColor,
        '--hero-secondary': category.secondaryColor,
        '--hero-gradient-from': category.gradientFrom,
        '--hero-gradient-to': category.gradientTo,
      } as React.CSSProperties}
    >
      {/* Background */}
      <div className="hero-background">
        <img 
          src={category.heroImage} 
          alt="" 
          className="hero-bg-image"
        />
        <div className="hero-overlay" />
        
        {/* Animated shapes */}
        <div className="hero-shapes">
          <div className="hero-shape shape-circle" />
          <div className="hero-shape shape-ring" />
          <div className="hero-shape shape-dot dot-1" />
          <div className="hero-shape shape-dot dot-2" />
          <div className="hero-shape shape-dot dot-3" />
        </div>
      </div>

      {/* Content */}
      <div className="hero-content">
        <div className="hero-text">
          <span className="hero-label">{category.name}</span>
          <h1 className="hero-title">{category.tagline}</h1>
          <p className="hero-description">{category.description}</p>
        </div>

        {/* Stats bar */}
        <div className="hero-stats">
          <div className="hero-stat">
            <span className="stat-value">{productCount}</span>
            <span className="stat-label">Products</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="stat-value">{brandCount}</span>
            <span className="stat-label">Brands</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="stat-value">${Math.floor(priceRange.min)} - ${Math.ceil(priceRange.max)}</span>
            <span className="stat-label">Price Range</span>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll">
        <span>Scroll to explore</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
    </section>
  );
}

