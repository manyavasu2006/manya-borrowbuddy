
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db, init_db
from functools import wraps
import os

app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "borrowbuddy-development-key"
)

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False,
    SESSION_COOKIE_DOMAIN=None,
    PERMANENT_SESSION_LIFETIME=86400
)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173"
            ]
        }
    },
    supports_credentials=True,
    allow_headers=["Content-Type"],
    methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"]
)

init_db()


def login_required(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({"error": "Please login first"}), 401
        return func(*args, **kwargs)
    return wrapper


def user_data(user):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"]
    }


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "message": "BorrowBuddy backend is running!"
    })


@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    if len(password) < 6:
        return jsonify({
            "error": "Password must contain at least 6 characters"
        }), 400

    db = get_db()

    try:
        hashed_password = generate_password_hash(password)

        cursor = db.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            (name, email, hashed_password)
        )

        db.commit()

        session["user_id"] = cursor.lastrowid

        return jsonify({
            "message": "Account created successfully",
            "user": {
                "id": cursor.lastrowid,
                "name": name,
                "email": email
            }
        }), 201

    except Exception:
        db.rollback()
        return jsonify({
            "error": "Email already registered or registration failed"
        }), 409

    finally:
        db.close()


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    db = get_db()

    user = db.execute(
        "SELECT * FROM users WHERE email = ?",
        (email,)
    ).fetchone()

    db.close()

    if not user or not check_password_hash(user["password"], password):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    session.clear()
    session["user_id"] = user["id"]

    return jsonify({
        "message": "Login successful",
        "user": user_data(user)
    })


@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "message": "Logged out successfully"
    })


@app.route("/api/me", methods=["GET"])
@login_required
def current_user():
    db = get_db()

    user = db.execute(
        "SELECT * FROM users WHERE id = ?",
        (session["user_id"],)
    ).fetchone()

    db.close()

    if not user:
        session.clear()
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "user": user_data(user)
    })


@app.route("/api/items", methods=["GET"])
def get_items():
    search = request.args.get("search", "").strip()
    category = request.args.get("category", "").strip()

    db = get_db()

    query = """
        SELECT items.*, users.name AS owner_name
        FROM items
        JOIN users ON items.user_id = users.id
        WHERE items.status = 'available'
    """

    params = []

    if search:
        query += """
            AND (
                items.title LIKE ?
                OR items.description LIKE ?
            )
        """
        params.extend([
            f"%{search}%",
            f"%{search}%"
        ])

    if category and category.lower() != "all":
        query += " AND items.category = ?"
        params.append(category)

    query += " ORDER BY items.created_at DESC"

    items = db.execute(query, params).fetchall()
    db.close()

    return jsonify([dict(item) for item in items])


