from flask import Blueprint
from ..controllers.room_allocation import RoomAllocationController

room_allocation_bp = Blueprint('room_allocation', __name__, url_prefix='/api/room-allocation')

# GET routes
room_allocation_bp.route('/students', methods=['GET'])(RoomAllocationController.get_all_students)
room_allocation_bp.route('/rooms', methods=['GET'])(RoomAllocationController.get_all_rooms)
room_allocation_bp.route('/rooms/available', methods=['GET'])(RoomAllocationController.get_available_rooms)
room_allocation_bp.route('/requests/pending', methods=['GET'])(RoomAllocationController.get_pending_requests)  # NEW

# POST routes
room_allocation_bp.route('/requests', methods=['POST'])(RoomAllocationController.request_allocation)  # NEW
room_allocation_bp.route('/allocate', methods=['POST'])(RoomAllocationController.allocate_room)  # NEW

# PUT routes
room_allocation_bp.route('/requests/<request_id>', methods=['PUT'])(RoomAllocationController.approve_request)  # NEW

# DELETE routes
room_allocation_bp.route('/allocate/<resident_id>', methods=['DELETE'])(RoomAllocationController.remove_allocation)  # NEW