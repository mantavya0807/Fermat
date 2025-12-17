import { useStore } from '../store/StoreContext';
import { ThemeToggle } from './ThemeToggle';
import { SearchBar } from './SearchBar';
import type { Route } from '../hooks/useRouter';
import './Header.css';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  route: Route;
  onNavigate: (route: Route) => void;
}

export function Header({ 
  isDark, 
  onToggleTheme, 
  searchValue, 
  onSearchChange,
  route,
  onNavigate
}: HeaderProps) {
  const { openCart, cartCount, savedCount } = useStore();

  const isHome = route === '/';

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-brand" onClick={() => onNavigate('/')} role="button" tabIndex={0}>
          <svg className="header-logo" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <h1 className="header-title">Catalog</h1>
        </div>

        {isHome && (
          <div className="header-search">
            <SearchBar
              value={searchValue}
              onChange={onSearchChange}
              placeholder="Search products..."
            />
          </div>
        )}

        <div className="header-actions">
          {/* Saved/Wishlist button */}
          <button 
            className={`header-icon-btn ${route === '/saved' ? 'active' : ''}`}
            onClick={() => onNavigate('/saved')}
            aria-label="Saved items"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill={route === '/saved' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            {savedCount > 0 && (
              <span className="header-badge">{savedCount}</span>
            )}
          </button>

          {/* Cart button */}
          <button 
            className="header-icon-btn cart-btn"
            onClick={openCart}
            aria-label="Shopping cart"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            {cartCount > 0 && (
              <span className="header-badge cart-badge">{cartCount}</span>
            )}
          </button>

          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}