@app.route("/api/items", methods=["POST"])
@login_required
def add_item():
    data = request.get_json(silent=True) or {}

    title = data.get("title", "").strip()
    category = data.get("category", "").strip()
    description = data.get("description", "").strip()
    condition = data.get("item_condition", "").strip()
    location = data.get("location", "").strip()
    image_url = data.get("image_url", "").strip()

    if not title or not category:
        return jsonify({
            "error": "Title and category are required"
        }), 400

    db = get_db()

    cursor = db.execute("""
        INSERT INTO items (
            user_id,
            title,
            category,
            description,
            item_condition,
            location,
            image_url
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        session["user_id"],
        title,
        category,
        description,
        condition,
        location,
        image_url
    ))

    db.commit()
    item_id = cursor.lastrowid
    db.close()

    return jsonify({
        "message": "Item added successfully",
        "item_id": item_id
    }), 201


@app.route("/api/my-items", methods=["GET"])
@login_required
def my_items():
    db = get_db()

    items = db.execute(
        """
        SELECT *
        FROM items
        WHERE user_id = ?
        ORDER BY created_at DESC
        """,
        (session["user_id"],)
    ).fetchall()

    db.close()

    return jsonify([dict(item) for item in items])


@app.route("/api/items/<int:item_id>", methods=["DELETE"])
@login_required
def delete_item(item_id):
    db = get_db()

    item = db.execute(
        "SELECT * FROM items WHERE id = ?",
        (item_id,)
    ).fetchone()

    if not item:
        db.close()
        return jsonify({"error": "Item not found"}), 404

    if item["user_id"] != session["user_id"]:
        db.close()
        return jsonify({"error": "Not authorized"}), 403

    if item["status"] != "available":
        db.close()
        return jsonify({
            "error": "Only available items can be deleted"
        }), 400

    db.execute(
        "DELETE FROM items WHERE id = ?",
        (item_id,)
    )

    db.commit()
    db.close()

    return jsonify({
        "message": "Item deleted successfully"
    })


@app.route("/api/items/<int:item_id>/request", methods=["POST"])
@login_required
def create_request(item_id):
    data = request.get_json(silent=True) or {}

    db = get_db()

    item = db.execute(
        "SELECT * FROM items WHERE id = ?",
        (item_id,)
    ).fetchone()

    if not item:
        db.close()
        return jsonify({"error": "Item not found"}), 404

    if item["user_id"] == session["user_id"]:
        db.close()
        return jsonify({
            "error": "You cannot borrow your own item"
        }), 400

    if item["status"] != "available":
        db.close()
        return jsonify({
            "error": "Item is not available"
        }), 400

    existing = db.execute("""
        SELECT id
        FROM borrow_requests
        WHERE item_id = ?
        AND borrower_id = ?
        AND status IN ('pending', 'accepted')
    """, (
        item_id,
        session["user_id"]
    )).fetchone()

    if existing:
        db.close()
        return jsonify({
            "error": "You already have an active request"
        }), 409

    cursor = db.execute("""
        INSERT INTO borrow_requests (
            item_id,
            borrower_id,
            owner_id,
            return_date,
            message
        )
        VALUES (?, ?, ?, ?, ?)
    """, (
        item_id,
        session["user_id"],
        item["user_id"],
        data.get("return_date", ""),
        data.get("message", "")
    ))

    db.commit()
    request_id = cursor.lastrowid
    db.close()

    return jsonify({
        "message": "Borrow request sent successfully",
        "request_id": request_id
    }), 201


@app.route("/api/requests", methods=["GET"])
@login_required
def get_requests():
    db = get_db()
    uid = session["user_id"]

    received = db.execute("""
        SELECT r.*, i.title AS item_title,
        u.name AS borrower_name
        FROM borrow_requests r
        JOIN items i ON r.item_id = i.id
        JOIN users u ON r.borrower_id = u.id
        WHERE r.owner_id = ?
        ORDER BY r.created_at DESC
    """, (uid,)).fetchall()

    sent = db.execute("""
        SELECT r.*, i.title AS item_title,
        u.name AS owner_name
        FROM borrow_requests r
        JOIN items i ON r.item_id = i.id
        JOIN users u ON r.owner_id = u.id
        WHERE r.borrower_id = ?
        ORDER BY r.created_at DESC
    """, (uid,)).fetchall()

    db.close()

    return jsonify({
        "received": [dict(r) for r in received],
        "sent": [dict(r) for r in sent]
    })


@app.route(
    "/api/requests/<int:request_id>/respond",
    methods=["PATCH"]
)
@login_required
def respond_request(request_id):
    data = request.get_json(silent=True) or {}
    action = data.get("action")

    if action not in ["accepted", "rejected"]:
        return jsonify({"error": "Invalid action"}), 400

    db = get_db()

    borrow = db.execute(
        "SELECT * FROM borrow_requests WHERE id = ?",
        (request_id,)
    ).fetchone()

    if not borrow:
        db.close()
        return jsonify({"error": "Request not found"}), 404

    if borrow["owner_id"] != session["user_id"]:
        db.close()
        return jsonify({"error": "Not authorized"}), 403

    if borrow["status"] != "pending":
        db.close()
        return jsonify({
            "error": "Request has already been processed"
        }), 400

    if action == "accepted":
        item = db.execute(
            "SELECT status FROM items WHERE id = ?",
            (borrow["item_id"],)
        ).fetchone()

        if not item or item["status"] != "available":
            db.close()
            return jsonify({
                "error": "Item is no longer available"
            }), 409

        db.execute(
            "UPDATE items SET status = 'borrowed' WHERE id = ?",
            (borrow["item_id"],)
        )

        db.execute("""
            UPDATE borrow_requests
            SET status = 'rejected'
            WHERE item_id = ?
            AND id != ?
            AND status = 'pending'
        """, (
            borrow["item_id"],
            request_id
        ))

    db.execute(
        "UPDATE borrow_requests SET status = ? WHERE id = ?",
        (action, request_id)
    )

    db.commit()
    db.close()

    return jsonify({
        "message": f"Request {action} successfully"
    })


@app.route(
    "/api/requests/<int:request_id>/return",
    methods=["POST"]
)
@login_required
def return_item(request_id):
    db = get_db()

    borrow = db.execute(
        "SELECT * FROM borrow_requests WHERE id = ?",
        (request_id,)
    ).fetchone()

    if not borrow:
        db.close()
        return jsonify({"error": "Request not found"}), 404

    if borrow["owner_id"] != session["user_id"]:
        db.close()
        return jsonify({
            "error": "Only the owner can confirm the return"
        }), 403

    if borrow["status"] != "accepted":
        db.close()
        return jsonify({
            "error": "This item is not currently borrowed"
        }), 400

    db.execute(
        """
        UPDATE borrow_requests
        SET status = 'returned'
        WHERE id = ?
        """,
        (request_id,)
    )

    db.execute(
        """
        UPDATE items
        SET status = 'available'
        WHERE id = ?
        """,
        (borrow["item_id"],)
    )

    db.commit()
    db.close()

    return jsonify({
        "message": "Item return confirmed successfully"
    })


app.run(host="0.0.0.0", port=5001, debug=True)
