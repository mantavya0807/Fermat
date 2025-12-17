"""
Data Loader Module
Loads and validates products and orders JSON data from files.
"""

import json
import os
from typing import Any

# Required fields for validation
PRODUCT_REQUIRED_FIELDS = {"id", "name", "description", "price", "category", "brand"}
ORDER_REQUIRED_FIELDS = {"orderId", "items", "total"}
ORDER_ITEM_REQUIRED_FIELDS = {"productId", "quantity", "price"}


class DataValidationError(Exception):
    """Raised when data validation fails."""
    pass


def validate_product(product: dict, index: int) -> None:
    """Validate a single product has required fields."""
    missing = PRODUCT_REQUIRED_FIELDS - set(product.keys())
    if missing:
        raise DataValidationError(
            f"Product at index {index} is missing required fields: {', '.join(missing)}"
        )
    
    # Validate types
    if not isinstance(product.get("price"), (int, float)):
        raise DataValidationError(
            f"Product at index {index} has invalid price: must be a number"
        )


def validate_order(order: dict, index: int) -> None:
    """Validate a single order has required fields."""
    missing = ORDER_REQUIRED_FIELDS - set(order.keys())
    if missing:
        raise DataValidationError(
            f"Order at index {index} is missing required fields: {', '.join(missing)}"
        )
    
    # Validate items array
    if not isinstance(order.get("items"), list):
        raise DataValidationError(
            f"Order at index {index} has invalid items: must be an array"
        )
    
    for item_idx, item in enumerate(order["items"]):
        missing_item = ORDER_ITEM_REQUIRED_FIELDS - set(item.keys())
        if missing_item:
            raise DataValidationError(
                f"Order at index {index}, item {item_idx} is missing: {', '.join(missing_item)}"
            )


def load_json_file(filepath: str) -> Any:
    """Load and parse a JSON file."""
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Data file not found: {filepath}")
    
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as e:
        raise DataValidationError(f"Invalid JSON in {filepath}: {str(e)}")


def load_products(filepath: str) -> list[dict]:
    """Load and validate products from JSON file."""
    data = load_json_file(filepath)
    
    if not isinstance(data, list):
        raise DataValidationError("Products file must contain a JSON array")
    
    for idx, product in enumerate(data):
        validate_product(product, idx)
    
    return data


def load_orders(filepath: str) -> list[dict]:
    """Load and validate orders from JSON file."""
    data = load_json_file(filepath)
    
    if not isinstance(data, list):
        raise DataValidationError("Orders file must contain a JSON array")
    
    for idx, order in enumerate(data):
        validate_order(order, idx)
    
    return data


def find_data_files(base_path: str) -> tuple[str, str]:
    """
    Scan directory to find products and orders JSON files.
    Detects products file by checking for product schema keys.
    Detects orders file by checking for order schema keys.
    """
    products_file = None
    orders_file = None
    
    # Search in the base path and subdirectories
    for root, dirs, files in os.walk(base_path):
        for filename in files:
            if not filename.endswith(".json"):
                continue
            
            filepath = os.path.join(root, filename)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    data = json.load(f)
                
                if not isinstance(data, list) or len(data) == 0:
                    continue
                
                first_item = data[0]
                
                # Check for product schema
                if all(key in first_item for key in ["id", "name", "description", "price", "category", "brand"]):
                    if products_file is None or len(data) > 100:  # Prefer larger dataset
                        products_file = filepath
                
                # Check for order schema
                if all(key in first_item for key in ["orderId", "items", "total"]):
                    if orders_file is None or len(data) > 100:  # Prefer larger dataset
                        orders_file = filepath
                        
            except (json.JSONDecodeError, IOError):
                continue
    
    if not products_file:
        raise FileNotFoundError("Could not find products JSON file with required schema")
    if not orders_file:
        raise FileNotFoundError("Could not find orders JSON file with required schema")
    
    return products_file, orders_file

