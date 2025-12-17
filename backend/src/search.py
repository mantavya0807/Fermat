"""
Search and Filter Module
Handles search, filtering, sorting, and pagination of products.
"""

from typing import Any, Optional

# Valid sort options
VALID_SORT_OPTIONS = {"priceAsc", "priceDesc", "ratingDesc", "popularDesc"}
DEFAULT_LIMIT = 20
MAX_LIMIT = 100


class InvalidParamsError(Exception):
    """Raised when request parameters are invalid."""
    pass


def search_products(
    products: list[dict],
    q: Optional[str] = None,
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = None,
    limit: int = DEFAULT_LIMIT,
    offset: int = 0
) -> tuple[list[dict], int]:
    """
    Search, filter, sort, and paginate products.
    
    Args:
        products: List of products with purchase_count attached
        q: Search query for name/description (case-insensitive)
        category: Filter by exact category match
        brand: Filter by exact brand match
        min_price: Minimum price (inclusive)
        max_price: Maximum price (inclusive)
        sort: Sort option (priceAsc, priceDesc, ratingDesc, popularDesc)
        limit: Number of results to return
        offset: Starting position for pagination
        
    Returns:
        Tuple of (filtered_products, total_count)
        
    Raises:
        InvalidParamsError: If parameters are invalid
    """
    # Validate parameters
    validate_params(min_price, max_price, sort, limit, offset)
    
    # Apply filters
    filtered = products
    
    # Search query
    if q:
        q_lower = q.lower()
        filtered = [
            p for p in filtered
            if q_lower in p.get("name", "").lower() 
            or q_lower in p.get("description", "").lower()
        ]
    
    # Category filter
    if category:
        filtered = [p for p in filtered if p.get("category") == category]
    
    # Brand filter
    if brand:
        filtered = [p for p in filtered if p.get("brand") == brand]
    
    # Price range filter
    if min_price is not None:
        filtered = [p for p in filtered if p.get("price", 0) >= min_price]
    
    if max_price is not None:
        filtered = [p for p in filtered if p.get("price", 0) <= max_price]
    
    # Get total before pagination
    total = len(filtered)
    
    # Apply sorting
    filtered = sort_products(filtered, sort)
    
    # Apply pagination
    filtered = filtered[offset:offset + limit]
    
    return filtered, total


def validate_params(
    min_price: Optional[float],
    max_price: Optional[float],
    sort: Optional[str],
    limit: int,
    offset: int
) -> None:
    """Validate search parameters."""
    
    # Check min/max price relationship
    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise InvalidParamsError(
                f"minPrice ({min_price}) cannot be greater than maxPrice ({max_price})"
            )
    
    # Check sort option
    if sort and sort not in VALID_SORT_OPTIONS:
        raise InvalidParamsError(
            f"Invalid sort option: '{sort}'. Valid options: {', '.join(VALID_SORT_OPTIONS)}"
        )
    
    # Check limit
    if limit < 1:
        raise InvalidParamsError("limit must be at least 1")
    if limit > MAX_LIMIT:
        raise InvalidParamsError(f"limit cannot exceed {MAX_LIMIT}")
    
    # Check offset
    if offset < 0:
        raise InvalidParamsError("offset cannot be negative")


def sort_products(products: list[dict], sort: Optional[str]) -> list[dict]:
    """
    Sort products by the specified sort option.
    
    For equal values, secondary sort by name alphabetically.
    """
    if not sort:
        # Default: sort by popularity descending, then name
        return sorted(
            products, 
            key=lambda p: (-p.get("purchase_count", 0), p.get("name", ""))
        )
    
    if sort == "priceAsc":
        return sorted(
            products, 
            key=lambda p: (p.get("price", 0), p.get("name", ""))
        )
    
    if sort == "priceDesc":
        return sorted(
            products, 
            key=lambda p: (-p.get("price", 0), p.get("name", ""))
        )
    
    if sort == "ratingDesc":
        return sorted(
            products, 
            key=lambda p: (-p.get("rating", 0), p.get("name", ""))
        )
    
    if sort == "popularDesc":
        return sorted(
            products, 
            key=lambda p: (-p.get("purchase_count", 0), p.get("name", ""))
        )
    
    return products


def get_metadata(products: list[dict]) -> dict:
    """
    Extract metadata from products for filter options.
    
    Returns:
        Dictionary with categories, brands, minPrice, maxPrice, totalProducts
    """
    if not products:
        return {
            "categories": [],
            "brands": [],
            "minPrice": 0,
            "maxPrice": 0,
            "totalProducts": 0
        }
    
    categories = sorted(set(p.get("category") for p in products if p.get("category")))
    brands = sorted(set(p.get("brand") for p in products if p.get("brand")))
    prices = [p.get("price", 0) for p in products]
    
    return {
        "categories": categories,
        "brands": brands,
        "minPrice": min(prices) if prices else 0,
        "maxPrice": max(prices) if prices else 0,
        "totalProducts": len(products)
    }

