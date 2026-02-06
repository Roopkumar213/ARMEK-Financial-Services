import requests
import json
import uuid
import time
import sys

# Configuration
BACKEND_URL = "http://localhost:8000/chat"
SESSION_ID = str(uuid.uuid4())

# Colors for terminal output
class Colors:
    HEADER = '\033[95m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    GREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_banner():
    print(f"{Colors.HEADER}{Colors.BOLD}")
    print("="*60)
    print("   ARMEK FINANCIAL SERVICES - CLI LOAN SIMULATOR")
    print("="*60)
    print(f"{Colors.ENDC}")

def simulate_application():
    print_banner()
    print(f"{Colors.BLUE}Values:{Colors.ENDC}")
    print(f"Server: {BACKEND_URL}")
    print(f"Session: {SESSION_ID}")
    
    # 1. Define the inputs (The "Mega Prompt")
    user_prompt = "Start Application. My name is ConsoleUser. My PAN is ABCDE1234F. My monthly income is 50000. I want a loan of 100000 for 12 months."
    
    print(f"\n{Colors.BOLD}INPUT >>{Colors.ENDC} {user_prompt}")
    
    payload = {
        "session_id": SESSION_ID,
        "message": user_prompt
    }
    
    start_time = time.time()
    
    with open("sim_result.txt", "w", encoding="utf-8") as f:
        f.write("SIMULATION RESULT\n")
        f.write("="*20 + "\n")
        
        try:
            print(f"\n{Colors.CYAN}Sending request to backend...{Colors.ENDC}")
            response = requests.post(BACKEND_URL, json=payload, timeout=60)
            duration = time.time() - start_time
            
            # Debug: Write raw content
            f.write(f"RAW RESPONSE: {response.text}\n\n")
            
            if response.status_code == 200:
                data = response.json()
                state = data.get("data", {}).get("state", {})
                history = state.get("conversation_history", [])
                
                print(f"\n{Colors.GREEN}✔ SUCCESS ({duration:.2f}s){Colors.ENDC}\n")
                f.write(f"SUCCESS ({duration:.2f}s)\n\n")
                
                print(f"{Colors.BOLD}--- LIVE SYSTEM FEED ---{Colors.ENDC}")
                for msg in history:
                    role = msg['role'].upper()
                    content = msg['content']
                    line = f"[{role}] {content}"
                    print(line)
                    f.write(line + "\n")
                
                print(f"\n{Colors.BOLD}--- FINAL STATUS ---{Colors.ENDC}")
                stage = state.get("stage", "UNKNOWN")
                print(f"Stage: {Colors.BOLD}{stage}{Colors.ENDC}")
                f.write(f"\nStage: {stage}\n")
                
                if state.get("sanction_url"):
                    print(f"Outcome: {Colors.GREEN}APPROVED 🎉{Colors.ENDC}")
                    print(f"Sanction Letter: http://localhost:8000{state['sanction_url']}")
                    f.write(f"Outcome: APPROVED\nSanction Letter: {state['sanction_url']}\n")
                elif stage == "REJECTED":
                    reason = data.get("data", {}).get("reason", "Unknown")
                    print(f"Outcome: {Colors.FAIL}REJECTED ❌{Colors.ENDC}")
                    f.write(f"Outcome: REJECTED\nReason: {reason}\n")
                else:
                    print(f"Outcome: {Colors.WARNING}IN PROGRESS ⏳{Colors.ENDC}")
                    f.write("Outcome: IN PROGRESS\n")
                    
            else:
                print(f"\n{Colors.FAIL}✘ SERVER ERROR {response.status_code}{Colors.ENDC}")
                f.write(f"SERVER ERROR {response.status_code}\n{response.text}\n")

        except Exception as e:
            print(f"\n{Colors.FAIL}✘ ERROR: {e}{Colors.ENDC}")
            f.write(f"ERROR: {e}\n")

if __name__ == "__main__":
    simulate_application()
