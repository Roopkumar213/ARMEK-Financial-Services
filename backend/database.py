import os
import logging
from motor.motor_asyncio import AsyncIOMotorClient

# REAL PROD DB (Env var overrides fallback)
MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb+srv://roopkumar3244_db_user:pg3Qq1hp1xLzxKOP@cluster0.aohu7fr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0",
)
DB_NAME = os.getenv("DB_NAME", "rovexa_db")

class Database:
    client: AsyncIOMotorClient = None
    last_error: str = None

    def connect(self):
        try:
            logging.info("🌍 Connecting to MongoDB Atlas...")
            uri = os.getenv(
                "MONGO_URI",
                "mongodb+srv://roopkumar3244_db_user:pg3Qq1hp1xLzxKOP@cluster0.aohu7fr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0",
            ).strip().strip('"').strip("'")
            self.client = AsyncIOMotorClient(uri, serverSelectionTimeoutMS=10000)
            self.last_error = None
            logging.info("✅ MongoDB Client Initialized")
        except Exception as e:
            logging.error(f"❌ Failed to connect to MongoDB: {e}")
            self.last_error = str(e)
            self.client = None

    def get_db(self):
        if not self.client:
            self.connect()
        return self.client[DB_NAME] if self.client else None
    
    async def create_user(self, user_data: dict):
        if not self.client: 
            logging.error("❌ DB Client not ready")
            return None
        
        try:
            db = self.get_db()
            existing = await db.users.find_one({"email": user_data["email"]})
            if existing:
                return None # Exists
            
            result = await db.users.insert_one(user_data)
            logging.info(f"👤 Created User: {user_data['email']}")
            return str(result.inserted_id)
        except Exception as e:
            logging.error(f"Error creating user: {e}")
            return None

    async def get_user(self, email: str):
        if not self.client: return None
        try:
            db = self.get_db()
            return await db.users.find_one({"email": email})
        except Exception as e:
            logging.error(f"Error fetching user: {e}")
            return None

    async def save_loan_state(self, email: str, session_data: dict):
        if not self.client: return
        try:
            db = self.get_db()
            await db.users.update_one(
                {"email": email},
                {"$set": {"active_loan": session_data}},
                upsert=True
            )
            logging.info(f"💾 Saved loan state for {email}")
        except Exception as e:
            logging.error(f"Error saving loan state: {e}")

db = Database()
