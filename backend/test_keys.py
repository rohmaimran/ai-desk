from dotenv import load_dotenv
import os
from openai import OpenAI

load_dotenv(override=True)
api_key = os.getenv("OPENAI_API_KEY")
print(f"Loaded Key: {api_key[:10]}...{api_key[-4:] if api_key else 'None'}")

if not api_key:
    print("No API Key found!")
    exit(1)

client = OpenAI(api_key=api_key)

try:
    print("Testing API...")
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": "Hello"}],
        max_tokens=5
    )
    print("Success!")
    print(response.choices[0].message.content)
except Exception as e:
    print(f"Error: {e}")
