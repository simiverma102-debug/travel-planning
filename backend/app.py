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
    connection.execute("PRAGMA foreign_keys = ON")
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

        # Create budget categories table
    connection.execute("""
        CREATE TABLE IF NOT EXISTS budget_categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (trip_id) REFERENCES trips(id)
                ON DELETE CASCADE,
            UNIQUE (trip_id, name)
        )
    """)

    # Create budget expenses table
    connection.execute("""
        CREATE TABLE IF NOT EXISTS budget_expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            amount REAL NOT NULL,
            expense_date TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (trip_id) REFERENCES trips(id)
                ON DELETE CASCADE,
            FOREIGN KEY (category_id) REFERENCES budget_categories(id)
                ON DELETE CASCADE
        )
    """)

        # Create itinerary activities table
    connection.execute("""
        CREATE TABLE IF NOT EXISTS itinerary_activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id INTEGER NOT NULL,
            day_number INTEGER NOT NULL,
            time_slot TEXT NOT NULL,
            activity TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (trip_id) REFERENCES trips(id)
                ON DELETE CASCADE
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

# Save a new trip
@app.route("/api/trips", methods=["POST"])
def create_trip():
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Trip information is required"}), 400

    required_fields = [
        "destination", "start_date", "end_date",
        "travel_type", "travelers", "budget", "currency"
    ]

    for field in required_fields:
        if field not in data or data[field] in (None, ""):
            return jsonify({"error": f"{field} is required"}), 400

    connection = None

    try:
        start_date = date.fromisoformat(data["start_date"])
        end_date = date.fromisoformat(data["end_date"])
        travelers = int(data["travelers"])
        budget = float(data["budget"])

        if end_date < start_date:
            return jsonify({"error": "End date must be after the start date"}), 400

        if travelers < 1 or budget < 0:
            return jsonify({"error": "Please enter valid traveller and budget values"}), 400

        interests = data.get("interests", [])

        if not isinstance(interests, list):
            return jsonify({"error": "Interests must be a list"}), 400

        connection = get_db_connection()

        cursor = connection.execute("""
            INSERT INTO trips (
                destination, start_date, end_date,
                travel_type, travelers, budget, currency, interests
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
            json.dumps(interests)
        ))

        connection.commit()

        new_trip = {
            "id": cursor.lastrowid,
            "destination": data["destination"].strip(),
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "travel_type": data["travel_type"],
            "travelers": travelers,
            "budget": budget,
            "currency": data["currency"],
            "interests": interests
        }

        return jsonify({
            "status": "success",
            "message": "Trip created successfully!",
            "trip": new_trip
        }), 201

    except (ValueError, TypeError):
        return jsonify({
            "error": "Please provide valid dates, traveller count and budget"
        }), 400

    except sqlite3.Error as error:
        print("Database error:", error)
        return jsonify({"error": "Unable to save trip"}), 500

    finally:
        if connection:
            connection.close()


