"""
Flask Application
Main entry point for the backend API.
"""

import os
import logging
from flask import Flask, jsonify, request
from flask_cors import CORS

from .data_loader import load_products, load_orders, find_data_files, DataValidationError
from .popularity import calculate_popularity, attach_popularity_to_products, get_product_with_popularity
from .search import search_products, get_metadata, InvalidParamsError, DEFAULT_LIMIT

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global data storage
_products: list[dict] = []
_popularity: dict[str, int] = {}
_products_by_id: dict[str, dict] = {}


def create_app(data_path: str = None) -> Flask:
    """
    Flask application factory.
    
    Args:
        data_path: Path to directory containing data files.
                   If None, uses environment variable or default path.
    """
    app = Flask(__name__)
    
    # Enable CORS for local development
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Determine data path
    if data_path is None:
        data_path = os.environ.get(
            "DATA_PATH", 
            os.path.join(os.path.dirname(__file__), "..", "..")
        )
    
    # Load data at startup
    try:
        load_data(data_path)
        logger.info(f"Loaded {len(_products)} products with popularity data")
    except Exception as e:
        logger.error(f"Failed to load data: {e}")
        raise
    
    # Register routes
    register_routes(app)
    
    # Register error handlers
    register_error_handlers(app)
    
    # Add request logging
    @app.before_request
    def log_request():
        logger.info(f"{request.method} {request.path} {dict(request.args)}")
    
    return app


def load_data(data_path: str) -> None:
    """Load products and orders, calculate popularity."""
    global _products, _popularity, _products_by_id
    
    # Find data files
    products_file, orders_file = find_data_files(data_path)
    logger.info(f"Found products file: {products_file}")
    logger.info(f"Found orders file: {orders_file}")
    
    # Load data
    raw_products = load_products(products_file)
    orders = load_orders(orders_file)
    
    # Calculate popularity
    _popularity = calculate_popularity(orders)
    
    # Attach popularity to products
    _products = attach_popularity_to_products(raw_products, _popularity)
    
    # Build lookup index
    _products_by_id = {p["id"]: p for p in _products}


def register_routes(app: Flask) -> None:
    """Register API routes."""
    
    @app.route("/api/products", methods=["GET"])
    def get_products():
        """
        Get products with search, filtering, sorting, and pagination.
        
        Query params:
            q: Search query (name/description)
            category: Filter by category
            brand: Filter by brand
            minPrice: Minimum price
            maxPrice: Maximum price
            sort: Sort option (priceAsc, priceDesc, ratingDesc, popularDesc)
            limit: Results per page (default 20, max 100)
            offset: Starting position
        """
        try:
            # Parse query parameters
            q = request.args.get("q")
            category = request.args.get("category")
            brand = request.args.get("brand")
            
            min_price = None
            if request.args.get("minPrice"):
                try:
                    min_price = float(request.args.get("minPrice"))
                except ValueError:
                    return jsonify({"error": "minPrice must be a number"}), 400
            
            max_price = None
            if request.args.get("maxPrice"):
                try:
                    max_price = float(request.args.get("maxPrice"))
                except ValueError:
                    return jsonify({"error": "maxPrice must be a number"}), 400
            
            sort = request.args.get("sort")
            
            limit = DEFAULT_LIMIT
            if request.args.get("limit"):
                try:
                    limit = int(request.args.get("limit"))
                except ValueError:
                    return jsonify({"error": "limit must be an integer"}), 400
            
            offset = 0
            if request.args.get("offset"):
                try:
                    offset = int(request.args.get("offset"))
                except ValueError:
                    return jsonify({"error": "offset must be an integer"}), 400
            
            # Search and filter
            items, total = search_products(
                _products,
                q=q,
                category=category,
                brand=brand,
                min_price=min_price,
                max_price=max_price,
                sort=sort,
                limit=limit,
                offset=offset
            )
            
            return jsonify({
                "items": items,
                "total": total,
                "limit": limit,
                "offset": offset
            })
            
        except InvalidParamsError as e:
            return jsonify({"error": str(e)}), 400
    
    @app.route("/api/products/<product_id>", methods=["GET"])
    def get_product(product_id: str):
        """Get a single product by ID with purchase_count."""
        product = _products_by_id.get(product_id)
        
        if not product:
            return jsonify({"error": f"Product not found: {product_id}"}), 404
        
        return jsonify(product)
    
    @app.route("/api/meta", methods=["GET"])
    def get_meta():
        """
        Get metadata for filters.
        
        Returns categories, brands, price range, and total products.
        """
        metadata = get_metadata(_products)
        return jsonify(metadata)
    
    @app.route("/health", methods=["GET"])
    def health():
        """Health check endpoint."""
        return jsonify({
            "status": "healthy",
            "products_loaded": len(_products)
        })


def register_error_handlers(app: Flask) -> None:
    """Register error handlers."""
    
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"error": str(e.description)}), 400
    
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Resource not found"}), 404
    
    @app.errorhandler(500)
    def internal_error(e):
        logger.error(f"Internal error: {e}")
        return jsonify({"error": "Internal server error"}), 500


# For direct execution
if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)

