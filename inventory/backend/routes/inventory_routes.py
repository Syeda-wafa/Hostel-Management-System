from flask import Blueprint, request, jsonify
from database.db import db
from models.inventory import InventoryItem

inventory_bp = Blueprint("inventory", __name__)


# ==========================
# GET ALL INVENTORY ITEMS
# ==========================
@inventory_bp.route("/inventory", methods=["GET"])
def get_inventory():

    items = InventoryItem.query.all()

    return jsonify([item.to_dict() for item in items])


# ==========================
# GET SINGLE INVENTORY ITEM
# ==========================
@inventory_bp.route("/inventory/<int:id>", methods=["GET"])
def get_item(id):

    item = InventoryItem.query.get(id)

    if not item:
        return jsonify({"message": "Item not found"}), 404

    return jsonify(item.to_dict())


# ==========================
# ADD INVENTORY ITEM
# ==========================
@inventory_bp.route("/inventory", methods=["POST"])
def add_inventory():

    data = request.get_json()

    new_item = InventoryItem(
        item_name=data["item_name"],
        room_id=data["room_id"],
        quantity=data["quantity"],
        condition_status=data["condition_status"]
    )

    db.session.add(new_item)
    db.session.commit()

    return jsonify({
        "message": "Inventory item added successfully",
        "item": new_item.to_dict()
    }), 201


# ==========================
# UPDATE INVENTORY ITEM
# ==========================
@inventory_bp.route("/inventory/<int:id>", methods=["PUT"])
def update_inventory(id):

    item = InventoryItem.query.get(id)

    if not item:
        return jsonify({"message": "Item not found"}), 404

    data = request.get_json()

    item.item_name = data["item_name"]
    item.room_id = data["room_id"]
    item.quantity = data["quantity"]
    item.condition_status = data["condition_status"]

    db.session.commit()

    return jsonify({
        "message": "Inventory updated successfully",
        "item": item.to_dict()
    })


# ==========================
# DELETE INVENTORY ITEM
# ==========================
@inventory_bp.route("/inventory/<int:id>", methods=["DELETE"])
def delete_inventory(id):

    item = InventoryItem.query.get(id)

    if not item:
        return jsonify({"message": "Item not found"}), 404

    db.session.delete(item)
    db.session.commit()

    return jsonify({
        "message": "Inventory deleted successfully"
    })