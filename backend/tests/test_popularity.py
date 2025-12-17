"""
Tests for popularity calculation module.
"""

import pytest
from src.popularity import (
    calculate_popularity,
    attach_popularity_to_products,
    get_product_with_popularity
)


class TestCalculatePopularity:
    """Tests for calculate_popularity function."""
    
    def test_empty_orders(self):
        """Empty orders list returns empty popularity dict."""
        result = calculate_popularity([])
        assert result == {}
    
    def test_single_order_single_item(self):
        """Single order with one item."""
        orders = [
            {
                "orderId": "ORD-001",
                "items": [{"productId": "PROD-1", "quantity": 2, "price": 10.00}],
                "total": 20.00
            }
        ]
        result = calculate_popularity(orders)
        assert result == {"PROD-1": 2}
    
    def test_single_order_multiple_items(self):
        """Single order with multiple items."""
        orders = [
            {
                "orderId": "ORD-001",
                "items": [
                    {"productId": "PROD-1", "quantity": 2, "price": 10.00},
                    {"productId": "PROD-2", "quantity": 1, "price": 20.00},
                ],
                "total": 40.00
            }
        ]
        result = calculate_popularity(orders)
        assert result == {"PROD-1": 2, "PROD-2": 1}
    
    def test_multiple_orders_same_product(self):
        """Multiple orders for the same product sum quantities."""
        orders = [
            {
                "orderId": "ORD-001",
                "items": [{"productId": "PROD-1", "quantity": 2, "price": 10.00}],
                "total": 20.00
            },
            {
                "orderId": "ORD-002",
                "items": [{"productId": "PROD-1", "quantity": 3, "price": 10.00}],
                "total": 30.00
            }
        ]
        result = calculate_popularity(orders)
        assert result == {"PROD-1": 5}
    
    def test_multiple_orders_different_products(self):
        """Multiple orders with different products."""
        orders = [
            {
                "orderId": "ORD-001",
                "items": [
                    {"productId": "PROD-1", "quantity": 1, "price": 10.00},
                    {"productId": "PROD-2", "quantity": 2, "price": 20.00},
                ],
                "total": 50.00
            },
            {
                "orderId": "ORD-002",
                "items": [
                    {"productId": "PROD-2", "quantity": 1, "price": 20.00},
                    {"productId": "PROD-3", "quantity": 4, "price": 5.00},
                ],
                "total": 40.00
            }
        ]
        result = calculate_popularity(orders)
        assert result == {"PROD-1": 1, "PROD-2": 3, "PROD-3": 4}
    
    def test_missing_quantity_defaults_to_zero(self):
        """Missing quantity field defaults to 0."""
        orders = [
            {
                "orderId": "ORD-001",
                "items": [{"productId": "PROD-1", "price": 10.00}],
                "total": 10.00
            }
        ]
        result = calculate_popularity(orders)
        assert result == {"PROD-1": 0}
    
    def test_missing_product_id_skipped(self):
        """Items without productId are skipped."""
        orders = [
            {
                "orderId": "ORD-001",
                "items": [
                    {"productId": "PROD-1", "quantity": 2, "price": 10.00},
                    {"quantity": 1, "price": 5.00},  # No productId
                ],
                "total": 25.00
            }
        ]
        result = calculate_popularity(orders)
        assert result == {"PROD-1": 2}


class TestAttachPopularityToProducts:
    """Tests for attach_popularity_to_products function."""
    
    def test_empty_products(self):
        """Empty products list returns empty list."""
        result = attach_popularity_to_products([], {"PROD-1": 5})
        assert result == []
    
    def test_products_with_matching_popularity(self):
        """Products get correct purchase_count from popularity dict."""
        products = [
            {"id": "PROD-1", "name": "Product 1"},
            {"id": "PROD-2", "name": "Product 2"},
        ]
        popularity = {"PROD-1": 5, "PROD-2": 10}
        
        result = attach_popularity_to_products(products, popularity)
        
        assert result[0]["purchase_count"] == 5
        assert result[1]["purchase_count"] == 10
    
    def test_products_not_in_orders_get_zero(self):
        """Products not in any order get purchase_count = 0."""
        products = [
            {"id": "PROD-1", "name": "Product 1"},
            {"id": "PROD-99", "name": "Unpopular"},
        ]
        popularity = {"PROD-1": 5}
        
        result = attach_popularity_to_products(products, popularity)
        
        assert result[0]["purchase_count"] == 5
        assert result[1]["purchase_count"] == 0
    
    def test_original_products_not_modified(self):
        """Original products list is not modified."""
        products = [{"id": "PROD-1", "name": "Product 1"}]
        popularity = {"PROD-1": 5}
        
        attach_popularity_to_products(products, popularity)
        
        assert "purchase_count" not in products[0]


class TestGetProductWithPopularity:
    """Tests for get_product_with_popularity function."""
    
    def test_product_with_popularity(self):
        """Product gets correct purchase_count."""
        product = {"id": "PROD-1", "name": "Product 1"}
        popularity = {"PROD-1": 10}
        
        result = get_product_with_popularity(product, popularity)
        
        assert result["purchase_count"] == 10
        assert result["name"] == "Product 1"
    
    def test_product_not_in_popularity(self):
        """Product not in popularity dict gets 0."""
        product = {"id": "PROD-99", "name": "Unknown"}
        popularity = {"PROD-1": 10}
        
        result = get_product_with_popularity(product, popularity)
        
        assert result["purchase_count"] == 0
    
    def test_original_product_not_modified(self):
        """Original product is not modified."""
        product = {"id": "PROD-1", "name": "Product 1"}
        popularity = {"PROD-1": 10}
        
        get_product_with_popularity(product, popularity)
        
        assert "purchase_count" not in product

