import os
import datetime
import os
import re
from flask.cli import load_dotenv
import jwt
from flask import Flask, request, jsonify
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from bson.objectid import ObjectId
import cloudinary
import cloudinary.uploader
from cloudinary.uploader import destroy
import google.generativeai as genai
load_dotenv()

# Local imports
import config
from database import users_collection, history_collection, waste_collection, db
from google.generativeai.types import HarmCategory, HarmBlockThreshold

app = Flask(__name__)
CORS(app)
bcrypt = Bcrypt(app)

app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-only-fallback-key')

# Gemini API Setup
genai.configure(api_key=config.GEMINI_API_KEY)



# Safety Settings
safety_settings = {
    HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
}




#  ADMIN LOGIN 

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    try:
        data = request.json
        username = data.get('username')
        password = data.get('password')

        admin = db.admins.find_one({"username": username})

        if admin and admin['password'] == password:
            return jsonify({
                "message": "Admin Login Successful",
                "role": "admin",
                "username": admin['username'],
                "city": admin['city']
            }), 200
        
        return jsonify({"error": "Invalid Admin Credentials"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# PUBLIC USER LOGIN

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    user = users_collection.find_one({"email": email})
    if user and bcrypt.check_password_hash(user['password'], password):
        token = jwt.encode({
            'user_id': str(user['_id']),
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        
        return jsonify({
            "token": token,
            "username": user['username'],
            "user_id": str(user['_id']),
            "role": user.get('role', 'user')
        }), 200
        
    return jsonify({"message": "Invalid Credentials"}), 401


# 3. ADMIN WASTE DETAILS (With City Filter)


@app.route('/api/admin/waste-details', methods=['GET'])
def get_waste_details():
    try:
        admin_city = request.args.get('city')
        query = {}

        if admin_city and admin_city != 'undefined':
          
            query = {"city": re.compile(f"^{admin_city}$", re.I)}

        all_reports = list(waste_collection.find(query).sort("date", -1)) 
        
        for report in all_reports:
            report['_id'] = str(report['_id'])
            
        return jsonify(all_reports), 200
    except Exception as e:
        print("CRITICAL ERROR IN ADMIN ROUTE:", str(e)) 
        return jsonify({"message": "Backend Error", "details": str(e)}), 500


# 4. PREDICT ROUTE (Model'gemini-3-flash-preview')

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        file = request.files['file']
        user_id = request.form.get('user_id')

        upload_result = cloudinary.uploader.upload(file)
        image_url = upload_result['secure_url']

       
        model = genai.GenerativeModel('gemini-3-flash-preview') 
        
        file.seek(0)
        img_data = file.read()
        
        prompt = "Analyze this waste item. Identify material (Plastic, Paper, Metal, Glass, Food, cloth). Tell if it is recyclable or disposable and give 1 brief recycling tip."
        
        response = model.generate_content([
            prompt,
            {'mime_type': file.mimetype or 'image/jpeg', 'data': img_data}
        ], safety_settings=safety_settings)
        
        analysis_text = response.text

        history_entry = {
            "user_id": user_id,
            "image_url": image_url,
            "analysis": analysis_text,
            "date": datetime.datetime.now()
        }
        history_collection.insert_one(history_entry)

        return jsonify({"analysis": analysis_text, "image_url": image_url, "message": "Analysis completed"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

#(History & Report Waste) ---

@app.route('/api/history/<user_id>', methods=['GET'])
def get_history(user_id):
    history = list(history_collection.find({"user_id": user_id}).sort("date", -1))
    for item in history:
        item['_id'] = str(item['_id'])
    return jsonify(history)

@app.route('/api/delete_history/<history_id>', methods=['DELETE'])
def delete_history(history_id):
    try:
        item = history_collection.find_one({"_id": ObjectId(history_id)})
        if item:
            image_url = item.get('image_url')
            if image_url:
                public_id = image_url.split('/')[-1].split('.')[0]
                destroy(public_id)
            history_collection.delete_one({"_id": ObjectId(history_id)})
            return jsonify({"message": "History deleted"}), 200
        return jsonify({"message": "Item not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/report_waste', methods=['POST'])
def report_waste():
    try:
        file = request.files.get('file')
        user_id = request.form.get('user_id')
        username = request.form.get('username')
        lat = request.form.get('latitude')
        lng = request.form.get('longitude')
        city = request.form.get('city')

        if not city: return jsonify({"error": "City name is required"}), 400
        if not file: return jsonify({"error": "No file uploaded"}), 400

        upload_result = cloudinary.uploader.upload(file)
        image_url = upload_result['secure_url']

        report_data = {
            "user_id": user_id,
            "username": username,
            "city": city,
            "image_url": image_url,
            "location": {"latitude": lat, "longitude": lng},
            "date": datetime.datetime.now(),
            "status": False,
            "collect_image_url": None,
            "collect_location": None
        }
        waste_collection.insert_one(report_data) 
        return jsonify({"message": "Waste reported successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/delete_report/<report_id>', methods=['DELETE'])
def delete_report(report_id):
    try:
        item = waste_collection.find_one({"_id": ObjectId(report_id)})
        if item:
            image_url = item.get('image_url')
            if image_url:
                public_id = image_url.split('/')[-1].split('.')[0]
                destroy(public_id)
            waste_collection.delete_one({"_id": ObjectId(report_id)})
            return jsonify({"message": "Success"}), 200
        return jsonify({"message": "Not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.json or {}
        required_fields = ['username', 'email', 'city', 'mobile', 'password']
        for field in required_fields:
            if not data.get(field):
                return jsonify({"error": f"{field} is required"}), 400

        if users_collection.find_one({"email": data['email']}):
            return jsonify({"message": "User already exists"}), 400

        hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
        users_collection.insert_one({
            "username": data['username'],
            "email": data['email'],
            "city": data['city'],
            "mobile": data['mobile'],
            "role": "user",
            "password": hashed_password
        })
        return jsonify({"message": "User registered"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/admin/resolve-waste/<report_id>', methods=['PUT'])
def resolve_waste(report_id):
    try:
        file = request.files.get('file')
        lat = request.form.get('lat')
        lng = request.form.get('lng')

        if not file or not lat or not lng:
            return jsonify({"error": "Image, latitude, and longitude are required"}), 400

        upload_result = cloudinary.uploader.upload(file)
        collect_image_url = upload_result['secure_url']

        waste_collection.update_one(
            {"_id": ObjectId(report_id)},
            {
                "$set": {
                    "status": True,
                    "collect_image_url": collect_image_url,
                    "collect_location": {"latitude": float(lat), "longitude": float(lng)}
                }
            }
        )
        return jsonify({"message": "Waste collection updated!"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    debug_mode = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    app.run(host='0.0.0.0', port=5000, debug=debug_mode, use_reloader=False)