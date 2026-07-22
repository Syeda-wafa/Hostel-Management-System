from flask import Flask, jsonify, request
from flask_cors import CORS
from db import get_connection, rows_to_dicts

app = Flask(__name__)
CORS(app)


# -----------------------------------------------------------
# GET all fee payments (joined with Residents + Users so the
# frontend gets resident_name and collected_by_name directly)
# -----------------------------------------------------------
@app.route("/api/fees", methods=["GET"])
def get_fees():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            FP.payment_id,
            FP.resident_id,
            R.name AS resident_name,
            FP.fee_type,
            FP.amount,
            FP.fine_amount,
            FP.payment_method,
            FP.due_date,
            FP.payment_date,
            FP.status,
            U.username AS collected_by_name
        FROM FeePayments FP
        JOIN Residents R ON FP.resident_id = R.resident_id
        LEFT JOIN Users U ON FP.collected_by = U.user_id
        ORDER BY FP.payment_id DESC
    """)

    payments = rows_to_dicts(cursor)
    conn.close()

    # Convert date/decimal objects to plain strings/numbers for JSON
    for p in payments:
        p["amount"] = float(p["amount"])
        p["fine_amount"] = float(p["fine_amount"])
        p["due_date"] = str(p["due_date"]) if p["due_date"] else None
        p["payment_date"] = str(p["payment_date"]) if p["payment_date"] else None

    return jsonify(payments)


# -----------------------------------------------------------
# GET residents list (for the "Add payment" dropdown)
# -----------------------------------------------------------
@app.route("/api/residents", methods=["GET"])
def get_residents():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT resident_id, name
        FROM Residents
        WHERE status = 'active'
        ORDER BY name
    """)

    residents = rows_to_dicts(cursor)
    conn.close()
    return jsonify(residents)


# -----------------------------------------------------------
# POST a new fee payment
# -----------------------------------------------------------
@app.route("/api/fees", methods=["POST"])
def add_fee():
    data = request.get_json()

    resident_id = data.get("resident_id")
    fee_type = data.get("fee_type")
    amount = data.get("amount")
    fine_amount = data.get("fine_amount", 0)
    payment_method = data.get("payment_method")  # must be cash/card/bank_transfer/online or None
    due_date = data.get("due_date")
    payment_date = data.get("payment_date")
    status = data.get("status", "pending")

    if not resident_id or not fee_type or not amount or not due_date:
        return jsonify({"error": "resident_id, fee_type, amount, and due_date are required"}), 400

    conn = get_connection()
    cursor = conn.cursor()

    # NOTE: no login system yet, so we hardcode collected_by to the
    # admin user (admin1) only when the payment is marked as paid.
    collected_by = None
    if status == "paid":
        cursor.execute("SELECT user_id FROM Users WHERE username = 'admin1'")
        row = cursor.fetchone()
        collected_by = row[0] if row else None

    cursor.execute("""
        INSERT INTO FeePayments
            (resident_id, fee_type, amount, due_date, payment_date,
             payment_method, fine_amount, status, collected_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        resident_id, fee_type, amount, due_date,
        payment_date if status == "paid" else None,
        payment_method if status == "paid" else None,
        fine_amount, status, collected_by
    ))
    conn.commit()
    conn.close()

    return jsonify({"message": "Payment added successfully"}), 201


# -----------------------------------------------------------
# PUT: update an existing payment (e.g. mark pending as paid)
# -----------------------------------------------------------
@app.route("/api/fees/<int:payment_id>", methods=["PUT"])
def update_fee(payment_id):
    data = request.get_json()

    status = data.get("status")
    payment_method = data.get("payment_method")
    payment_date = data.get("payment_date")

    conn = get_connection()
    cursor = conn.cursor()

    collected_by = None
    if status == "paid":
        cursor.execute("SELECT user_id FROM Users WHERE username = 'admin1'")
        row = cursor.fetchone()
        collected_by = row[0] if row else None

    cursor.execute("""
        UPDATE FeePayments
        SET status = ?, payment_method = ?, payment_date = ?, collected_by = ?
        WHERE payment_id = ?
    """, (status, payment_method, payment_date, collected_by, payment_id))
    conn.commit()
    conn.close()

    return jsonify({"message": "Payment updated successfully"})


# -----------------------------------------------------------
# DELETE a payment record
# -----------------------------------------------------------
@app.route("/api/fees/<int:payment_id>", methods=["DELETE"])
def delete_fee(payment_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM FeePayments WHERE payment_id = ?", (payment_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Payment deleted successfully"})


if __name__ == "__main__":
    app.run(debug=True, port=5001)