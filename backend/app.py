import os
from bson.objectid import ObjectId
import datetime
import jwt
from flask import Flask, request, jsonify
from flask_bcrypt import Bcrypt
from flask_cors import CORS
import cloudinary
import cloudinary.uploader
import google.generativeai as genai

# Local imports
import config
from database import users_collection, history_collection,waste_collection
from google.generativeai.types import HarmCategory, HarmBlockThreshold


safety_settings = {
    HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
}

app = Flask(__name__)
CORS(app)
bcrypt = Bcrypt(app)

# Secret Key for JWT
app.config['SECRET_KEY'] = 'my_secret_ecoscanai_key'

# --- Configuration Setup ---
# Gemini API Setup
genai.configure(api_key=config.GEMINI_API_KEY)

# Cloudinary Setup (config.py se data le raha hai)
cloudinary.config(
    cloud_name=config.cloudinary.config().cloud_name,
    api_key=config.cloudinary.config().api_key,
    api_secret=config.cloudinary.config().api_secret
)

# --- ROUTES ---

# 1. User Registration
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    if users_collection.find_one({"email": data['email']}):
        return jsonify({"message": "User already exists"}), 400
    
    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    users_collection.insert_one({
        "username": data['username'],
        "email": data['email'],
        "role":"public",
        "password": hashed_password
    })
    return jsonify({"message": "User registered successfully"}), 201

# 2. User Login
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = users_collection.find_one({"email": data['email']})
    
    if user and bcrypt.check_password_hash(user['password'], data['password']):
        token = jwt.encode({
            'user_id': str(user['_id']),
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        
        return jsonify({
            "token": token,
            "username": user['username'],
            "user_id": str(user['_id'])
        })
    return jsonify({"message": "Invalid Credentials"}), 401

# 3. AI Prediction & Cloudinary Upload
@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
            
        file = request.files['file']
        user_id = request.form.get('user_id')

        # A. Upload to Cloudinary
        upload_result = cloudinary.uploader.upload(file)
        image_url = upload_result['secure_url']

        # B. Gemini Pro Processing
        # Latest model for better accuracy
        model = genai.GenerativeModel('gemini-3-flash-preview')
        
        # Reset file pointer and read bytes
        file.seek(0)
        img_data = file.read()
        
        prompt = "Analyze this waste item. Identify material (Plastic, Paper, Metal, Glass,Food). Tell if it is recyclable or disposible and give 1 recycling tip. "
        
        response = model.generate_content([
            prompt,
            {'mime_type': 'image/jpeg', 'data': img_data}
        ],safety_settings=safety_settings)
        
        analysis_text = response.text

        # C. Save to MongoDB History
        history_entry = {
            "user_id": user_id,
            "image_url": image_url,
            "analysis": analysis_text,
            "date": datetime.datetime.now()
        }
        history_collection.insert_one(history_entry)

        return jsonify({
            "analysis": analysis_text,
            "image_url": image_url,
            "message": "Analysis completed via Gemini Pro"
        })

    except Exception as e:
        print(str(e))
        return jsonify({"error": str(e)}), 500

# 4. Fetch History for Dashboard
@app.route('/api/history/<user_id>', methods=['GET'])
def get_history(user_id):
    history = list(history_collection.find({"user_id": user_id}).sort("date", -1))
    for item in history:
        item['_id'] = str(item['_id'])
    return jsonify(history)

@app.route('/api/delete_history/<history_id>', methods=['DELETE'])
def delete_history(history_id):
    try:
        from bson.objectid import ObjectId
        result = history_collection.delete_one({"_id": ObjectId(history_id)})
        if result.deleted_count > 0:
            return jsonify({"message": "History deleted successfully"}), 200
        else:
            return jsonify({"message": "Item not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
@app.route('/api/report_waste', methods=['POST'])
def report_waste():
    try:
        file = request.files['file']
        user_id = request.form.get('user_id')
        username = request.form.get('username') # Frontend se username liya
        lat = request.form.get('latitude')
        lng = request.form.get('longitude')

        # 1. Cloudinary Upload
        upload_result = cloudinary.uploader.upload(file)
        image_url = upload_result['secure_url']

        # 2. Save to 'reports' Collection
        report_data = {
            "user_id": user_id,
            "username": username,
            "image_url": image_url,
            "location": {
                "latitude": lat,
                "longitude": lng
            },
            "date": datetime.datetime.now()
        }
        # Aap chahein toh history_collection use karein ya naya reports_collection
        waste_collection.insert_one(report_data) 
        return jsonify({"message": "Successfully stored in database"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)

