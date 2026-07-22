from flask import request, jsonify
from ..models.room_allocation import RoomAllocationModel
import logging

logger = logging.getLogger(__name__)

class RoomAllocationController:
    
    # ============= GET METHODS =============
    
    @staticmethod
    def get_all_students():
        """Get all students"""
        try:
            students = RoomAllocationModel.get_all_students()
            return jsonify({
                'success': True,
                'data': students,
                'count': len(students)
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in get_all_students: {error_msg}")
            if "connection" in error_msg.lower():
                return jsonify({
                    'success': False,
                    'message': 'Database connection error. Please try again.',
                    'error': error_msg
                }), 503
            return jsonify({
                'success': False,
                'message': 'Failed to fetch students',
                'error': error_msg
            }), 500
    
    @staticmethod
    def get_all_rooms():
        """Get all rooms"""
        try:
            rooms = RoomAllocationModel.get_all_rooms()
            return jsonify({
                'success': True,
                'data': rooms,
                'count': len(rooms)
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in get_all_rooms: {error_msg}")
            return jsonify({
                'success': False,
                'message': 'Failed to fetch rooms',
                'error': error_msg
            }), 500
    
    @staticmethod
    def get_available_rooms():
        """Get available rooms"""
        try:
            preferred_type = request.args.get('preferredType')
            rooms = RoomAllocationModel.get_available_rooms(preferred_type)
            return jsonify({
                'success': True,
                'data': rooms,
                'count': len(rooms)
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in get_available_rooms: {error_msg}")
            return jsonify({
                'success': False,
                'message': 'Failed to fetch available rooms',
                'error': error_msg
            }), 500
    
    @staticmethod
    def get_pending_requests():
        """Get pending allocation requests"""
        try:
            requests = RoomAllocationModel.get_pending_requests()
            return jsonify({
                'success': True,
                'data': requests,
                'count': len(requests)
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in get_pending_requests: {error_msg}")
            return jsonify({
                'success': False,
                'message': 'Failed to fetch pending requests',
                'error': error_msg
            }), 500
    
    # ============= POST METHODS =============
    
    @staticmethod
    def request_allocation():
        """Student requests room allocation"""
        try:
            data = request.get_json()
            resident_id = data.get('residentId')
            preferred_type = data.get('preferredType')
            
            if not resident_id or not preferred_type:
                return jsonify({
                    'success': False,
                    'message': 'residentId and preferredType are required'
                }), 400
            
            result = RoomAllocationModel.request_allocation(resident_id, preferred_type)
            return jsonify({
                'success': True,
                'message': result.get('message', 'Request submitted successfully')
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in request_allocation: {error_msg}")
            return jsonify({
                'success': False,
                'message': error_msg
            }), 500
    
    @staticmethod
    def allocate_room():
        """Admin allocates room to student"""
        try:
            data = request.get_json()
            resident_id = data.get('residentId')
            room_id = data.get('roomId')
            allocated_by = data.get('allocatedBy')
            bed_number = data.get('bedNumber')
            
            if not resident_id or not room_id or not allocated_by:
                return jsonify({
                    'success': False,
                    'message': 'residentId, roomId, and allocatedBy are required'
                }), 400
            
            result = RoomAllocationModel.allocate_room(resident_id, room_id, allocated_by, bed_number)
            return jsonify({
                'success': True,
                'message': result.get('message', 'Room allocated successfully'),
                'data': {'bedNumber': result.get('bedNumber')}
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in allocate_room: {error_msg}")
            return jsonify({
                'success': False,
                'message': error_msg
            }), 500
    
    # ============= PUT METHODS =============
    
    @staticmethod
    def approve_request(request_id):
        """Approve or reject allocation request"""
        try:
            data = request.get_json()
            status = data.get('status')
            admin_remarks = data.get('admin_remarks')
            
            if not status or status not in ['approved', 'rejected']:
                return jsonify({
                    'success': False,
                    'message': 'status must be "approved" or "rejected"'
                }), 400
            
            result = RoomAllocationModel.approve_request(request_id, status, admin_remarks)
            return jsonify({
                'success': True,
                'message': result.get('message', f'Request {status} successfully')
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in approve_request: {error_msg}")
            return jsonify({
                'success': False,
                'message': error_msg
            }), 500
    
    # ============= DELETE METHODS =============
    
    @staticmethod
    def remove_allocation(resident_id):
        """Remove room allocation"""
        try:
            data = request.get_json() or {}
            performed_by = data.get('performedBy')
            remarks = data.get('remarks')
            
            if not performed_by:
                return jsonify({
                    'success': False,
                    'message': 'performedBy is required'
                }), 400
            
            result = RoomAllocationModel.remove_allocation(resident_id, performed_by, remarks)
            return jsonify({
                'success': True,
                'message': result.get('message', 'Allocation removed successfully')
            })
        except Exception as e:
            error_msg = str(e)
            logger.error(f"Error in remove_allocation: {error_msg}")
            return jsonify({
                'success': False,
                'message': error_msg
            }), 500