from flask import Flask, jsonify
from flask_cors import CORS
from db import get_connection, rows_to_dicts

app = Flask(__name__)
CORS(app)  # allows the React frontend (different port) to call this API


# -----------------------------------------------------------
# 1. Summary cards: Total rooms, Total students, Fee collected,
#    Fee pending, Total complaints
# -----------------------------------------------------------
@app.route("/api/dashboard/summary", methods=["GET"])
def get_summary():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM Rooms")
    total_rooms = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM Residents WHERE status = 'active'")
    total_students = cursor.fetchone()[0]

    cursor.execute("""
        SELECT ISNULL(SUM(amount + fine_amount), 0)
        FROM FeePayments
        WHERE status = 'paid'
    """)
    fee_collected = cursor.fetchone()[0]

    cursor.execute("""
        SELECT ISNULL(SUM(amount + fine_amount), 0)
        FROM FeePayments
        WHERE status IN ('pending', 'overdue')
    """)
    fee_pending = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM Complaints")
    total_complaints = cursor.fetchone()[0]

    conn.close()

    return jsonify({
        "total_rooms": total_rooms,
        "total_students": total_students,
        "fee_collected": float(fee_collected),
        "fee_pending": float(fee_pending),
        "total_complaints": total_complaints
    })


# -----------------------------------------------------------
# 2. Recent activities: latest events pulled from Fee Payments,
#    Complaints, and Visitors, merged and sorted by time
# -----------------------------------------------------------
@app.route("/api/dashboard/activities", methods=["GET"])
def get_activities():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT TOP 8 activity_text, activity_time FROM (
            SELECT
                R.name + ' paid ' + FP.fee_type + ' fee' AS activity_text,
                CAST(FP.payment_date AS DATETIME) AS activity_time
            FROM FeePayments FP
            JOIN Residents R ON FP.resident_id = R.resident_id
            WHERE FP.payment_date IS NOT NULL

            UNION ALL

            SELECT
                'New complaint: ' + C.category + ' - ' + R.name AS activity_text,
                C.submitted_at AS activity_time
            FROM Complaints C
            JOIN Residents R ON C.resident_id = R.resident_id

            UNION ALL

            SELECT
                V.name + ' visited ' + R.name AS activity_text,
                V.time_in AS activity_time
            FROM Visitors V
            JOIN Residents R ON V.resident_id = R.resident_id
        ) AS combined_activities
        ORDER BY activity_time DESC
    """)

    activities = rows_to_dicts(cursor)
    conn.close()

    # Convert datetime objects to strings so they can be sent as JSON
    for a in activities:
        if a.get("activity_time"):
            a["activity_time"] = str(a["activity_time"])

    return jsonify(activities)


# -----------------------------------------------------------
# 3. Fee collection overview: collected vs pending, grouped by day
# -----------------------------------------------------------
@app.route("/api/dashboard/fee-overview", methods=["GET"])
def get_fee_overview():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            DAY(due_date) AS day,
            SUM(CASE WHEN status = 'paid' THEN amount + fine_amount ELSE 0 END) AS collected,
            SUM(CASE WHEN status IN ('pending', 'overdue') THEN amount + fine_amount ELSE 0 END) AS pending
        FROM FeePayments
        GROUP BY DAY(due_date)
        ORDER BY day
    """)

    data = rows_to_dicts(cursor)
    conn.close()

    for row in data:
        row["collected"] = float(row["collected"])
        row["pending"] = float(row["pending"])

    return jsonify(data)


# -----------------------------------------------------------
# 4. Rooms overview: occupied vs available bed count
#    (Note: schema has no "maintenance" status for rooms,
#    so this only reports Occupied / Available)
# -----------------------------------------------------------
@app.route("/api/dashboard/rooms-overview", methods=["GET"])
def get_rooms_overview():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            ISNULL(SUM(current_occupancy), 0) AS occupied,
            ISNULL(SUM(capacity - current_occupancy), 0) AS available
        FROM Rooms
    """)
    row = cursor.fetchone()
    conn.close()

    return jsonify({
        "occupied": row[0],
        "available": row[1]
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)