import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from postgrest import APIError
from supabase import Client, create_client

load_dotenv()

app = Flask(__name__)
_supabase: Client | None = None


def get_supabase() -> Client:
    """Create the Supabase client on first use so the app can start without env vars."""
    global _supabase
    if _supabase is None:
        url = os.environ.get("SUPABASE_URL")
        key = os.environ.get("SUPABASE_PUBLISHABLE_KEY")
        if not url or not key:
            raise RuntimeError("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set")
        _supabase = create_client(url, key)
    return _supabase


@app.after_request
def add_cors_headers(response):
    # Public API: allow browser clients from any origin.
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Max-Age"] = "86400"
    return response


def database_error(error: APIError):
    message = getattr(error, "message", "Database request failed")
    code = getattr(error, "code", None)
    # PostgreSQL unique-constraint violations mean a registration already exists.
    if code == "23505":
        return jsonify({"error": "User is already registered for this event"}), 409
    return jsonify({"error": message}), 500


def fetch_error():
    return jsonify({"error": "Could not connect to the database. Check the Supabase configuration."}), 500


@app.get("/")
def index():
    return jsonify({"message": "Events API", "endpoints": [
        "GET /api/events",
        "GET /api/events/<id>",
        "POST /api/registrations",
        "GET /api/me/registrations?user_id=<id>",
        "GET /api/events/<id>/registrations",
    ]})


@app.get("/api/events")
def list_events():
    try:
        result = get_supabase().table("events").select("*").execute()
        return jsonify(result.data)
    except APIError as error:
        return database_error(error)
    except Exception:
        return fetch_error()


@app.get("/api/events/<event_id>")
def get_event(event_id):
    try:
        result = get_supabase().table("events").select("*").eq("id", event_id).limit(1).execute()
        if not result.data:
            return jsonify({"error": "Event not found"}), 404
        return jsonify(result.data[0])
    except APIError as error:
        return database_error(error)
    except Exception:
        return fetch_error()


@app.post("/api/registrations")
def create_registration():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"error": "Request body must be JSON"}), 400

    user_id = body.get("user_id")
    event_id = body.get("event_id")
    if not user_id or not event_id:
        return jsonify({"error": "user_id and event_id are required"}), 400

    try:
        db = get_supabase()
        event_result = db.table("events").select("id, capacity").eq("id", event_id).limit(1).execute()
        if not event_result.data:
            return jsonify({"error": "Event not found"}), 404

        event = event_result.data[0]
        existing = (
            db.table("registrations")
            .select("id")
            .eq("event_id", event_id)
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )
        if existing.data:
            return jsonify({"error": "User is already registered for this event"}), 409

        registrations = db.table("registrations").select("id").eq("event_id", event_id).execute()
        if event.get("capacity") is not None and len(registrations.data) >= event["capacity"]:
            return jsonify({"error": "Event is full"}), 409

        result = db.table("registrations").insert({"user_id": user_id, "event_id": event_id}).execute()
        return jsonify(result.data[0] if result.data else {"user_id": user_id, "event_id": event_id}), 201
    except APIError as error:
        return database_error(error)
    except Exception:
        return fetch_error()


@app.get("/api/me/registrations")
def list_user_registrations():
    # No login is used; the caller supplies the user ID in the query string.
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "user_id query parameter is required"}), 400

    try:
        result = get_supabase().table("registrations").select("*").eq("user_id", user_id).execute()
        return jsonify(result.data)
    except APIError as error:
        return database_error(error)
    except Exception:
        return fetch_error()


@app.get("/api/events/<event_id>/registrations")
def list_event_registrations(event_id):
    # Public attendee list: no organizer check because this API has no authorization.
    try:
        db = get_supabase()
        event = db.table("events").select("id").eq("id", event_id).limit(1).execute()
        if not event.data:
            return jsonify({"error": "Event not found"}), 404
        result = db.table("registrations").select("id, user_id, event_id, created_at").eq("event_id", event_id).execute()
        return jsonify(result.data)
    except APIError as error:
        return database_error(error)
    except Exception:
        return fetch_error()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=False)
