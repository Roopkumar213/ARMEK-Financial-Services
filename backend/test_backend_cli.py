import requests
import json
import uuid
import time
import sys

URL = "http://localhost:8000/chat"
SESSION_ID = str(uuid.uuid4())

def test_start_application():
    print(f"Testing Backend Connection on {URL}...")
    
    # 1. Start Application Payload
    # Using the exact prompt that caused issues before
    payload = {
        "session_id": SESSION_ID,
        "message": "Start Application. My name is ConsoleUser. My PAN is ABCDE1234F. My monthly income is 50000. I want a loan of 100000 for 12 months."
    }
    
    try:
        print(f"Sending Payload: {json.dumps(payload, indent=2)}")
        response = requests.post(URL, json=payload, timeout=30)
        
        print(f"\nStatus Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("\nResponse Data:")
            print(json.dumps(data, indent=2))
            
            # Validation
            if data.get("data", {}).get("state", {}).get("eligibility_run") is True:
                print("\n✅ SUCCESS: Eligibility Run flag is TRUE.")
            else:
                print("\n⚠️ WARNING: Eligibility flag is missing or False (might be in 'Processing' generic state).")
                
            history = data.get("data", {}).get("state", {}).get("conversation_history", [])
            print(f"\nConversation History ({len(history)} items):")
            for msg in history:
                print(f"- [{msg['role']}]: {msg['content']}")
            
            if len(history) > 0:
                print("\n✅ SUCCESS: Conversation History is populated.")
            else:
                print("\n❌ FAILED: Conversation History is still EMPTY.")
                
        else:
            print(f"\n❌ FAILED. Response: {response.text}")
            
    except Exception as e:
        print(f"\n❌ EXCEPTION: {e}")

if __name__ == "__main__":
    time.sleep(5) # Wait for server to boot
    test_start_application()
