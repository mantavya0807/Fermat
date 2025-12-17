"""
Tests for search and filter module.
"""

import pytest
from src.search import (
    search_products,
    validate_params,
    sort_products,
    get_metadata,
    InvalidParamsError,
    DEFAULT_LIMIT
)


# Sample test data
SAMPLE_PRODUCTS = [
    {
        "id": "PROD-1",
        "name": "Wireless Headphones",
        "description": "Premium audio headphones",
        "price": 199.99,
        "category": "Electronics",
        "brand": "AudioTech",
        "rating": 4.5,
        "purchase_count": 100
    },
    {
        "id": "PROD-2",
        "name": "Cotton T-Shirt",
        "description": "Comfortable organic cotton shirt",
        "price": 29.99,
        "category": "Clothing",
        "brand": "EcoWear",
        "rating": 4.2,
        "purchase_count": 50
    },
    {
        "id": "PROD-3",
        "name": "Running Shoes",
        "description": "Lightweight athletic footwear",
        "price": 129.99,
        "category": "Sports",
        "brand": "SpeedRun",
        "rating": 4.8,
        "purchase_count": 200
    },
    {
        "id": "PROD-4",
        "name": "Gaming Headphones",
        "description": "Surround sound gaming headset",
        "price": 89.99,
        "category": "Electronics",
        "brand": "GameGear",
        "rating": 4.0,
        "purchase_count": 75
    },
]


class TestSearchProducts:
    """Tests for search_products function."""
    
    def test_no_filters_returns_all(self):
        """No filters returns all products."""
        items, total = search_products(SAMPLE_PRODUCTS)
        assert total == 4
        assert len(items) == 4
    
    def test_search_by_name(self):
        """Search query matches name."""
        items, total = search_products(SAMPLE_PRODUCTS, q="headphones")
        assert total == 2
        assert all("headphones" in p["name"].lower() for p in items)
    
    def test_search_by_description(self):
        """Search query matches description."""
        items, total = search_products(SAMPLE_PRODUCTS, q="cotton")
        assert total == 1
        assert items[0]["id"] == "PROD-2"
    
    def test_search_case_insensitive(self):
        """Search is case insensitive."""
        items1, _ = search_products(SAMPLE_PRODUCTS, q="HEADPHONES")
        items2, _ = search_products(SAMPLE_PRODUCTS, q="headphones")
        assert len(items1) == len(items2) == 2
    
    def test_filter_by_category(self):
        """Filter by exact category match."""
        items, total = search_products(SAMPLE_PRODUCTS, category="Electronics")
        assert total == 2
        assert all(p["category"] == "Electronics" for p in items)
    
    def test_filter_by_brand(self):
        """Filter by exact brand match."""
        items, total = search_products(SAMPLE_PRODUCTS, brand="AudioTech")
        assert total == 1
        assert items[0]["brand"] == "AudioTech"
    
    def test_filter_by_min_price(self):
        """Filter by minimum price (inclusive)."""
        items, total = search_products(SAMPLE_PRODUCTS, min_price=100.00)
        assert total == 2
        assert all(p["price"] >= 100.00 for p in items)
    
    def test_filter_by_max_price(self):
        """Filter by maximum price (inclusive)."""
        items, total = search_products(SAMPLE_PRODUCTS, max_price=50.00)
        assert total == 1
        assert all(p["price"] <= 50.00 for p in items)
    
    def test_filter_by_price_range(self):
        """Filter by price range."""
        items, total = search_products(SAMPLE_PRODUCTS, min_price=50.00, max_price=150.00)
        assert total == 2
        assert all(50.00 <= p["price"] <= 150.00 for p in items)
    
    def test_multiple_filters_combined(self):
        """Multiple filters apply simultaneously (AND logic)."""
        items, total = search_products(
            SAMPLE_PRODUCTS,
            category="Electronics",
            max_price=100.00
        )
        assert total == 1
        assert items[0]["id"] == "PROD-4"
    
    def test_search_and_filter_combined(self):
        """Search and filters work together."""
        items, total = search_products(
            SAMPLE_PRODUCTS,
            q="headphones",
            category="Electronics"
        )
        assert total == 2
    
    def test_no_results_returns_empty(self):
        """No matching results returns empty list."""
        items, total = search_products(SAMPLE_PRODUCTS, q="nonexistent")
        assert total == 0
        assert items == []
    
    def test_pagination_limit(self):
        """Limit restricts number of results."""
        items, total = search_products(SAMPLE_PRODUCTS, limit=2)
        assert total == 4  # Total before pagination
        assert len(items) == 2
    
    def test_pagination_offset(self):
        """Offset skips initial results."""
        items1, _ = search_products(SAMPLE_PRODUCTS, limit=2, offset=0)
        items2, _ = search_products(SAMPLE_PRODUCTS, limit=2, offset=2)
        
        # Should be different items
        ids1 = {p["id"] for p in items1}
        ids2 = {p["id"] for p in items2}
        assert ids1.isdisjoint(ids2)
    
    def test_offset_beyond_results(self):
        """Offset beyond results returns empty."""
        items, total = search_products(SAMPLE_PRODUCTS, offset=100)
        assert total == 4
        assert items == []