# Update an existing trip
@app.route("/api/trips/<int:trip_id>", methods=["PUT"])
def update_trip(trip_id):
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Trip information is required"}), 400

    required_fields = [
        "destination", "start_date", "end_date",
        "travel_type", "travelers", "budget", "currency"
    ]

    for field in required_fields:
        if field not in data or data[field] in (None, ""):
            return jsonify({"error": f"{field} is required"}), 400

    connection = None

    try:
        start_date = date.fromisoformat(data["start_date"])
        end_date = date.fromisoformat(data["end_date"])
        travelers = int(data["travelers"])
        budget = float(data["budget"])
        destination = data["destination"].strip()

        if not destination:
            return jsonify({"error": "Destination is required"}), 400

        if end_date < start_date:
            return jsonify({
                "error": "End date must be after the start date"
            }), 400

        if travelers < 1 or budget < 0:
            return jsonify({
                "error": "Please enter valid traveller and budget values"
            }), 400

        interests = data.get("interests", [])

        if not isinstance(interests, list):
            return jsonify({
                "error": "Interests must be a list"
            }), 400

        connection = get_db_connection()

        existing_trip = connection.execute(
            "SELECT id FROM trips WHERE id = ?",
            (trip_id,)
        ).fetchone()

        if existing_trip is None:
            return jsonify({"error": "Trip not found"}), 404

        connection.execute("""
            UPDATE trips
            SET destination = ?,
                start_date = ?,
                end_date = ?,
                travel_type = ?,
                travelers = ?,
                budget = ?,
                currency = ?,
                interests = ?
            WHERE id = ?
        """, (
            destination,
            start_date.isoformat(),
            end_date.isoformat(),
            data["travel_type"],
            travelers,
            budget,
            data["currency"],
            json.dumps(interests),
            trip_id
        ))

        connection.commit()

        updated_trip = {
            "id": trip_id,
            "destination": destination,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "travel_type": data["travel_type"],
            "travelers": travelers,
            "budget": budget,
            "currency": data["currency"],
            "interests": interests
        }

        return jsonify({
            "status": "success",
            "message": "Trip updated successfully!",
            "trip": updated_trip
        }), 200

    except (ValueError, TypeError):
        return jsonify({
            "error": "Please provide valid dates, traveller count and budget"
        }), 400

    except sqlite3.Error as error:
        print("Database error:", error)
        return jsonify({"error": "Unable to update trip"}), 500

    finally:
        if connection:
            connection.close()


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


# =========================
# BUDGET API ROUTES
# =========================

DEFAULT_CATEGORIES = [
    "Flights",
    "Hotel",
    "Rental Car",
    "Food",
    "Shopping"
]


def trip_exists(connection, trip_id):
    return connection.execute(
        "SELECT id FROM trips WHERE id = ?",
        (trip_id,)
    ).fetchone() is not None


# Get budget summary, categories and expenses
@app.route("/api/trips/<int:trip_id>/budget", methods=["GET"])
def get_trip_budget(trip_id):
    connection = get_db_connection()

    try:
        trip = connection.execute(
            "SELECT id, budget, currency FROM trips WHERE id = ?",
            (trip_id,)
        ).fetchone()

        if trip is None:
            return jsonify({"error": "Trip not found"}), 404

        # Add default categories the first time the budget is opened
        existing_categories = connection.execute(
            "SELECT id FROM budget_categories WHERE trip_id = ?",
            (trip_id,)
        ).fetchone()

        if existing_categories is None:
            for category in DEFAULT_CATEGORIES:
                connection.execute("""
                    INSERT INTO budget_categories (trip_id, name)
                    VALUES (?, ?)
                """, (trip_id, category))

            connection.commit()

        categories = connection.execute("""
            SELECT
                c.id,
                c.name,
                COALESCE(SUM(e.amount), 0) AS spent
            FROM budget_categories c
            LEFT JOIN budget_expenses e
                ON c.id = e.category_id
            WHERE c.trip_id = ?
            GROUP BY c.id, c.name
            ORDER BY c.id
        """, (trip_id,)).fetchall()

        expenses = connection.execute("""
            SELECT
                e.id,
                e.category_id,
                c.name AS category_name,
                e.description,
                e.amount,
                e.expense_date
            FROM budget_expenses e
            JOIN budget_categories c
                ON e.category_id = c.id
            WHERE e.trip_id = ?
            ORDER BY e.expense_date DESC, e.id DESC
        """, (trip_id,)).fetchall()

        total_spent = sum(float(expense["amount"]) for expense in expenses)
        total_budget = float(trip["budget"])
        remaining = total_budget - total_spent

        return jsonify({
            "status": "success",
            "budget": {
                "total_budget": total_budget,
                "total_spent": total_spent,
                "remaining": remaining,
                "currency": trip["currency"]
            },
            "categories": [dict(category) for category in categories],
            "expenses": [dict(expense) for expense in expenses]
        }), 200

    except sqlite3.Error as error:
        print("Budget error:", error)
        return jsonify({"error": "Unable to retrieve budget"}), 500

    finally:
        connection.close()


