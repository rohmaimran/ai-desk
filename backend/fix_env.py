import os

file_path = ".env"
try:
    with open(file_path, "r", encoding="utf-8-sig") as f:
        content = f.read()
        
    # Python's utf-8-sig handles BOM removal automatically on read
    # verify logic
    print(f"Read content length: {len(content)}")
    if "OPENAI_API_KEY" not in content:
        print("Error: Could not find key in content")
    else:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        print("Successfully wrote .env without BOM")
        
except Exception as e:
    print(f"Error: {e}")
