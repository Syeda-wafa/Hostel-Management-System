from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Resident(db.Model):
    __tablename__ = 'Residents'
    
    resident_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    room_id = db.Column(db.Integer, db.ForeignKey('Rooms.room_id'), nullable=True)
    contact = db.Column(db.String(20))
    guardian_name = db.Column(db.String(100))
    guardian_contact = db.Column(db.String(20))
    gender = db.Column(db.String(10))
    emergency_contact = db.Column(db.String(20))
    email = db.Column(db.String(100))
    cnic = db.Column(db.String(20))
    username = db.Column(db.String(50))
    password = db.Column(db.String(255))
    status = db.Column(db.String(20), default='active')
    
    room = db.relationship('Room', foreign_keys=[room_id])
    
    def to_dict(self):
        return {
            'resident_id': self.resident_id,
            'name': self.name,
            'room_id': self.room_id,
            'room': self.room.room_number if self.room else None,
            'contact': self.contact,
            'guardian_name': self.guardian_name,
            'guardian_contact': self.guardian_contact,
            'gender': self.gender,
            'emergency_contact': self.emergency_contact,
            'email': self.email,
            'cnic': self.cnic,
            'username': self.username,
            'status': self.status
        }


class Room(db.Model):
    __tablename__ = 'Rooms'
    
    room_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    room_number = db.Column(db.String(10), nullable=False)
    floor_id = db.Column(db.Integer, db.ForeignKey('Floors.floor_id'))
    capacity = db.Column(db.Integer, nullable=False)
    current_occupancy = db.Column(db.Integer, default=0)
    
    def to_dict(self):
        return {
            'room_id': self.room_id,
            'room_number': self.room_number,
            'floor_id': self.floor_id,
            'capacity': self.capacity,
            'current_occupancy': self.current_occupancy,
            'available_beds': self.capacity - self.current_occupancy
        }


class RoomAllocation(db.Model):
    __tablename__ = 'RoomAllocations'
    
    allocation_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    resident_id = db.Column(db.Integer, db.ForeignKey('Residents.resident_id'), nullable=False)
    room_id = db.Column(db.Integer, db.ForeignKey('Rooms.room_id'), nullable=False)
    allocated_date = db.Column(db.Date, nullable=False)
    
    def to_dict(self):
        return {
            'allocation_id': self.allocation_id,
            'resident_id': self.resident_id,
            'room_id': self.room_id,
            'allocated_date': self.allocated_date.isoformat() if self.allocated_date else None
        }