import { CATEGORIES, type CategoryConfig } from '../data/categoryConfig';
import './CategoryShowcase.css';

interface CategoryShowcaseProps {
  onCategoryClick: (slug: string) => void;
  categoryCounts?: Record<string, number>;
}

export function CategoryShowcase({ onCategoryClick, categoryCounts = {} }: CategoryShowcaseProps) {
  return (
    <section className="category-showcase">
      <div className="showcase-header">
        <h2 className="showcase-title">Shop by Category</h2>
        <p className="showcase-subtitle">Explore our curated collections</p>
      </div>

      <div className="showcase-grid">
        {CATEGORIES.map((category, index) => (
          <CategoryCard 
            key={category.id} 
            category={category} 
            index={index}
            productCount={categoryCounts[category.name] || 0}
            onClick={() => onCategoryClick(category.slug)}
          />
        ))}
      </div>
    </section>
  );
}

interface CategoryCardProps {
  category: CategoryConfig;
  index: number;
  productCount: number;
  onClick: () => void;
}

function CategoryCard({ category, index, productCount, onClick }: CategoryCardProps) {
  return (
    <article 
      className="category-card"
      style={{ 
        '--category-primary': category.primaryColor,
        '--category-gradient': `linear-gradient(135deg, ${category.gradientFrom} 0%, ${category.gradientTo} 100%)`,
        '--delay': `${index * 100}ms`
      } as React.CSSProperties}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      {/* Background image */}
      <div className="category-card-bg">
        <img 
          src={category.heroImage} 
          alt="" 
          loading="lazy"
        />
        <div className="category-card-overlay" />
      </div>

      {/* Floating accent shapes */}
      <div className="category-card-shapes">
        <div className="shape shape-1" />
        <div className="shape shape-2" />
      </div>

      {/* Content */}
      <div className="category-card-content">
        <div className="category-card-icon">
          {getCategoryIcon(category.id)}
        </div>
        
        <h3 className="category-card-name">{category.name}</h3>
        <p className="category-card-tagline">{category.tagline}</p>
        
        {productCount > 0 && (
          <span className="category-card-count">
            {productCount} products
          </span>
        )}

        <div className="category-card-arrow">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </div>
      </div>
    </article>
  );
}

function getCategoryIcon(categoryId: string) {
  const icons: Record<string, JSX.Element> = {
    electronics: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" ry="2"/>
        <rect x="9" y="9" width="6" height="6"/>
        <line x1="9" y1="1" x2="9" y2="4"/>
        <line x1="15" y1="1" x2="15" y2="4"/>
        <line x1="9" y1="20" x2="9" y2="23"/>
        <line x1="15" y1="20" x2="15" y2="23"/>
        <line x1="20" y1="9" x2="23" y2="9"/>
        <line x1="20" y1="14" x2="23" y2="14"/>
        <line x1="1" y1="9" x2="4" y2="9"/>
        <line x1="1" y1="14" x2="4" y2="14"/>
      </svg>
    ),
    clothing: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
    ),
    'home-garden': (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    sports: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        <path d="M2 12h20"/>
      </svg>
    ),
    books: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        <line x1="8" y1="6" x2="16" y2="6"/>
        <line x1="8" y1="10" x2="14" y2="10"/>
      </svg>
    )
  };

  return icons[categoryId] || icons.electronics;
}

