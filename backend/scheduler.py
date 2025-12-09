"""
Background scheduler for updating news periodically.
"""
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from datetime import datetime
from typing import List
from models import NewsItem
from news_agents import fetch_ai_news


# In-memory storage for news items
news_storage: List[NewsItem] = []


async def update_news_task():
    """Background task to fetch and update news."""
    global news_storage
    print(f"[{datetime.now()}] Fetching latest AI news...")
    
    try:
        new_items = await fetch_ai_news()
        news_storage = new_items
        print(f"[{datetime.now()}] Successfully updated {len(new_items)} news items")
    except Exception as e:
        print(f"[{datetime.now()}] Error updating news: {e}")


def get_all_news() -> List[NewsItem]:
    """Get all news items from storage."""
    return news_storage


def get_news_by_id(news_id: str) -> NewsItem | None:
    """Get a specific news item by ID."""
    for item in news_storage:
        if item.id == news_id:
            return item
    return None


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
