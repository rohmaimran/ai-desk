import asyncio
import os
from dotenv import load_dotenv

load_dotenv()

async def debug():
    print("Starting debug...")
    try:
        from news_agents import fetch_ai_news
        print("Imported fetch_ai_news")
        
        items = await fetch_ai_news()
        print(f"Fetched {len(items)} items")
        for item in items:
            print(f"- {item.title}")
            
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug())