# Add a new expense category
@app.route("/api/trips/<int:trip_id>/budget/categories", methods=["POST"])
def add_budget_category(trip_id):
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()

    if not name:
        return jsonify({"error": "Category name is required"}), 400

    connection = get_db_connection()

    try:
        if not trip_exists(connection, trip_id):
            return jsonify({"error": "Trip not found"}), 404

        cursor = connection.execute("""
            INSERT INTO budget_categories (trip_id, name)
            VALUES (?, ?)
        """, (trip_id, name))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Category added successfully",
            "category": {
                "id": cursor.lastrowid,
                "name": name,
                "spent": 0
            }
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({"error": "This category already exists"}), 409

    except sqlite3.Error as error:
        print("Category error:", error)
        return jsonify({"error": "Unable to add category"}), 500

    finally:
        connection.close()


# Rename an expense category
@app.route("/api/trips/<int:trip_id>/budget/categories/<int:category_id>", methods=["PUT"])
def update_budget_category(trip_id, category_id):
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()

    if not name:
        return jsonify({"error": "Category name is required"}), 400

    connection = get_db_connection()

    try:
        category = connection.execute("""
            SELECT id FROM budget_categories
            WHERE id = ? AND trip_id = ?
        """, (category_id, trip_id)).fetchone()

        if category is None:
            return jsonify({"error": "Category not found"}), 404

        connection.execute("""
            UPDATE budget_categories
            SET name = ?
            WHERE id = ? AND trip_id = ?
        """, (name, category_id, trip_id))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Category updated successfully"
        }), 200

    except sqlite3.IntegrityError:
        return jsonify({"error": "This category already exists"}), 409

    except sqlite3.Error as error:
        print("Category error:", error)
        return jsonify({"error": "Unable to update category"}), 500

    finally:
        connection.close()


# Delete an expense category
@app.route("/api/trips/<int:trip_id>/budget/categories/<int:category_id>", methods=["DELETE"])
def delete_budget_category(trip_id, category_id):
    connection = get_db_connection()

    try:
        category = connection.execute("""
            SELECT id FROM budget_categories
            WHERE id = ? AND trip_id = ?
        """, (category_id, trip_id)).fetchone()

        if category is None:
            return jsonify({"error": "Category not found"}), 404

        # Prevent accidental deletion of expenses
        expense_count = connection.execute("""
            SELECT COUNT(*) AS total
            FROM budget_expenses
            WHERE category_id = ?
        """, (category_id,)).fetchone()["total"]

        if expense_count > 0:
            return jsonify({
                "error": "This category has expenses. Delete or move those expenses first."
            }), 400

        connection.execute("""
            DELETE FROM budget_categories
            WHERE id = ? AND trip_id = ?
        """, (category_id, trip_id))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Category deleted successfully"
        }), 200

    except sqlite3.Error as error:
        print("Category error:", error)
        return jsonify({"error": "Unable to delete category"}), 500

    finally:
        connection.close()


