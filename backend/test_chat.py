import requests
import json
import uuid
import time

BACKEND_URL = "http://localhost:8000/chat"
SESSION_ID = str(uuid.uuid4())

def test_chat():
    print("1. Starting Application (Automated Flow)...")
    payload_start = {
        "session_id": SESSION_ID,
        "message": "Start Application. My name is TestUser. My PAN is ABCDE1234F. My monthly income is 50000. I want a loan of 100000 for 12 months."
    }
    requests.post(BACKEND_URL, json=payload_start)
    print("   Application Processed.")
    
    print("\n2. Waiting for Rate Limit (10s)...")
    time.sleep(10)
    
    print("\n3. Sending Follow-up Question...")
    user_q = "What is the interest rate on this loan?"
    print(f"   User: {user_q}")
    
    payload_chat = {
        "session_id": SESSION_ID,
        "message": user_q
    }
    
    response = requests.post(BACKEND_URL, json=payload_chat)
    if response.status_code == 200:
        data = response.json()
        print(f"   System: {data['reply']}")
        if "rate" in data['reply'].lower() or "interest" in data['reply'].lower() or "12" in data['reply']:
             print("   ✅ Reply seems relevant.")
        else:
             print("   ⚠️ Reply might be generic.")
    else:
        print(f"   ❌ Error: {response.status_code}")

if __name__ == "__main__":
    test_chat()
