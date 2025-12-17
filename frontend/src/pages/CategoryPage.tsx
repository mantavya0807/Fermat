import { useState, useEffect, useMemo } from 'react';
import type { Product, SortOption } from '../types';
import { getCategoryBySlug, CATEGORY_NAME_MAP, type CategoryConfig } from '../data/categoryConfig';
import { CategoryHero } from '../components/CategoryHero';
import { ProductModal } from '../components/ProductModal';
import { ElectronicsGrid } from '../components/layouts/ElectronicsGrid';
import { ClothingGrid } from '../components/layouts/ClothingGrid';
import { HomeGardenGrid } from '../components/layouts/HomeGardenGrid';
import { SportsGrid } from '../components/layouts/SportsGrid';
import { BooksGrid } from '../components/layouts/BooksGrid';
import { getProducts } from '../api/products';
import './CategoryPage.css';

interface CategoryPageProps {
  slug: string;
}

export function CategoryPage({ slug }: CategoryPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Filters
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('popularDesc');

  const category = getCategoryBySlug(slug);

  // Find actual category name from API
  const categoryName = useMemo(() => {
    return Object.entries(CATEGORY_NAME_MAP).find(([, s]) => s === slug)?.[0] || '';
  }, [slug]);

  useEffect(() => {
    if (!categoryName) return;

    const controller = new AbortController();

    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const productsResponse = await getProducts({
          category: categoryName,
          sort: sortBy,
          brand: selectedBrand || undefined,
        }, 50, 0, controller.signal);

        setProducts(productsResponse.items);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    loadData();

    return () => controller.abort();
  }, [categoryName, sortBy, selectedBrand]);

  // Calculate category stats
  const stats = useMemo(() => {
    const prices = products.map(p => p.price);
    const brands = [...new Set(products.map(p => p.brand))];
    return {
      productCount: products.length,
      brandCount: brands.length,
      priceRange: {
        min: prices.length ? Math.min(...prices) : 0,
        max: prices.length ? Math.max(...prices) : 0
      },
      brands
    };
  }, [products]);

  if (!category) {
    return (
      <div className="category-not-found">
        <h2>Category Not Found</h2>
        <p>The category you're looking for doesn't exist.</p>
      </div>
    );
  }

  const renderProductGrid = () => {
    if (loading) {
      return <ProductGridSkeleton layout={category.layout} />;
    }

    if (error) {
      return (
        <div className="category-error">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Try Again</button>
        </div>
      );
    }

    if (products.length === 0) {
      return (
        <div className="category-empty">
          <p>No products found in this category.</p>
        </div>
      );
    }

    const handleProductClick = (product: Product) => setSelectedProduct(product);

    switch (category.layout) {
      case 'grid':
        return <ElectronicsGrid products={products} onProductClick={handleProductClick} />;
      case 'masonry':
        return <ClothingGrid products={products} onProductClick={handleProductClick} />;
      case 'large-cards':
        return <HomeGardenGrid products={products} onProductClick={handleProductClick} />;
      case 'dynamic':
        return <SportsGrid products={products} onProductClick={handleProductClick} />;
      case 'list':
        return <BooksGrid products={products} onProductClick={handleProductClick} />;
      default:
        return <ElectronicsGrid products={products} onProductClick={handleProductClick} />;
    }
  };

  return (
    <div 
      className="category-page"
      data-category={category.id}
      style={{
        '--category-primary': category.primaryColor,
        '--category-secondary': category.secondaryColor,
      } as React.CSSProperties}
    >
      <CategoryHero 
        category={category}
        productCount={stats.productCount}
        brandCount={stats.brandCount}
        priceRange={stats.priceRange}
      />

      <div className="category-content">
        {/* Filters bar */}
        <div className="category-filters-bar">
          <div className="filter-pills">
            <button 
              className={`filter-pill ${!selectedBrand ? 'active' : ''}`}
              onClick={() => setSelectedBrand('')}
            >
              All Brands
            </button>
            {stats.brands.slice(0, 6).map(brand => (
              <button
                key={brand}
                className={`filter-pill ${selectedBrand === brand ? 'active' : ''}`}
                onClick={() => setSelectedBrand(brand)}
              >
                {brand}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="sort-select"
            >
              <option value="popularDesc">Most Popular</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="ratingDesc">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Product grid */}
        <div className="category-products">
          {renderProductGrid()}
        </div>
      </div>

      {/* Product Modal */}
      <ProductModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
    </div>
  );
}

function ProductGridSkeleton({ layout }: { layout: CategoryConfig['layout'] }) {
  const count = layout === 'list' ? 6 : 8;
  
  return (
    <div className={`skeleton-grid skeleton-${layout}`}>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 100}ms` }}>
          <div className="skeleton-image" />
          <div className="skeleton-content">
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}
