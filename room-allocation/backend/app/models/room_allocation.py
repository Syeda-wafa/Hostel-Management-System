from ..database import Database
import logging

logger = logging.getLogger(__name__)

class RoomAllocationModel:
    
    # ============= GET METHODS =============
    
    @staticmethod
    def get_all_students():
        """Get all students"""
        query = """
            SELECT 
                resident_id AS id,
                name,
                email,
                room_id AS roomId,
                status,
                preferred_type AS preferredType,
                requested_on AS requestedOn
            FROM Residents
            ORDER BY name
        """
        try:
            with Database.get_cursor() as cursor:
                cursor.execute(query)
                rows = cursor.fetchall()
                columns = [column[0] for column in cursor.description]
                result = []
                for row in rows:
                    row_dict = {}
                    for i, col in enumerate(columns):
                        value = row[i]
                        if hasattr(value, 'isoformat'):
                            value = value.isoformat()
                        row_dict[col] = value
                    result.append(row_dict)
                return result
        except Exception as e:
            logger.error(f"Error in get_all_students: {str(e)}")
            raise
    
    @staticmethod
    def get_all_rooms():
        """Get all rooms"""
        query = """
            SELECT 
                room_id AS id,
                room_number AS roomNumber,
                floor_id AS floor,
                block,
                room_type AS type,
                capacity,
                current_occupancy AS occupants,
                (capacity - current_occupancy) AS available,
                maintenance
            FROM Rooms
            ORDER BY block, floor_id, room_number
        """
        try:
            with Database.get_cursor() as cursor:
                cursor.execute(query)
                rows = cursor.fetchall()
                columns = [column[0] for column in cursor.description]
                result = []
                for row in rows:
                    row_dict = {}
                    for i, col in enumerate(columns):
                        value = row[i]
                        if hasattr(value, 'isoformat'):
                            value = value.isoformat()
                        row_dict[col] = value
                    result.append(row_dict)
                return result
        except Exception as e:
            logger.error(f"Error in get_all_rooms: {str(e)}")
            raise
    
    @staticmethod
    def get_available_rooms(preferred_type=None):
        """Get available rooms"""
        query = """
            SELECT 
                room_number AS id,
                floor_id AS floor,
                block,
                room_type AS type,
                capacity,
                current_occupancy AS occupants,
                (capacity - current_occupancy) AS available,
                maintenance
            FROM Rooms
            WHERE maintenance = 0 
                AND current_occupancy < capacity
        """
        params = []
        if preferred_type:
            query += " AND room_type = ?"
            params.append(preferred_type)
        query += " ORDER BY block, floor_id, room_number"
        
        try:
            with Database.get_cursor() as cursor:
                if params:
                    cursor.execute(query, params)
                else:
                    cursor.execute(query)
                rows = cursor.fetchall()
                columns = [column[0] for column in cursor.description]
                result = []
                for row in rows:
                    row_dict = {}
                    for i, col in enumerate(columns):
                        value = row[i]
                        if hasattr(value, 'isoformat'):
                            value = value.isoformat()
                        row_dict[col] = value
                    result.append(row_dict)
                return result
        except Exception as e:
            logger.error(f"Error in get_available_rooms: {str(e)}")
            raise
    
    @staticmethod
    def get_pending_requests():
        """Get pending allocation requests"""
        try:
            with Database.get_cursor() as cursor:
                cursor.execute("""
                    SELECT 
                        rar.request_id,
                        rar.resident_id,
                        res.name,
                        res.email,
                        rar.preferred_type,
                        rar.requested_date,
                        rar.status,
                        res.requested_on
                    FROM RoomAllocationRequests rar
                    INNER JOIN Residents res ON rar.resident_id = res.resident_id
                    WHERE rar.status = 'pending'
                    ORDER BY rar.requested_date
                """)
                rows = cursor.fetchall()
                columns = [column[0] for column in cursor.description]
                result = []
                for row in rows:
                    row_dict = {}
                    for i, col in enumerate(columns):
                        value = row[i]
                        if hasattr(value, 'isoformat'):
                            value = value.isoformat()
                        row_dict[col] = value
                    result.append(row_dict)
                return result
        except Exception as e:
            logger.error(f"Error in get_pending_requests: {str(e)}")
            raise
    
    # ============= POST METHODS =============
    
    @staticmethod
    def request_allocation(resident_id, preferred_type):
        """Student requests room allocation"""
        try:
            with Database.get_cursor() as cursor:
                # Check if already has pending request
                cursor.execute("""
                    SELECT COUNT(*) as count 
                    FROM RoomAllocationRequests 
                    WHERE resident_id = ? AND status IN ('pending', 'approved')
                """, (resident_id,))
                result = cursor.fetchone()
                
                if result[0] > 0:
                    raise Exception("You already have a pending request")
                
                # Check if already allocated
                cursor.execute("""
                    SELECT COUNT(*) as count 
                    FROM RoomAllocations 
                    WHERE resident_id = ? AND status = 'active'
                """, (resident_id,))
                result = cursor.fetchone()
                
                if result[0] > 0:
                    raise Exception("You already have an active allocation")
                
                # Create request
                cursor.execute("""
                    INSERT INTO RoomAllocationRequests 
                    (resident_id, preferred_type, status, requested_date)
                    VALUES (?, ?, 'pending', CAST(GETDATE() AS DATE))
                """, (resident_id, preferred_type))
                
                # Update student status
                cursor.execute("""
                    UPDATE Residents 
                    SET status = 'pending',
                        preferred_type = ?,
                        requested_on = CAST(GETDATE() AS DATE)
                    WHERE resident_id = ?
                """, (preferred_type, resident_id))
                
                return {"message": "Room request submitted successfully"}
        except Exception as e:
            logger.error(f"Error in request_allocation: {str(e)}")
            raise
    
    @staticmethod
    def allocate_room(resident_id, room_id, allocated_by, bed_number=None):
        """Admin allocates room to student"""
        try:
            with Database.get_cursor() as cursor:
                cursor.execute("BEGIN TRANSACTION")
                
                try:
                    # Get room details
                    cursor.execute("""
                        SELECT capacity, current_occupancy, room_number
                        FROM Rooms
                        WHERE room_id = ? AND maintenance = 0 AND is_active = 1
                    """, (room_id,))
                    room = cursor.fetchone()
                    
                    if not room:
                        raise Exception("Room not available")
                    
                    if room[1] >= room[0]:
                        raise Exception("Room is full")
                    
                    # Find next available bed if not provided
                    if bed_number is None:
                        cursor.execute("""
                            SELECT TOP 1 bed_num
                            FROM (
                                SELECT 1 AS bed_num UNION SELECT 2 UNION SELECT 3 
                                UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 
                                UNION SELECT 7 UNION SELECT 8
                            ) beds
                            WHERE bed_num <= ?
                            AND NOT EXISTS (
                                SELECT 1 FROM RoomAllocations 
                                WHERE room_id = ? AND bed_number = bed_num AND status = 'active'
                            )
                            ORDER BY bed_num
                        """, (room[0], room_id))
                        bed_result = cursor.fetchone()
                        if not bed_result:
                            raise Exception("No available beds in this room")
                        bed_number = bed_result[0]
                    
                    # Check if student already has allocation
                    cursor.execute("""
                        SELECT COUNT(*) as count 
                        FROM RoomAllocations 
                        WHERE resident_id = ? AND status = 'active'
                    """, (resident_id,))
                    result = cursor.fetchone()
                    
                    if result[0] > 0:
                        raise Exception("Student already has an active allocation")
                    
                    # Create allocation
                    cursor.execute("""
                        INSERT INTO RoomAllocations 
                        (resident_id, room_id, bed_number, allocated_date, allocated_by, status)
                        VALUES (?, ?, ?, CAST(GETDATE() AS DATE), ?, 'active')
                    """, (resident_id, room_id, bed_number, allocated_by))
                    
                    allocation_id = cursor.execute("SELECT SCOPE_IDENTITY()").fetchone()[0]
                    
                    # Update room occupancy
                    cursor.execute("""
                        UPDATE Rooms SET current_occupancy = current_occupancy + 1
                        WHERE room_id = ?
                    """, (room_id,))
                    
                    # Update student
                    cursor.execute("""
                        UPDATE Residents SET room_id = ?, status = 'allocated'
                        WHERE resident_id = ?
                    """, (room_id, resident_id))
                    
                    # Update pending request
                    cursor.execute("""
                        UPDATE RoomAllocationRequests SET status = 'allocated'
                        WHERE resident_id = ? AND status IN ('pending', 'approved')
                    """, (resident_id,))
                    
                    cursor.execute("COMMIT TRANSACTION")
                    
                    return {"message": f"Room allocated successfully! Bed: {bed_number}", "bedNumber": bed_number}
                    
                except Exception as e:
                    cursor.execute("ROLLBACK TRANSACTION")
                    raise e
                    
        except Exception as e:
            logger.error(f"Error in allocate_room: {str(e)}")
            raise
    
    # ============= PUT METHODS =============
    
    @staticmethod
    def approve_request(request_id, status, admin_remarks=None):
        """Approve or reject allocation request"""
        try:
            with Database.get_cursor() as cursor:
                cursor.execute("BEGIN TRANSACTION")
                
                try:
                    # Get request details
                    cursor.execute("""
                        SELECT resident_id, preferred_type
                        FROM RoomAllocationRequests
                        WHERE request_id = ? AND status = 'pending'
                    """, (request_id,))
                    request = cursor.fetchone()
                    
                    if not request:
                        raise Exception("Request not found or already processed")
                    
                    # Update request
                    cursor.execute("""
                        UPDATE RoomAllocationRequests 
                        SET status = ?, admin_remarks = ?
                        WHERE request_id = ?
                    """, (status, admin_remarks, request_id))
                    
                    # Update student status if rejected
                    if status == 'rejected':
                        cursor.execute("""
                            UPDATE Residents 
                            SET status = 'unassigned', requested_on = NULL
                            WHERE resident_id = ?
                        """, (request[0],))
                    
                    cursor.execute("COMMIT TRANSACTION")
                    
                    return {"message": f"Request {status} successfully"}
                    
                except Exception as e:
                    cursor.execute("ROLLBACK TRANSACTION")
                    raise e
                    
        except Exception as e:
            logger.error(f"Error in approve_request: {str(e)}")
            raise
    
    # ============= DELETE METHODS =============
    
    @staticmethod
    def remove_allocation(resident_id, performed_by, remarks=None):
        """Remove room allocation"""
        try:
            with Database.get_cursor() as cursor:
                cursor.execute("BEGIN TRANSACTION")
                
                try:
                    # Get active allocation
                    cursor.execute("""
                        SELECT TOP 1 allocation_id, room_id, bed_number
                        FROM RoomAllocations
                        WHERE resident_id = ? AND status = 'active'
                    """, (resident_id,))
                    allocation = cursor.fetchone()
                    
                    if not allocation:
                        raise Exception("No active allocation found")
                    
                    # Update allocation status
                    cursor.execute("""
                        UPDATE RoomAllocations SET status = 'cancelled'
                        WHERE allocation_id = ?
                    """, (allocation[0],))
                    
                    # Update room occupancy
                    cursor.execute("""
                        UPDATE Rooms SET current_occupancy = current_occupancy - 1
                        WHERE room_id = ?
                    """, (allocation[1],))
                    
                    # Update student
                    cursor.execute("""
                        UPDATE Residents SET room_id = NULL, status = 'unassigned'
                        WHERE resident_id = ?
                    """, (resident_id,))
                    
                    cursor.execute("COMMIT TRANSACTION")
                    
                    return {"message": "Allocation removed successfully"}
                    
                except Exception as e:
                    cursor.execute("ROLLBACK TRANSACTION")
                    raise e
                    
        except Exception as e:
            logger.error(f"Error in remove_allocation: {str(e)}")
            raise