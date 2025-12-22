"""
FastAPI backend for AI News website.
Provides endpoints for fetching AI news.
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from typing import List

from models import NewsItem, Review, ContactSubmission, Category
from scheduler import start_scheduler, stop_scheduler, update_news_task
from storage import (
    get_all_news, get_news_by_id, get_news_by_category,
    get_all_categories, get_all_reviews, add_review,
    add_contact_submission, get_contact_submissions
)
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import hashlib

# Load environment variables
load_dotenv()

# Apply nest_asyncio to allow nested event loops (crucial for agent runners)
import nest_asyncio
nest_asyncio.apply()

# Verify OpenAI API key is set
if not os.getenv("OPENAI_API_KEY"):
    print("WARNING: OPENAI_API_KEY not set in environment variables")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events."""
    # Startup
    print("Starting AI News Backend...")
    
    # Fetch initial news
    import asyncio
    # Start background scheduler
    start_scheduler()
    
    # Fetch initial news in background (non-blocking)
    print("Triggering initial news fetch (background)...")
    asyncio.create_task(update_news_task())
    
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
        "status": "running",
        "endpoints": {
            "GET /news": "Get all news items",
            "GET /news/{id}": "Get a specific news item by ID",
            "GET /news/category/{category}": "Get news by category",
            "GET /news/status": "Get news status information",
            "GET /categories": "Get all categories",
            "GET /reviews": "Get all reviews",
            "POST /reviews": "Submit a review",
            "POST /contact": "Submit contact form",
            "GET /about": "Get about page content"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint - returns immediately."""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "news_count": len(get_all_news())
    }


@app.get("/news", response_model=List[NewsItem])
async def get_news(background_tasks: BackgroundTasks):
    """
    Get all AI news items.
    
    Returns:
        List of NewsItem objects. Always returns cached news if available.
        Only returns empty list if no cached news exists.
    """
    # Get news items - this is a simple in-memory lookup, should be instant
    news_items = get_all_news()
    
    # Always return cached news if available
    if news_items:
        # If we have cached news, return it immediately
        # DON'T trigger background refresh here - let the scheduler handle it
        # This prevents clearing news while user is viewing it
        return news_items
    
    # Only if no cached news exists, trigger background fetch and return empty
    # This prevents timeout issues - backend returns immediately
    if not news_items:
        # Trigger background refresh but don't wait for it
        # This runs asynchronously and won't block the response
        background_tasks.add_task(update_news_task)
        return []  # Return empty list immediately - no blocking
    
    # Return cached news immediately
    return news_items


@app.get("/news/diagnostics")
async def get_news_diagnostics():
    """
    Get detailed diagnostics about current news items.
    Shows whether news is real or fallback, and agent statistics.
    
    Returns:
        Detailed diagnostics including source breakdown and data type
    """
    news_items = get_all_news()
    
    # Check for fallback indicators
    fallback_titles = [
        "OpenAI Announces New GPT-5 Model with Enhanced Reasoning",
        "Google DeepMind Achieves Breakthrough in Protein Folding",
        "Meta Releases Open-Source AI Model for Code Generation"
    ]
    
    has_fallback = any(item.title in fallback_titles for item in news_items)
    
    # Analyze sources
    sources = {}
    for item in news_items:
        source = item.source
        if source not in sources:
            sources[source] = []
        sources[source].append({
            "id": item.id,
            "title": item.title[:60] + "..." if len(item.title) > 60 else item.title,
            "category": item.category
        })
    
    # Check content length (real articles are longer)
    avg_content_length = sum(len(item.content) for item in news_items) / len(news_items) if news_items else 0
    
    # Get latest news timestamp
    latest_timestamp = None
    if news_items:
        latest_timestamp = max(
            (item.published_date.isoformat() if item.published_date else datetime.now().isoformat())
            for item in news_items
        )
    
    # Determine data type
    likely_real_data = len(news_items) > 3 and not has_fallback and avg_content_length > 500
    
    return {
        "total_items": len(news_items),
        "data_type": "REAL" if likely_real_data else ("FALLBACK" if has_fallback else "MIXED"),
        "has_fallback_data": has_fallback,
        "likely_real_data": likely_real_data,
        "average_content_length": int(avg_content_length),
        "sources_breakdown": {
            source: {
                "count": len(items),
                "items": items
            }
            for source, items in sources.items()
        },
        "source_count": len(sources),
        "sources": list(sources.keys()),
        "latest_timestamp": latest_timestamp,
        "fallback_detected": has_fallback,
        "real_news_count": len([item for item in news_items if item.title not in fallback_titles]),
        "fallback_news_count": len([item for item in news_items if item.title in fallback_titles])
    }


@app.get("/news/status")
async def get_news_status():
    """
    Get status information about current news items.
    Helps determine if real data or fallback data is being used.
    Used by frontend to poll for news updates.
    
    Returns:
        Status information including count, sources, and data type
    """
    news_items = get_all_news()
    
    # Check for fallback indicators
    fallback_titles = [
        "OpenAI Announces New GPT-5 Model with Enhanced Reasoning",
        "Google DeepMind Achieves Breakthrough in Protein Folding",
        "Meta Releases Open-Source AI Model for Code Generation"
    ]
    
    has_fallback = any(item.title in fallback_titles for item in news_items)
    
    # Get unique sources
    sources = list(set(item.source for item in news_items))
    
    # Check content length (real articles are longer)
    avg_content_length = sum(len(item.content) for item in news_items) / len(news_items) if news_items else 0
    
    # Get latest news timestamp (for change detection)
    latest_timestamp = None
    if news_items:
        latest_timestamp = max(
            (item.published_date.isoformat() if item.published_date else datetime.now().isoformat())
            for item in news_items
        )
    
    return {
        "total_items": len(news_items),
        "sources": sources,
        "source_count": len(sources),
        "has_fallback_data": has_fallback,
        "likely_real_data": len(news_items) > 3 and not has_fallback and avg_content_length > 500,
        "average_content_length": int(avg_content_length),
        "latest_timestamp": latest_timestamp,
        "items": [
            {
                "id": item.id,
                "title": item.title[:50] + "..." if len(item.title) > 50 else item.title,
                "source": item.source,
                "category": item.category,
                "content_length": len(item.content)
            }
            for item in news_items[:10]
        ]
    }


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
async def refresh_news(background_tasks: BackgroundTasks):
    """
    Manually trigger a news refresh in the background.
    
    Returns:
        Message indicating refresh started
    """
    # Check current news count before refresh
    current_news = get_all_news()
    current_count = len(current_news)
    
    # Trigger background refresh
    background_tasks.add_task(update_news_task)
    
    return {
        "message": "News refresh started in background",
        "status": "processing",
        "current_news_count": current_count,
        "note": "News will be available shortly. Poll /news/status to check progress."
    }


@app.get("/news/category/{category}", response_model=List[NewsItem])
async def get_news_by_category_endpoint(category: str):
    """
    Get news items by category.
    
    Args:
        category: The category name
    
    Returns:
        List of NewsItem objects in the category
    """
    news_items = get_news_by_category(category)
    return news_items


@app.get("/categories", response_model=List[Category])
async def get_categories():
    """
    Get all available categories.
    
    Returns:
        List of Category objects
    """
    return get_all_categories()


# Review endpoints
class ReviewCreate(BaseModel):
    name: str
    email: str
    rating: int
    comment: str


@app.get("/reviews", response_model=List[Review])
async def get_reviews(approved_only: bool = True):
    """
    Get all reviews.
    
    Args:
        approved_only: Only return approved reviews
    
    Returns:
        List of Review objects
    """
    return get_all_reviews(approved_only=approved_only)


@app.post("/reviews", response_model=Review)
async def create_review(review_data: ReviewCreate):
    """
    Submit a new review.
    
    Args:
        review_data: Review data
    
    Returns:
        Created Review object
    """
    review_id = hashlib.md5(f"{review_data.email}{datetime.now()}".encode()).hexdigest()[:12]
    
    review = Review(
        id=review_id,
        name=review_data.name,
        email=review_data.email,
        rating=review_data.rating,
        comment=review_data.comment,
        created_at=datetime.now(),
        approved=False  # Auto-approve for now, can add moderation later
    )
    
    add_review(review)
    return review


# Contact endpoints
class ContactCreate(BaseModel):
    name: str
    email: str
    subject: Optional[str] = None
    message: str


@app.post("/contact", response_model=ContactSubmission)
async def submit_contact(contact_data: ContactCreate):
    """
    Submit a contact form.
    
    Args:
        contact_data: Contact form data
    
    Returns:
        Created ContactSubmission object
    """
    submission_id = hashlib.md5(f"{contact_data.email}{datetime.now()}".encode()).hexdigest()[:12]
    
    submission = ContactSubmission(
        id=submission_id,
        name=contact_data.name,
        email=contact_data.email,
        subject=contact_data.subject,
        message=contact_data.message,
        created_at=datetime.now(),
        responded=False
    )
    
    add_contact_submission(submission)
    return submission


@app.get("/about")
async def get_about():
    """
    Get about page content.
    
    Returns:
        About page information
    """
    return {
        "title": "About AI News Hub",
        "description": "AI News Hub is a comprehensive platform for the latest artificial intelligence news, breakthroughs, and developments.",
        "mission": "Our mission is to keep you informed about the rapidly evolving world of AI technology with authentic, verified, and comprehensive news coverage.",
        "technology": "Powered by OpenAI Agents, Next.js, and modern web technologies.",
        "features": [
            "Real-time AI news aggregation from multiple sources",
            "Content verification and fact-checking",
            "Comprehensive article coverage",
            "SEO-optimized content",
            "Category-based organization"
        ]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
