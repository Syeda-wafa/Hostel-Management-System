from flask import Flask
from flask_cors import CORS

from config import Config
from database.db import db
from models.inventory import InventoryItem
from routes.inventory_routes import inventory_bp

app = Flask(__name__)

app.config.from_object(Config)

db.init_app(app)

# Enable CORS
CORS(app, resources={
    r"/*": {"origins": "http://localhost:3000"}
})

app.register_blueprint(inventory_bp)

@app.route("/")
def home():
    total = InventoryItem.query.count()

    return {
        "message": "Inventory Backend Running",
        "total_items": total
    }

if __name__ == "__main__":
    app.run(debug=True)