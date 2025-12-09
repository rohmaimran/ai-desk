"""
FastAPI backend for AI News website.
Provides endpoints for fetching AI news.
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from typing import List

from models import NewsItem
from scheduler import start_scheduler, stop_scheduler, get_all_news, get_news_by_id, update_news_task

# Load environment variables
load_dotenv()

# Verify OpenAI API key is set
if not os.getenv("OPENAI_API_KEY"):
    print("WARNING: OPENAI_API_KEY not set in environment variables")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events."""
    # Startup
    print("Starting AI News Backend...")
    
    # Fetch initial news
    print("Fetching initial news...")
    await update_news_task()
    
    # Start background scheduler
    start_scheduler()
    
    yield
    
    # Shutdown
    print("Shutting down...")
    stop_scheduler()


# Create FastAPI app
app = FastAPI(
    title="AI News API",
    description="API for fetching the latest AI news using OpenAI agents",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "AI News API",
        "version": "1.0.0",
        "endpoints": {
            "GET /news": "Get all news items",
            "GET /news/{id}": "Get a specific news item by ID"
        }
    }


@app.get("/news", response_model=List[NewsItem])
async def get_news():
    """
    Get all AI news items.
    
    Returns:
        List of NewsItem objects
    """
    news_items = get_all_news()
    
    if not news_items:
        # If no news in storage, fetch immediately
        await update_news_task()
        news_items = get_all_news()
    
    return news_items


@app.get("/news/{news_id}", response_model=NewsItem)
async def get_single_news(news_id: str):
    """
    Get a specific news item by ID.
    
    Args:
        news_id: The ID of the news item
    
    Returns:
        NewsItem object
    
    Raises:
        HTTPException: If news item not found
    """
    news_item = get_news_by_id(news_id)
    
    if not news_item:
        raise HTTPException(status_code=404, detail=f"News item with ID {news_id} not found")
    
    return news_item


@app.post("/news/refresh")
async def refresh_news():
    """
    Manually trigger a news refresh.
    
    Returns:
        Success message with count of news items
    """
    await update_news_task()
    news_items = get_all_news()
    
    return {
        "message": "News refreshed successfully",
        "count": len(news_items)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
