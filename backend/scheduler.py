"""
Background scheduler for updating news periodically.
"""
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from datetime import datetime
from news_agents import fetch_ai_news
from storage import clear_news, add_news_item, get_all_news, get_news_by_id


async def update_news_task():
    """Background task to fetch and update news."""
    print(f"\n{'='*80}")
    print(f"[{datetime.now()}] Starting news fetch task...")
    print(f"{'='*80}\n")
    
    try:
        new_items = await fetch_ai_news()
        
        # Only proceed if we got news items
        if not new_items:
            print(f"\n⚠ WARNING: No news items fetched. Keeping existing cached news.")
            return
        
        # Analyze what we got
        fallback_titles = [
            "OpenAI Announces New GPT-5 Model with Enhanced Reasoning",
            "Google DeepMind Achieves Breakthrough in Protein Folding",
            "Meta Releases Open-Source AI Model for Code Generation"
        ]
        
        real_items = [item for item in new_items if item.title not in fallback_titles]
        fallback_items = [item for item in new_items if item.title in fallback_titles]
        
        # IMPORTANT: Only clear old news AFTER we successfully fetched new items
        # This ensures cached news remains available while fetching
        clear_news()
        for item in new_items:
            add_news_item(item, item.category)
        
        print(f"\n{'='*80}")
        print(f"[{datetime.now()}] ✅ News update complete!")
        print(f"{'='*80}")
        print(f"Total items: {len(new_items)}")
        print(f"  ✓ Real news: {len(real_items)}")
        print(f"  ⚠ Fallback: {len(fallback_items)}")
        
        if real_items:
            sources = set(item.source for item in real_items)
            print(f"  Sources: {', '.join(sources)}")
        
        if fallback_items:
            print(f"\n⚠ WARNING: {len(fallback_items)} fallback items were used!")
            print("This means agents may not be fetching real news properly.")
        
        print(f"{'='*80}\n")
    except Exception as e:
        print(f"\n{'='*80}")
        print(f"[{datetime.now()}] ❌ ERROR updating news: {e}")
        print(f"{'='*80}\n")
        import traceback
        traceback.print_exc()


# Initialize scheduler
scheduler = AsyncIOScheduler()


def start_scheduler():
    """Start the background scheduler."""
    # Schedule news update every hour
    scheduler.add_job(
        update_news_task,
        trigger=IntervalTrigger(hours=1),
        id='update_news',
        name='Update AI news every hour',
        replace_existing=True
    )
    
    scheduler.start()
    print("Scheduler started - news will update every hour")


def stop_scheduler():
    """Stop the background scheduler."""
    scheduler.shutdown()
    print("Scheduler stopped")
