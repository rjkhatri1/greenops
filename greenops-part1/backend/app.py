# app.py
from flask_cors import CORS
from flask import Flask, jsonify
from dotenv import load_dotenv
import os
from models import init_db

# load .env
load_dotenv()

# create app and initialize DB
app = Flask(__name__, static_folder="static", template_folder="templates")
CORS(app)  
init_db()

# register API blueprint
from api.routes import api as api_bp
app.register_blueprint(api_bp)

# register Optimizer API blueprint
from api.optimizer_routes import optimizer_api
app.register_blueprint(optimizer_api)

# register Cloud Provider API blueprint
from api.cloud_routes import cloud_api
app.register_blueprint(cloud_api)

@app.route("/")
def home():
    return jsonify({"message": "GreenOps API running. Use /api endpoints."})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))  # Changed from 5000 to 5001
    print(f"🚀 Starting GreenOps API server on port {port}")
    app.run(host="0.0.0.0", port=port, debug=True)


