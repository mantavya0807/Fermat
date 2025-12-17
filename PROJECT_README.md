# E-commerce Product Catalog

A full-stack product catalog application with search, filtering, sorting, and popularity tracking.

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python run.py
```

The backend will start at `http://localhost:5000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will start at `http://localhost:3000`

### Running Both Services

Open two terminals:
1. Terminal 1: `cd backend && python run.py`
2. Terminal 2: `cd frontend && npm run dev`

Then open `http://localhost:3000` in your browser.

---

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   React SPA     │────▶│   Flask API      │────▶│   JSON Data     │
│   (Vite)        │     │   (Python)       │     │   Files         │
└─────────────────┘     └──────────────────┘     └─────────────────┘
      │                        │
      │ URL State              │ In-Memory
      │ localStorage           │ Processing
      ▼                        ▼
┌─────────────────┐     ┌──────────────────┐
│   Theme         │     │   Popularity     │
│   Persistence   │     │   Calculation    │
└─────────────────┘     └──────────────────┘
```

### Backend (Flask)

- **`src/app.py`**: Flask application factory with API routes and CORS
- **`src/data_loader.py`**: Loads and validates JSON data files at startup
- **`src/popularity.py`**: Calculates purchase counts from order history
- **`src/search.py`**: Implements search, filter, sort, and pagination logic

### Frontend (React + Vite + TypeScript)

- **`src/App.tsx`**: Main application component with state management
- **`src/hooks/`**: Custom hooks for products, debounce, theme, URL state
- **`src/components/`**: UI components (ProductCard, SearchBar, FilterPanel, etc.)
- **`src/api/products.ts`**: API client with abort support

---

## API Endpoints

### `GET /api/products`

Returns paginated, filtered, and sorted products.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | Search query (matches name or description) |
| `category` | string | Filter by category (exact match) |
| `brand` | string | Filter by brand (exact match) |
| `minPrice` | number | Minimum price (inclusive) |
| `maxPrice` | number | Maximum price (inclusive) |
| `sort` | string | Sort option: `priceAsc`, `priceDesc`, `ratingDesc`, `popularDesc` |
| `limit` | number | Results per page (default: 20, max: 100) |
| `offset` | number | Pagination offset |

**Response:**
```json
{
  "items": [...],
  "total": 1234,
  "limit": 20,
  "offset": 0
}
```

### `GET /api/products/:id`

Returns a single product with `purchase_count`.

### `GET /api/meta`

Returns filter metadata (categories, brands, price range).

```json
{
  "categories": ["Electronics", "Clothing", ...],
  "brands": ["Apple", "Nike", ...],
  "minPrice": 9.99,
  "maxPrice": 1999.99,
  "totalProducts": 2000
}
```

---

## Popularity Calculation

The popularity (`purchase_count`) is calculated by summing the quantity of each product across all orders:

```python
popularity = {}
for order in orders:
    for item in order["items"]:
        product_id = item["productId"]
        quantity = item["quantity"]
        popularity[product_id] = popularity.get(product_id, 0) + quantity
```

Products not found in any order have `purchase_count = 0`.

This approach was chosen because:
1. **Simple and correct**: Quantity-based counting reflects actual purchase behavior
2. **Efficient**: O(n) single pass through orders at startup
3. **Intuitive**: "X sold" is a familiar metric for users

---

## Running Tests

```bash
cd backend

# Run all tests
pytest

# Run with verbose output
pytest -v

# Run specific test file
pytest tests/test_popularity.py
pytest tests/test_search.py
```

---

## Features Implemented

### Core Requirements ✓
- [x] Product display with responsive grid layout
- [x] Search by name or description
- [x] Filter by category, brand, price range
- [x] Multiple filters simultaneously
- [x] Sort by price, rating, popularity
- [x] Popularity calculation from orders
- [x] Loading states (skeleton)
- [x] Empty state with clear filters suggestion
- [x] Error handling with retry

### Bonus Features ✓
- [x] Pagination with "Load More"
- [x] Debounced search (300ms)
- [x] URL state management (shareable links)
- [x] Dark/Light mode with localStorage persistence
- [x] Keyboard shortcut (`/` to focus search)
- [x] Smooth animations and transitions

---

## Tradeoffs and Assumptions

### Assumptions Made
1. **Data fits in memory**: Products and orders are loaded at startup. For very large datasets, a database would be needed.
2. **Case-insensitive search**: Search matches are case-insensitive substring matches.
3. **Price range inclusive**: Both minPrice and maxPrice are inclusive.
4. **Secondary sort by name**: When primary sort values are equal, products are sorted alphabetically by name.

### Tradeoffs
| Decision | Tradeoff |
|----------|----------|
| In-memory data | Fast reads, but not scalable for huge datasets |
| Substring search | Simple implementation, but not fuzzy/typo-tolerant |
| Client-side URL state | No server round-trip, but increases URL length |
| CSS-only animations | Lightweight, but limited compared to animation libraries |

---

## What I Would Do With More Time

1. **Full-text search**: Use Elasticsearch or PostgreSQL full-text search for better relevance
2. **Co-purchase recommendations**: Analyze order data to suggest "frequently bought together" products
3. **Infinite scroll**: Replace "Load More" with intersection observer-based infinite scroll
4. **React Query**: Use TanStack Query for better caching and request deduplication
5. **Unit tests for frontend**: Add Jest/Vitest tests for hooks and components
6. **E2E tests**: Add Playwright tests for critical user flows
7. **Accessibility audit**: Run axe-core and fix any accessibility issues
8. **Performance optimization**: Add virtualization for large product grids

---

## Known Limitations

1. Image URLs may fail to load (fallback placeholder is shown)
2. No product detail page (clicking on cards does nothing)
3. No persistence of filters across sessions (only URL)
4. Search is basic substring matching (no stemming or fuzzy search)

