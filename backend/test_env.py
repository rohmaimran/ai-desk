from dotenv import load_dotenv
import os

print("--- ENV TEST START ---")
print(f"CWD: {os.getcwd()}")
print(f"Before load_dotenv: {os.getenv('OPENAI_API_KEY')}")

load_dotenv(override=True)

key = os.getenv('OPENAI_API_KEY')
print(f"After load_dotenv: {key}")

with open(".env", "r") as f:
    print(f"Actual file content: {f.read()}")
print("--- ENV TEST END ---")
