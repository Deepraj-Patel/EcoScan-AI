import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise ValueError("MONGO_URI is not set in the .env file")

client = MongoClient(MONGO_URI)
db = client['EcoScanAI']

users_collection = db['users']
history_collection = db['history']
waste_collection = db['waste']
admins = db['admins']