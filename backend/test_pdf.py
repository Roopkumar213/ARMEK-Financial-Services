from workers import DocumentAgent
import os

def test_pdf():
    print("Testing Professional PDF Generation...")
    agent = DocumentAgent()
    
    # Test Data
    name = "Ravi Kumar"
    amount = 500000
    tenure = 24
    
    print(f"Generating for {name}, Amount: {amount}...")
    
    try:
        response = agent.generate_sanction_letter(name, amount, tenure)
        if response.success:
            print(f"✅ Success! File generated at: {response.data['url']}")
            # Check if file exists
            path = response.data['url'].lstrip('/')
            if os.path.exists(path):
                 print(f"✅ File verified on disk: {path}")
            else:
                 print(f"❌ File not found on disk: {path}")
        else:
            print(f"❌ Failed: {response.error_message}")
    except Exception as e:
        print(f"❌ Crash: {e}")

if __name__ == "__main__":
    test_pdf()
