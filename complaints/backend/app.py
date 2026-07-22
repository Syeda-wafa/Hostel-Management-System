import os
from functools import wraps

import pyodbc
from dotenv import load_dotenv
from flask import Flask, g, jsonify, request
from flask_cors import CORS
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer


load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": os.getenv("FRONTEND_URL", "http://localhost:5173")}})

token_serializer = URLSafeTimedSerializer(
    os.getenv("SECRET_KEY", "change-this-development-secret"),
    salt="safex-auth",
)

CATEGORIES = {"Maintenance", "Cleanliness", "Mess", "Noise", "Wifi", "Security", "Other"}
PRIORITIES = {"Low", "Medium", "High"}
STATUSES = {"open", "in-progress", "resolved"}


def get_connection():
    connection_string = os.getenv("DB_CONNECTION_STRING")
    if not connection_string:
        connection_string = (
            "DRIVER={ODBC Driver 18 for SQL Server};"
            f"SERVER={os.getenv('DB_SERVER', 'localhost')};"
            f"DATABASE={os.getenv('DB_NAME', 'SafeXhostel')};"
            "Trusted_Connection=yes;Encrypt=no;TrustServerCertificate=yes;"
        )
    return pyodbc.connect(connection_string)


def create_token(user_id, role):
    return token_serializer.dumps({"user_id": user_id, "role": role})


def resident_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify(message="Please sign in as a resident"), 401

        try:
            payload = token_serializer.loads(header[7:], max_age=60 * 60 * 12)
        except SignatureExpired:
            return jsonify(message="Your session has expired. Please sign in again"), 401
        except BadSignature:
            return jsonify(message="Invalid login session"), 401

        if payload.get("role") != "resident":
            return jsonify(message="Resident access is required"), 403

        g.resident_id = payload["user_id"]
        return view(*args, **kwargs)

    return wrapped


