from pymongo import MongoClient
client = MongoClient("mongodb+srv://deepraj:deepraj123@ecoscanai.h6m0b8v.mongodb.net/")
db = client['EcoScanAI']
users_collection = db['users']
history_collection = db['history']
waste_collection = db['waste']