# Add a new expense
@app.route("/api/trips/<int:trip_id>/budget/expenses", methods=["POST"])
def add_budget_expense(trip_id):
    data = request.get_json(silent=True) or {}

    description = str(data.get("description", "")).strip()

    try:
        category_id = int(data.get("category_id"))
        amount = float(data.get("amount"))
        expense_date = date.fromisoformat(
            data.get("expense_date") or date.today().isoformat()
        )

        if not description or amount <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "error": "Enter a description, valid category, positive amount and date"
        }), 400

    connection = get_db_connection()

    try:
        if not trip_exists(connection, trip_id):
            return jsonify({"error": "Trip not found"}), 404

        category = connection.execute("""
            SELECT id FROM budget_categories
            WHERE id = ? AND trip_id = ?
        """, (category_id, trip_id)).fetchone()

        if category is None:
            return jsonify({"error": "Invalid expense category"}), 400

        cursor = connection.execute("""
            INSERT INTO budget_expenses (
                trip_id, category_id, description, amount, expense_date
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            trip_id,
            category_id,
            description,
            amount,
            expense_date.isoformat()
        ))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Expense added successfully",
            "expense_id": cursor.lastrowid
        }), 201

    except sqlite3.Error as error:
        print("Expense error:", error)
        return jsonify({"error": "Unable to add expense"}), 500

    finally:
        connection.close()


# Edit an existing expense
@app.route("/api/trips/<int:trip_id>/budget/expenses/<int:expense_id>", methods=["PUT"])
def update_budget_expense(trip_id, expense_id):
    data = request.get_json(silent=True) or {}

    description = str(data.get("description", "")).strip()

    try:
        category_id = int(data.get("category_id"))
        amount = float(data.get("amount"))
        expense_date = date.fromisoformat(data.get("expense_date", ""))

        if not description or amount <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({"error": "Please enter valid expense details"}), 400

    connection = get_db_connection()

    try:
        expense = connection.execute("""
            SELECT id FROM budget_expenses
            WHERE id = ? AND trip_id = ?
        """, (expense_id, trip_id)).fetchone()

        if expense is None:
            return jsonify({"error": "Expense not found"}), 404

        category = connection.execute("""
            SELECT id FROM budget_categories
            WHERE id = ? AND trip_id = ?
        """, (category_id, trip_id)).fetchone()

        if category is None:
            return jsonify({"error": "Invalid expense category"}), 400

        connection.execute("""
            UPDATE budget_expenses
            SET category_id = ?,
                description = ?,
                amount = ?,
                expense_date = ?
            WHERE id = ? AND trip_id = ?
        """, (
            category_id,
            description,
            amount,
            expense_date.isoformat(),
            expense_id,
            trip_id
        ))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Expense updated successfully"
        }), 200

    except sqlite3.Error as error:
        print("Expense error:", error)
        return jsonify({"error": "Unable to update expense"}), 500

    finally:
        connection.close()


# Delete an expense
@app.route("/api/trips/<int:trip_id>/budget/expenses/<int:expense_id>", methods=["DELETE"])
def delete_budget_expense(trip_id, expense_id):
    connection = get_db_connection()

    try:
        cursor = connection.execute("""
            DELETE FROM budget_expenses
            WHERE id = ? AND trip_id = ?
        """, (expense_id, trip_id))

        if cursor.rowcount == 0:
            return jsonify({"error": "Expense not found"}), 404

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Expense deleted successfully"
        }), 200

    except sqlite3.Error as error:
        print("Expense error:", error)
        return jsonify({"error": "Unable to delete expense"}), 500

    finally:
        connection.close()

# =========================
# ITINERARY API ROUTES
# =========================

ITINERARY_SLOTS = [
    "Morning",
    "Lunch",
    "Afternoon",
    "Evening",
    "Dinner"
]


def get_trip_duration(connection, trip_id):
    trip = connection.execute("""
        SELECT start_date, end_date
        FROM trips
        WHERE id = ?
    """, (trip_id,)).fetchone()

    if trip is None:
        return None

    start = date.fromisoformat(trip["start_date"])
    end = date.fromisoformat(trip["end_date"])

    return (end - start).days + 1


# Get all itinerary activities for a trip
@app.route("/api/trips/<int:trip_id>/itinerary", methods=["GET"])
def get_itinerary(trip_id):
    connection = get_db_connection()

    try:
        if not trip_exists(connection, trip_id):
            return jsonify({"error": "Trip not found"}), 404

        activities = connection.execute("""
            SELECT id, day_number, time_slot, activity
            FROM itinerary_activities
            WHERE trip_id = ?
            ORDER BY
                day_number,
                CASE time_slot
                    WHEN 'Morning' THEN 1
                    WHEN 'Lunch' THEN 2
                    WHEN 'Afternoon' THEN 3
                    WHEN 'Evening' THEN 4
                    WHEN 'Dinner' THEN 5
                    ELSE 6
                END,
                id
        """, (trip_id,)).fetchall()

        return jsonify({
            "status": "success",
            "activities": [dict(item) for item in activities]
        }), 200

    except sqlite3.Error as error:
        print("Itinerary error:", error)
        return jsonify({"error": "Unable to retrieve itinerary"}), 500

    finally:
        connection.close()


# Add an itinerary activity
@app.route("/api/trips/<int:trip_id>/itinerary", methods=["POST"])
def add_itinerary_activity(trip_id):
    data = request.get_json(silent=True) or {}

    try:
        day_number = int(data.get("day_number"))
        time_slot = str(data.get("time_slot", "")).strip()
        activity = str(data.get("activity", "")).strip()

        if day_number < 1 or not activity:
            raise ValueError()

        if time_slot not in ITINERARY_SLOTS:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "error": "Enter a valid day, time slot and activity"
        }), 400

    connection = get_db_connection()

    try:
        duration = get_trip_duration(connection, trip_id)

        if duration is None:
            return jsonify({"error": "Trip not found"}), 404

        if day_number > duration:
            return jsonify({
                "error": "Day number is outside the trip dates"
            }), 400

        cursor = connection.execute("""
            INSERT INTO itinerary_activities (
                trip_id, day_number, time_slot, activity
            )
            VALUES (?, ?, ?, ?)
        """, (trip_id, day_number, time_slot, activity))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Activity added successfully",
            "activity": {
                "id": cursor.lastrowid,
                "day_number": day_number,
                "time_slot": time_slot,
                "activity": activity
            }
        }), 201

    except sqlite3.Error as error:
        print("Itinerary error:", error)
        return jsonify({"error": "Unable to add activity"}), 500

    finally:
        connection.close()


# Edit an itinerary activity
@app.route(
    "/api/trips/<int:trip_id>/itinerary/<int:activity_id>",
    methods=["PUT"]
)
def update_itinerary_activity(trip_id, activity_id):
    data = request.get_json(silent=True) or {}

    try:
        day_number = int(data.get("day_number"))
        time_slot = str(data.get("time_slot", "")).strip()
        activity = str(data.get("activity", "")).strip()

        if day_number < 1 or not activity:
            raise ValueError()

        if time_slot not in ITINERARY_SLOTS:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "error": "Enter a valid day, time slot and activity"
        }), 400

    connection = get_db_connection()

    try:
        duration = get_trip_duration(connection, trip_id)

        if duration is None:
            return jsonify({"error": "Trip not found"}), 404

        if day_number > duration:
            return jsonify({
                "error": "Day number is outside the trip dates"
            }), 400

        existing = connection.execute("""
            SELECT id FROM itinerary_activities
            WHERE id = ? AND trip_id = ?
        """, (activity_id, trip_id)).fetchone()

        if existing is None:
            return jsonify({"error": "Activity not found"}), 404

        connection.execute("""
            UPDATE itinerary_activities
            SET day_number = ?,
                time_slot = ?,
                activity = ?
            WHERE id = ? AND trip_id = ?
        """, (
            day_number,
            time_slot,
            activity,
            activity_id,
            trip_id
        ))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Activity updated successfully"
        }), 200

    except sqlite3.Error as error:
        print("Itinerary error:", error)
        return jsonify({"error": "Unable to update activity"}), 500

    finally:
        connection.close()


# Delete an itinerary activity
@app.route(
    "/api/trips/<int:trip_id>/itinerary/<int:activity_id>",
    methods=["DELETE"]
)
def delete_itinerary_activity(trip_id, activity_id):
    connection = get_db_connection()

    try:
        cursor = connection.execute("""
            DELETE FROM itinerary_activities
            WHERE id = ? AND trip_id = ?
        """, (activity_id, trip_id))

        if cursor.rowcount == 0:
            return jsonify({"error": "Activity not found"}), 404

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Activity deleted successfully"
        }), 200

    except sqlite3.Error as error:
        print("Itinerary error:", error)
        return jsonify({"error": "Unable to delete activity"}), 500

    finally:
        connection.close()


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
