from flask import request, jsonify
from models import db, Resident, Room, RoomAllocation
from datetime import datetime
import time
import random
import traceback

def register_routes(app):
    
    # ============ GET ALL RESIDENTS ============
    @app.route('/api/residents', methods=['GET'])
    def get_residents():
        try:
            residents = Resident.query.all()
            return jsonify({
                'success': True,
                'data': [r.to_dict() for r in residents],
                'total': len(residents)
            }), 200
        except Exception as e:
            traceback.print_exc()
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    # ============ GET SINGLE RESIDENT ============
    @app.route('/api/residents/<int:resident_id>', methods=['GET'])
    def get_resident(resident_id):
        try:
            resident = Resident.query.get(resident_id)
            if not resident:
                return jsonify({
                    'success': False,
                    'error': 'Resident not found'
                }), 404
            return jsonify({
                'success': True,
                'data': resident.to_dict()
            }), 200
        except Exception as e:
            traceback.print_exc()
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    # ============ CREATE NEW RESIDENT ============
    @app.route('/api/residents', methods=['POST'])
    def create_resident():
        try:
            data = request.json
            print(f"📝 Creating resident: {data}")
            
            # Validate required fields
            required = ['name', 'contact']
            for field in required:
                if not data.get(field):
                    return jsonify({
                        'success': False,
                        'error': f'{field} is required'
                    }), 400
            
            # Convert room number to room_id
            room_id = None
            room_number = None
            if data.get('room'):
                room_number = data['room'].strip()
                room = Room.query.filter_by(room_number=room_number).first()
                if room:
                    room_id = room.room_id
                else:
                    new_room = Room(
                        room_number=room_number,
                        floor_id=1,
                        capacity=2,
                        current_occupancy=0
                    )
                    db.session.add(new_room)
                    db.session.commit()
                    room_id = new_room.room_id
            
            # ========== FIX: If username is empty, generate a unique one ==========
            username_value = data.get('username')
            if username_value is None or username_value.strip() == '':
                # Generate unique username: name_timestamp
                base_username = data['name'].lower().replace(' ', '_')[:20]
                username_value = f"{base_username}_{int(time.time())}"
                print(f"🆕 Auto-generated username: {username_value}")
            else:
                username_value = username_value.strip()
            
            # Handle CNIC - if empty, set to None
            cnic_value = data.get('cnic')
            if cnic_value is None or cnic_value.strip() == '':
                cnic_value = None
            
            # Handle allocation date
            allocation_date = datetime.now().date()
            if data.get('allocation_date'):
                try:
                    allocation_date = datetime.strptime(data['allocation_date'], '%Y-%m-%d').date()
                except ValueError:
                    pass
            
            # Create new resident
            resident = Resident(
                name=data['name'],
                room_id=room_id,
                contact=data['contact'],
                guardian_name=data.get('guardian_name') if data.get('guardian_name') and data.get('guardian_name').strip() else None,
                guardian_contact=data.get('guardian_contact') if data.get('guardian_contact') and data.get('guardian_contact').strip() else None,
                gender=data.get('gender'),
                emergency_contact=data.get('emergency_contact') if data.get('emergency_contact') and data.get('emergency_contact').strip() else None,
                email=data.get('email') if data.get('email') and data.get('email').strip() else None,
                cnic=cnic_value,
                username=username_value,
                password=None,
                status=data.get('status', 'active')
            )
            
            db.session.add(resident)
            db.session.commit()
            
            # Create room allocation if room is assigned
            if room_id:
                allocation = RoomAllocation(
                    resident_id=resident.resident_id,
                    room_id=room_id,
                    allocated_date=allocation_date
                )
                db.session.add(allocation)
                db.session.commit()
                print(f"✅ Room allocation created for room {room_number} on {allocation_date}")
            
            return jsonify({
                'success': True,
                'message': 'Resident created successfully',
                'data': resident.to_dict()
            }), 201
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ Error: {e}")
            traceback.print_exc()
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    # ============ UPDATE RESIDENT ============
    @app.route('/api/residents/<int:resident_id>', methods=['PUT'])
    def update_resident(resident_id):
        try:
            resident = Resident.query.get(resident_id)
            if not resident:
                return jsonify({
                    'success': False,
                    'error': 'Resident not found'
                }), 404
            
            data = request.json
            print(f"📝 Updating resident {resident_id}: {data}")
            
            # Update fields if provided
            if 'name' in data:
                resident.name = data['name']
            if 'room' in data:
                room_number = data['room'].strip()
                room = Room.query.filter_by(room_number=room_number).first()
                if room:
                    resident.room_id = room.room_id
                    allocation = RoomAllocation.query.filter_by(resident_id=resident_id).first()
                    if allocation:
                        allocation.room_id = room.room_id
                        if data.get('allocation_date'):
                            try:
                                allocation.allocated_date = datetime.strptime(data['allocation_date'], '%Y-%m-%d').date()
                            except ValueError:
                                pass
                        db.session.commit()
                else:
                    new_room = Room(
                        room_number=room_number,
                        floor_id=1,
                        capacity=2,
                        current_occupancy=0
                    )
                    db.session.add(new_room)
                    db.session.commit()
                    resident.room_id = new_room.room_id
                    allocation = RoomAllocation.query.filter_by(resident_id=resident_id).first()
                    if allocation:
                        allocation.room_id = new_room.room_id
                        db.session.commit()
            if 'contact' in data:
                resident.contact = data['contact']
            if 'guardian_name' in data:
                resident.guardian_name = data['guardian_name'] if data['guardian_name'] and data['guardian_name'].strip() else None
            if 'guardian_contact' in data:
                resident.guardian_contact = data['guardian_contact'] if data['guardian_contact'] and data['guardian_contact'].strip() else None
            if 'gender' in data:
                resident.gender = data['gender']
            if 'emergency_contact' in data:
                resident.emergency_contact = data['emergency_contact'] if data['emergency_contact'] and data['emergency_contact'].strip() else None
            if 'email' in data:
                resident.email = data['email'] if data['email'] and data['email'].strip() else None
            if 'cnic' in data:
                if data['cnic'] and data['cnic'].strip():
                    resident.cnic = data['cnic']
                else:
                    resident.cnic = None
            if 'username' in data:
                if data['username'] and data['username'].strip():
                    resident.username = data['username']
                else:
                    # Generate unique username if empty
                    base_username = resident.name.lower().replace(' ', '_')[:20]
                    resident.username = f"{base_username}_{int(time.time())}"
            if 'status' in data:
                resident.status = data['status']
            
            db.session.commit()
            
            return jsonify({
                'success': True,
                'message': 'Resident updated successfully',
                'data': resident.to_dict()
            }), 200
            
        except Exception as e:
            db.session.rollback()
            traceback.print_exc()
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    # ============ DELETE RESIDENT (Soft Delete) ============
    @app.route('/api/residents/<int:resident_id>', methods=['DELETE'])
    def delete_resident(resident_id):
        try:
            resident = Resident.query.get(resident_id)
            if not resident:
                return jsonify({
                    'success': False,
                    'error': 'Resident not found'
                }), 404
            
            resident.status = 'vacated'
            db.session.commit()
            
            return jsonify({
                'success': True,
                'message': 'Resident marked as vacated successfully'
            }), 200
            
        except Exception as e:
            db.session.rollback()
            traceback.print_exc()
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    # ============ SEARCH RESIDENTS ============
    @app.route('/api/residents/search', methods=['GET'])
    def search_residents():
        try:
            query = request.args.get('q', '')
            residents = Resident.query.filter(
                Resident.name.contains(query) |
                Resident.email.contains(query) |
                Resident.contact.contains(query)
            ).all()
            
            return jsonify({
                'success': True,
                'data': [r.to_dict() for r in residents],
                'total': len(residents)
            }), 200
            
        except Exception as e:
            traceback.print_exc()
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500