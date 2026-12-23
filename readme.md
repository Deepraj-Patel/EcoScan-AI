# EcoScan AI — Smart Waste Classification & Reporting System

EcoScan AI is a full-stack AI web application that helps users identify waste items, check recyclability, and report uncollected waste with GPS coordinates for municipal resolution.

## Key Features
- **AI Waste Analysis:** Upload an image of any waste item to identify the material (Plastic, Paper, Metal, Glass, Food, Cloth), recyclability status, and get a brief recycling tip powered by Google Gemini API.
- **WestFinder (GPS Waste Reporting):** Report uncollected garbage with live location coordinates and image proof (stored on Cloudinary).
- **City-Wise Admin Dashboard:** Admins can filter reported waste by city, track status, and upload "after-collection" photo proof with location verification.
- **Scan History & Auth:** JWT-based user authentication, bcrypt password hashing, and personal scan history tracking.

## Screenshots

### AI Waste Analysis
![AI Waste Analysis](screenshots/waste-description.png)

### WestFinder (GPS Waste Reporting)
![WestFinder Page](screenshots/upload-waste.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

## Tech Stack
- **Frontend:** React.js
- **Backend:** Python, Flask, Flask-CORS, Flask-Bcrypt, PyJWT
- **AI / Vision:** Google Gemini API
- **Database:** MongoDB
- **Storage:** Cloudinary

## Project Structure
```text
EcoScanAI/
├── backend/
│   ├── app.py
│   ├── config.py
│   └── database.py
└── frontend/
    ├── public/
    └── src/