def staff_required(view):
    """For the admin/warden side: viewing all complaints, assigning staff,
    updating status, and adding resolution remarks."""

    @wraps(view)
    def wrapped(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify(message="Please sign in as staff"), 401

        try:
            payload = token_serializer.loads(header[7:], max_age=60 * 60 * 12)
        except SignatureExpired:
            return jsonify(message="Your session has expired. Please sign in again"), 401
        except BadSignature:
            return jsonify(message="Invalid login session"), 401

        if payload.get("role") not in ("admin", "warden"):
            return jsonify(message="Admin or warden access is required"), 403

        g.staff_user_id = payload["user_id"]
        return view(*args, **kwargs)

    return wrapped


@app.get("/api/health")
def health():
    return jsonify(status="ok")


@app.post("/api/auth/resident-login")
def resident_login():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    if not username or not password:
        return jsonify(message="Username and password are required"), 400

    with get_connection() as connection:
        row = connection.cursor().execute(
            """
            SELECT r.resident_id, r.name, rm.room_number, f.floor_number
            FROM Residents r
            LEFT JOIN Rooms rm ON rm.room_id = r.room_id
            LEFT JOIN Floors f ON f.floor_id = rm.floor_id
            WHERE r.username = ? AND r.password = ? AND r.status = 'active'
            """,
            username,
            password,
        ).fetchone()

    if not row:
        return jsonify(message="Invalid resident credentials"), 401

    resident = {
        "id": row.resident_id,
        "name": row.name,
        "room_number": row.room_number,
        "floor_number": row.floor_number,
    }
    return jsonify(token=create_token(row.resident_id, "resident"), resident=resident)


@app.post("/api/auth/staff-login")
def staff_login():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    if not username or not password:
        return jsonify(message="Username and password are required"), 400

    with get_connection() as connection:
        row = connection.cursor().execute(
            "SELECT user_id, username, role FROM Users WHERE username = ? AND password = ?",
            username,
            password,
        ).fetchone()

    if not row:
        return jsonify(message="Invalid staff credentials"), 401
    return jsonify(
        token=create_token(row.user_id, row.role),
        user={"id": row.user_id, "username": row.username, "role": row.role},
    )


# ============================================
# RESIDENT SIDE — submit + view own complaints
# ============================================

@app.get("/api/complaints/me")
@resident_required
def resident_complaints():
    with get_connection() as connection:
        rows = connection.cursor().execute(
            """
            SELECT complaint_id, title, category, priority, description,
                   status, submitted_at, resolved_at, remarks
            FROM Complaints
            WHERE resident_id = ?
            ORDER BY submitted_at DESC
            """,
            g.resident_id,
        ).fetchall()

    complaints = [
        {
            "id": row.complaint_id,
            "title": row.title,
            "category": row.category,
            "priority": row.priority,
            "description": row.description,
            "status": row.status,
            "submitted_at": row.submitted_at.isoformat() if row.submitted_at else None,
            "resolved_at": row.resolved_at.isoformat() if row.resolved_at else None,
            "remarks": row.remarks,
        }
        for row in rows
    ]
    return jsonify(complaints=complaints)


@app.post("/api/complaints")
@resident_required
def submit_complaint():
    data = request.get_json(silent=True) or {}
    category = str(data.get("category", "")).strip()
    priority = str(data.get("priority", "")).strip()
    description = str(data.get("description", "")).strip()
    room_number = str(data.get("room_number", "")).strip()
    try:
        floor_number = int(data.get("floor_number"))
    except (TypeError, ValueError):
        return jsonify(message="Floor number must be a number"), 400

    if category not in CATEGORIES:
        return jsonify(message="Please select a valid category"), 400
    if priority not in PRIORITIES:
        return jsonify(message="Please select a valid priority"), 400
    if len(description) < 10 or len(description) > 4000:
        return jsonify(message="Description must be between 10 and 4000 characters"), 400
    if not room_number:
        return jsonify(message="Room number is required"), 400

    # Title isn't collected from the resident — it's derived from the
    # category so the Complaints.title column (required by the schema)
    # is still filled in without adding an extra field to the form.
    title = f"{category} issue"

    with get_connection() as connection:
        cursor = connection.cursor()
        resident = cursor.execute(
            """
            SELECT rm.room_number, f.floor_number
            FROM Residents r
            JOIN Rooms rm ON rm.room_id = r.room_id
            JOIN Floors f ON f.floor_id = rm.floor_id
            WHERE r.resident_id = ? AND r.status = 'active'
            """,
            g.resident_id,
        ).fetchone()

        if not resident:
            return jsonify(message="No active room allocation was found"), 400
        if str(resident.room_number) != room_number or resident.floor_number != floor_number:
            return jsonify(message="Room or floor does not match your hostel allocation"), 400

        row = cursor.execute(
            """
            INSERT INTO Complaints (resident_id, title, category, priority, description)
            OUTPUT INSERTED.complaint_id, INSERTED.status, INSERTED.submitted_at
            VALUES (?, ?, ?, ?, ?)
            """,
            g.resident_id,
            title,
            category,
            priority,
            description,
        ).fetchone()
        connection.commit()

    return jsonify(
        message="Complaint submitted successfully",
        complaint={
            "id": row.complaint_id,
            "title": title,
            "category": category,
            "priority": priority,
            "description": description,
            "status": row.status,
            "submitted_at": row.submitted_at.isoformat(),
            "remarks": None,
        },
    ), 201


# ============================================
# STAFF SIDE — view all, assign, update status, resolve
# (this is the "manage and resolve" half of your module —
# build the staff-facing page against these when you get to it)
# ============================================

@app.get("/api/complaints")
@staff_required
def list_all_complaints():
    status_filter = request.args.get("status")
    query = """
        SELECT c.complaint_id, c.title, c.category, c.priority, c.description,
               c.status, c.submitted_at, c.resolved_at, c.remarks,
               c.assigned_staff_id, r.name AS resident_name,
               rm.room_number, f.floor_number
        FROM Complaints c
        JOIN Residents r ON r.resident_id = c.resident_id
        LEFT JOIN Rooms rm ON rm.room_id = r.room_id
        LEFT JOIN Floors f ON f.floor_id = rm.floor_id
    """
    params = []
    if status_filter in STATUSES:
        query += " WHERE c.status = ?"
        params.append(status_filter)
    query += " ORDER BY c.submitted_at DESC"

    with get_connection() as connection:
        rows = connection.cursor().execute(query, *params).fetchall()

    complaints = [
        {
            "id": row.complaint_id,
            "title": row.title,
            "category": row.category,
            "priority": row.priority,
            "description": row.description,
            "status": row.status,
            "submitted_at": row.submitted_at.isoformat() if row.submitted_at else None,
            "resolved_at": row.resolved_at.isoformat() if row.resolved_at else None,
            "remarks": row.remarks,
            "assigned_staff_id": row.assigned_staff_id,
            "resident_name": row.resident_name,
            "room_number": row.room_number,
            "floor_number": row.floor_number,
        }
        for row in rows
    ]
    return jsonify(complaints=complaints)


@app.patch("/api/complaints/<int:complaint_id>")
@staff_required
def update_complaint(complaint_id):
    data = request.get_json(silent=True) or {}
    status = data.get("status")
    assigned_staff_id = data.get("assigned_staff_id")
    remarks = data.get("remarks")

    if status is not None and status not in STATUSES:
        return jsonify(message="Invalid status value"), 400

    updates, params = [], []
    if status is not None:
        updates.append("status = ?")
        params.append(status)
        if status == "resolved":
            updates.append("resolved_at = GETDATE()")
    if assigned_staff_id is not None:
        updates.append("assigned_staff_id = ?")
        params.append(assigned_staff_id)
    if remarks is not None:
        updates.append("remarks = ?")
        params.append(str(remarks))

    if not updates:
        return jsonify(message="Nothing to update"), 400

    params.append(complaint_id)
    with get_connection() as connection:
        cursor = connection.cursor()
        cursor.execute(f"UPDATE Complaints SET {', '.join(updates)} WHERE complaint_id = ?", *params)
        if cursor.rowcount == 0:
            return jsonify(message="Complaint not found"), 404
        connection.commit()

    return jsonify(message="Complaint updated")


@app.errorhandler(pyodbc.Error)
def database_error(error):
    app.logger.exception("Database error: %s", error)
    return jsonify(message="Database connection failed. Check the Flask database settings"), 500


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG", "1") == "1")