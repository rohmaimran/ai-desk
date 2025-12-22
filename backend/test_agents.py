"""
Test script to check if agents are fetching real news or fallback.
Run this to see detailed diagnostics.
"""
import asyncio
from news_agents import fetch_ai_news
from storage import clear_news, add_news_item, get_all_news

async def test_agents():
    print("\n" + "=" * 80)
    print("TESTING NEWS AGENTS - CHECKING FOR REAL VS FALLBACK DATA")
    print("=" * 80 + "\n")
    
    # Fetch news
    news_items = await fetch_ai_news()
    
    print("\n" + "=" * 80)
    print("RESULTS SUMMARY")
    print("=" * 80)
    print(f"Total items fetched: {len(news_items)}")
    
    # Check for fallback
    fallback_titles = [
        "OpenAI Announces New GPT-5 Model with Enhanced Reasoning",
        "Google DeepMind Achieves Breakthrough in Protein Folding",
        "Meta Releases Open-Source AI Model for Code Generation"
    ]
    
    fallback_items = [item for item in news_items if item.title in fallback_titles]
    real_items = [item for item in news_items if item.title not in fallback_titles]
    
    print(f"Real news items: {len(real_items)}")
    print(f"Fallback items: {len(fallback_items)}")
    
    if fallback_items:
        print("\n⚠ FALLBACK ITEMS DETECTED:")
        for item in fallback_items:
            print(f"  - {item.title}")
    
    if real_items:
        print("\n✓ REAL NEWS ITEMS:")
        for item in real_items[:5]:
            print(f"  - {item.title[:70]}...")
            print(f"    Source: {item.source}, Category: {item.category}")
    
    # Check sources
    sources = set(item.source for item in news_items)
    print(f"\nUnique sources: {len(sources)}")
    print(f"Sources: {', '.join(sources)}")
    
    # Check content length
    if news_items:
        avg_length = sum(len(item.content) for item in news_items) / len(news_items)
        print(f"Average content length: {int(avg_length)} characters")
        if avg_length < 500:
            print("⚠ WARNING: Average content length is low - might be fallback data")
        else:
            print("✓ Content length looks good - likely real data")
    
    print("\n" + "=" * 80)
    print("TEST COMPLETE")
    print("=" * 80 + "\n")

if __name__ == "__main__":
    asyncio.run(test_agents())

