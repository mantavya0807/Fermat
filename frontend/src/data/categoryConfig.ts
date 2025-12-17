export interface CategoryConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  gradientFrom: string;
  gradientTo: string;
  heroImage: string;
  iconBg: string;
  layout: 'grid' | 'masonry' | 'large-cards' | 'dynamic' | 'list';
  filterLabels: {
    brand: string;
    priceRange: string;
    extra?: string;
  };
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'electronics',
    slug: 'electronics',
    name: 'Electronics',
    tagline: 'Tech that powers your world',
    description: 'Discover cutting-edge gadgets, premium audio, and smart devices',
    primaryColor: '#3B82F6',
    secondaryColor: '#1D4ED8',
    gradientFrom: '#1E3A8A',
    gradientTo: '#3B82F6',
    heroImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200',
    iconBg: 'linear-gradient(135deg, #1E3A8A 0%, #3B82F6 100%)',
    layout: 'grid',
    filterLabels: {
      brand: 'Brand',
      priceRange: 'Price Range',
      extra: 'Features'
    }
  },
  {
    id: 'clothing',
    slug: 'clothing',
    name: 'Clothing',
    tagline: 'Style that speaks',
    description: 'Curated fashion for every occasion and every you',
    primaryColor: '#EC4899',
    secondaryColor: '#DB2777',
    gradientFrom: '#831843',
    gradientTo: '#EC4899',
    heroImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
    iconBg: 'linear-gradient(135deg, #831843 0%, #EC4899 100%)',
    layout: 'masonry',
    filterLabels: {
      brand: 'Designer',
      priceRange: 'Budget',
      extra: 'Style'
    }
  },
  {
    id: 'home-garden',
    slug: 'home-garden',
    name: 'Home & Garden',
    tagline: 'Create your sanctuary',
    description: 'Transform your space with curated home essentials and garden treasures',
    primaryColor: '#10B981',
    secondaryColor: '#059669',
    gradientFrom: '#064E3B',
    gradientTo: '#10B981',
    heroImage: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200',
    iconBg: 'linear-gradient(135deg, #064E3B 0%, #10B981 100%)',
    layout: 'large-cards',
    filterLabels: {
      brand: 'Brand',
      priceRange: 'Price Range',
      extra: 'Room'
    }
  },
  {
    id: 'sports',
    slug: 'sports',
    name: 'Sports & Outdoors',
    tagline: 'Gear up for adventure',
    description: 'Performance equipment for athletes and outdoor enthusiasts',
    primaryColor: '#F97316',
    secondaryColor: '#EA580C',
    gradientFrom: '#7C2D12',
    gradientTo: '#F97316',
    heroImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200',
    iconBg: 'linear-gradient(135deg, #7C2D12 0%, #F97316 100%)',
    layout: 'dynamic',
    filterLabels: {
      brand: 'Brand',
      priceRange: 'Price Range',
      extra: 'Activity'
    }
  },
  {
    id: 'books',
    slug: 'books',
    name: 'Books',
    tagline: 'Stories that inspire',
    description: 'Bestsellers, classics, and hidden gems for every reader',
    primaryColor: '#D97706',
    secondaryColor: '#B45309',
    gradientFrom: '#78350F',
    gradientTo: '#D97706',
    heroImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200',
    iconBg: 'linear-gradient(135deg, #78350F 0%, #D97706 100%)',
    layout: 'list',
    filterLabels: {
      brand: 'Publisher',
      priceRange: 'Price Range',
      extra: 'Genre'
    }
  }
];

export const getCategoryBySlug = (slug: string): CategoryConfig | undefined => {
  return CATEGORIES.find(c => c.slug === slug);
};

export const getCategoryById = (id: string): CategoryConfig | undefined => {
  return CATEGORIES.find(c => c.id === id);
};

// Map API category names to our config
export const CATEGORY_NAME_MAP: Record<string, string> = {
  'Electronics': 'electronics',
  'Clothing': 'clothing',
  'Home & Garden': 'home-garden',
  'Sports & Outdoors': 'sports',
  'Books': 'books'
};

export const getCategorySlugFromName = (name: string): string | undefined => {
  return CATEGORY_NAME_MAP[name];
};

