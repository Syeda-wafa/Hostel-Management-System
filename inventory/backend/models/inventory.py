from database.db import db


class InventoryItem(db.Model):
    __tablename__ = "InventoryItems"

    item_id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(50), nullable=False)
    room_id = db.Column(db.Integer, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    condition_status = db.Column(db.String(20), nullable=False)

    def to_dict(self):
        return {
            "item_id": self.item_id,
            "item_name": self.item_name,
            "room_id": self.room_id,
            "quantity": self.quantity,
            "condition_status": self.condition_status,
        }