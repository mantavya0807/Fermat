"""
Popularity Calculation Module
Computes purchase_count per product from order history.
"""

from typing import Any


def calculate_popularity(orders: list[dict]) -> dict[str, int]:
    """
    Calculate purchase count for each product based on order history.
    
    Sums the quantity of each product across all orders to determine popularity.
    
    Args:
        orders: List of order dictionaries containing items with productId and quantity
        
    Returns:
        Dictionary mapping productId to total purchase count
    """
    popularity: dict[str, int] = {}
    
    for order in orders:
        items = order.get("items", [])
        for item in items:
            product_id = item.get("productId")
            quantity = item.get("quantity", 0)
            
            if product_id:
                popularity[product_id] = popularity.get(product_id, 0) + quantity
    
    return popularity


def attach_popularity_to_products(
    products: list[dict], 
    popularity: dict[str, int]
) -> list[dict]:
    """
    Attach purchase_count to each product based on popularity data.
    
    Products not found in any order get purchase_count = 0.
    
    Args:
        products: List of product dictionaries
        popularity: Dictionary mapping productId to purchase count
        
    Returns:
        List of products with purchase_count field added
    """
    enriched_products = []
    
    for product in products:
        product_copy = product.copy()
        product_id = product.get("id")
        product_copy["purchase_count"] = popularity.get(product_id, 0)
        enriched_products.append(product_copy)
    
    return enriched_products


def get_product_with_popularity(
    product: dict, 
    popularity: dict[str, int]
) -> dict:
    """
    Get a single product with purchase_count attached.
    
    Args:
        product: Product dictionary
        popularity: Dictionary mapping productId to purchase count
        
    Returns:
        Product with purchase_count field added
    """
    product_copy = product.copy()
    product_id = product.get("id")
    product_copy["purchase_count"] = popularity.get(product_id, 0)
    return product_copy

