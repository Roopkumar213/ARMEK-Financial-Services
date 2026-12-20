# main.py
import logging
import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Dict, Any, Optional

from orchestrator import MasterAgent
from models import SessionState, CustomerProfile

# ---------- Setup ----------
logging.basicConfig(level=logging.INFO)
app = FastAPI(title="ARMEK Agentic Loan Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("generated_letters", exist_ok=True)
app.mount("/generated_letters", StaticFiles(directory="generated_letters"), name="generated_letters")

@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "db_initialized": db.client is not None,
        "db_error": db.last_error,
    }

# ---------- Singleton Agents ----------
master_agent = MasterAgent()
SESSIONS: Dict[str, SessionState] = {}

# ---------- API Models ----------
class ChatRequest(BaseModel):
    session_id: str
    message: str
    email: Optional[str] = None # Added for persistence binding

class ChatResponse(BaseModel):
    reply: str
    ui_action: Optional[str] = None
    data: Optional[Dict[str, Any]] = None

# ---------- Endpoints ----------
from database import db

@app.on_event("startup")
async def startup_db():
    db.connect()

class LoginRequest(BaseModel):
    email: str
    password: str

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

@app.post("/auth/signup")
async def signup(req: SignupRequest):
    user_id = await db.create_user(req.dict())
    if not user_id:
        return {"success": False, "message": "Email already exists"}
    return {"success": True, "user": {"name": req.name, "email": req.email}}

@app.post("/auth/login")
async def login(req: LoginRequest):
    user = await db.get_user(req.email)
    if not user or user.get("password") != req.password:
        return {"success": False, "message": "Invalid credentials"}
    
    # Restore State if exists
    active_loan = user.get("active_loan")
    if active_loan:
        # Re-hydrate memory
        sid = active_loan["session_id"]
        SESSIONS[sid] = SessionState(**active_loan)
        return {
            "success": True, 
            "user": {"name": user["name"], "email": user["email"]},
            "restored_state": active_loan
        }

    return {"success": True, "user": {"name": user["name"], "email": user["email"]}}

@app.get("/state/{email}")
async def get_state_by_email(email: str):
    user = await db.get_user(email)
    if user and user.get("active_loan"):
        return {"success": True, "state": user["active_loan"]}
    return {"success": False}

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    # 1. Retrieve or Create Session
    if req.session_id not in SESSIONS:
        # If not in memory (restart case), try to verify if it matches valid active loan? 
        # For now, just create new.
        SESSIONS[req.session_id] = SessionState(session_id=req.session_id)
    
    session = SESSIONS[req.session_id]
    
    # 2. Run Master Agent
    result = master_agent.run_step(session, req.message)
    
    # 3. Handle UI Actions (Reset, etc)
    if result.get("ui_action") == "RESET_UI":
        SESSIONS[req.session_id] = SessionState(session_id=req.session_id) # Hard reset
    
    # 4. PERSIST STATE (If email linked)
    if req.email:
        # Convert Pydantic to dict
        state_dict = session.dict()
        await db.save_loan_state(req.email, state_dict)

    # 5. Return Response
    return ChatResponse(
        reply=result.get("reply", ""),
        ui_action=result.get("ui_action"),
        data=result.get("data")
    )

@app.get("/session/{session_id}")
async def get_session_state(session_id: str):
    """Debug endpoint to see the Agent's brain."""
    if session_id not in SESSIONS:
        return {"error": "Session not found"}
    return SESSIONS[session_id].dict()

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
