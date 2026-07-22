from flask import Flask, jsonify
from flask_cors import CORS
from .config import config
from .database import test_connection
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_app():
    app = Flask(__name__)
    app.config['SECRET_KEY'] = config.SECRET_KEY
    app.config['DEBUG'] = config.DEBUG
    
    # Configure CORS
    CORS(app, origins=config.CORS_ORIGINS)
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'OK',
            'message': 'Server is running',
            'timestamp': __import__('datetime').datetime.now().isoformat()
        })
    
    # Test database connection on startup
    try:
        test_connection()
    except Exception as e:
        logger.error(f"Database connection failed on startup: {str(e)}")
    
    # Register blueprints
    from .routes.room_allocation import room_allocation_bp
    app.register_blueprint(room_allocation_bp)
    
    # Error handler
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'success': False,
            'message': 'Endpoint not found'
        }), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500
    
    return app
from .database import Database
Database.start_keep_alive()