class TestValidateParams:
    """Tests for validate_params function."""
    
    def test_valid_params_pass(self):
        """Valid parameters don't raise."""
        validate_params(10.0, 100.0, "priceAsc", 20, 0)
    
    def test_min_greater_than_max_raises(self):
        """minPrice > maxPrice raises InvalidParamsError."""
        with pytest.raises(InvalidParamsError) as exc:
            validate_params(100.0, 50.0, None, 20, 0)
        assert "minPrice" in str(exc.value)
        assert "maxPrice" in str(exc.value)
    
    def test_invalid_sort_raises(self):
        """Unknown sort option raises InvalidParamsError."""
        with pytest.raises(InvalidParamsError) as exc:
            validate_params(None, None, "invalidSort", 20, 0)
        assert "sort option" in str(exc.value).lower()
    
    def test_limit_zero_raises(self):
        """Limit of 0 raises InvalidParamsError."""
        with pytest.raises(InvalidParamsError) as exc:
            validate_params(None, None, None, 0, 0)
        assert "limit" in str(exc.value)
    
    def test_limit_exceeds_max_raises(self):
        """Limit exceeding max raises InvalidParamsError."""
        with pytest.raises(InvalidParamsError) as exc:
            validate_params(None, None, None, 500, 0)
        assert "limit" in str(exc.value)
    
    def test_negative_offset_raises(self):
        """Negative offset raises InvalidParamsError."""
        with pytest.raises(InvalidParamsError) as exc:
            validate_params(None, None, None, 20, -1)
        assert "offset" in str(exc.value)


class TestSortProducts:
    """Tests for sort_products function."""
    
    def test_sort_price_asc(self):
        """Sort by price ascending."""
        result = sort_products(SAMPLE_PRODUCTS, "priceAsc")
        prices = [p["price"] for p in result]
        assert prices == sorted(prices)
    
    def test_sort_price_desc(self):
        """Sort by price descending."""
        result = sort_products(SAMPLE_PRODUCTS, "priceDesc")
        prices = [p["price"] for p in result]
        assert prices == sorted(prices, reverse=True)
    
    def test_sort_rating_desc(self):
        """Sort by rating descending."""
        result = sort_products(SAMPLE_PRODUCTS, "ratingDesc")
        ratings = [p["rating"] for p in result]
        assert ratings == sorted(ratings, reverse=True)
    
    def test_sort_popular_desc(self):
        """Sort by popularity descending."""
        result = sort_products(SAMPLE_PRODUCTS, "popularDesc")
        counts = [p["purchase_count"] for p in result]
        assert counts == sorted(counts, reverse=True)
    
    def test_default_sort_is_popular(self):
        """No sort option defaults to popularity."""
        result = sort_products(SAMPLE_PRODUCTS, None)
        counts = [p["purchase_count"] for p in result]
        assert counts == sorted(counts, reverse=True)
    
    def test_secondary_sort_by_name(self):
        """Equal primary values sort by name alphabetically."""
        products = [
            {"id": "1", "name": "Zebra", "price": 10, "purchase_count": 0},
            {"id": "2", "name": "Alpha", "price": 10, "purchase_count": 0},
            {"id": "3", "name": "Beta", "price": 10, "purchase_count": 0},
        ]
        result = sort_products(products, "priceAsc")
        names = [p["name"] for p in result]
        assert names == ["Alpha", "Beta", "Zebra"]


class TestGetMetadata:
    """Tests for get_metadata function."""
    
    def test_empty_products(self):
        """Empty products returns default metadata."""
        result = get_metadata([])
        assert result["categories"] == []
        assert result["brands"] == []
        assert result["minPrice"] == 0
        assert result["maxPrice"] == 0
        assert result["totalProducts"] == 0
    
    def test_extracts_unique_categories(self):
        """Extracts unique sorted categories."""
        result = get_metadata(SAMPLE_PRODUCTS)
        assert result["categories"] == ["Clothing", "Electronics", "Sports"]
    
    def test_extracts_unique_brands(self):
        """Extracts unique sorted brands."""
        result = get_metadata(SAMPLE_PRODUCTS)
        expected_brands = sorted(["AudioTech", "EcoWear", "SpeedRun", "GameGear"])
        assert result["brands"] == expected_brands
    
    def test_calculates_price_range(self):
        """Calculates min and max price."""
        result = get_metadata(SAMPLE_PRODUCTS)
        assert result["minPrice"] == 29.99
        assert result["maxPrice"] == 199.99
    
    def test_counts_total_products(self):
        """Counts total products."""
        result = get_metadata(SAMPLE_PRODUCTS)
        assert result["totalProducts"] == 4

