from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import json
from datetime import date

app = Flask(__name__)
CORS(app)

DATABASE = "travelmate.db"


# Connect to SQLite database
def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


# Create trips table
def init_db():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS trips (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            destination TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            travel_type TEXT NOT NULL,
            travelers INTEGER NOT NULL,
            budget REAL NOT NULL,
            currency TEXT NOT NULL,
            interests TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


# Homepage
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to Travel Planner Backend!"
    })


# Health check
@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "Travel Planner API is running!"
    })


# Save a new trip
@app.route("/api/trips", methods=["POST"])
def create_trip():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Trip information is required"}), 400

    required_fields = [
        "destination",
        "start_date",
        "end_date",
        "travel_type",
        "travelers",
        "budget",
        "currency"
    ]

    for field in required_fields:
        if field not in data or data[field] in (None, ""):
            return jsonify({
                "error": f"{field} is required"
            }), 400

    try:
        start_date = date.fromisoformat(data["start_date"])
        end_date = date.fromisoformat(data["end_date"])
        travelers = int(data["travelers"])
        budget = float(data["budget"])

        if end_date < start_date:
            return jsonify({
                "error": "End date must be after the start date"
            }), 400

        if travelers < 1:
            return jsonify({
                "error": "At least one traveller is required"
            }), 400

        if budget < 0:
            return jsonify({
                "error": "Budget cannot be negative"
            }), 400

        if not isinstance(data.get("interests", []), list):
            return jsonify({
                "error": "Interests must be a list"
            }), 400

        connection = get_db_connection()

        cursor = connection.execute("""
            INSERT INTO trips (
                destination,
                start_date,
                end_date,
                travel_type,
                travelers,
                budget,
                currency,
                interests
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["destination"].strip(),
            start_date.isoformat(),
            end_date.isoformat(),
            data["travel_type"],
            travelers,
            budget,
            data["currency"],
            json.dumps(data.get("interests", []))
        ))

        connection.commit()
        trip_id = cursor.lastrowid
        connection.close()

        return jsonify({
            "status": "success",
            "message": "Trip created successfully!",
            "trip": {
                "id": trip_id,
                **data
            }
        }), 201

    except (ValueError, TypeError):
        return jsonify({
            "error": "Please provide valid dates, traveller count and budget"
        }), 400

    except sqlite3.Error:
        return jsonify({
            "error": "Unable to save trip"
        }), 500


# Retrieve all saved trips
@app.route("/api/trips", methods=["GET"])
def get_trips():
    connection = get_db_connection()

    trips = connection.execute(
        "SELECT * FROM trips ORDER BY id DESC"
    ).fetchall()

    connection.close()

    result = []

    for trip in trips:
        trip_data = dict(trip)
        trip_data["interests"] = json.loads(
            trip_data["interests"] or "[]"
        )
        result.append(trip_data)

    return jsonify({
        "status": "success",
        "trips": result
    })


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
