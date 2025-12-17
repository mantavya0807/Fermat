# Loom Walkthrough Script (3 minutes)

## 1. Problem Summary (30 seconds)

"Hi! I built a product catalog application that lets users search, filter, and sort through products. The key challenge was calculating product popularity from order history and creating a responsive, user-friendly interface.

Let me show you what I built."

## 2. Quick Demo (45 seconds)

**Show the app:**
- "Here's the catalog with 2000 products loaded"
- "You can search - notice the 300ms debounce"
- "Filter by category, brand, and price range - filters stack"
- "Sort by price, rating, or popularity"
- "The URL updates so links are shareable"
- "Toggle dark/light mode - preference is saved"

## 3. Backend API Design (45 seconds)

**Open `backend/src/app.py`:**
- "Flask backend with three endpoints"
- "GET /api/products handles search, filter, sort, and pagination"
- "GET /api/meta returns categories and brands for the filter dropdowns"
- "Data is loaded at startup into memory"

**Open `backend/src/search.py`:**
- "Search matches name OR description, case-insensitive"
- "Filters use AND logic - all must match"
- "Sort defaults to popularity if not specified"

## 4. Popularity Calculation (30 seconds)

**Open `backend/src/popularity.py`:**
- "Popularity is calculated by summing order quantities"
- "Loop through all orders, for each item add the quantity to that product's count"
- "Products not in any order get zero"
- "This runs once at startup - O(n) complexity"

## 5. Frontend State Management (30 seconds)

**Open `frontend/src/App.tsx`:**
- "State is managed with React hooks"
- "useDebounce delays the API call while typing"
- "useUrlState syncs filters to the URL"
- "useProducts handles fetching with abort support"

**Open `frontend/src/hooks/useProducts.ts`:**
- "AbortController cancels pending requests when filters change"
- "Prevents race conditions and wasted network calls"

## 6. Tests (15 seconds)

**Terminal:**
```bash
cd backend && pytest -v
```

- "Unit tests for popularity calculation and filter logic"
- "Edge cases covered: minPrice > maxPrice, unknown sort options, missing products in orders"

## Closing

"Questions? Happy to dive deeper into any part of the implementation."

