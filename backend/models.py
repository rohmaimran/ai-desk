from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


class NewsItem(BaseModel):
    """Model for a news item."""
    id: str
    title: str
    link: str
    thumbnail: Optional[str] = None
    summary: str
    content: str  # Detailed article content
    source: str
    category: Optional[str] = None  # Category assignment
    # SEO fields
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_image: Optional[str] = None
    # Additional fields
    published_date: Optional[datetime] = None
    scraped_content: Optional[str] = None  # Original content before rewriting


class Review(BaseModel):
    """Model for customer review."""
    id: str
    name: str
    email: str
    rating: int  # 1-5 stars
    comment: str
    created_at: datetime
    approved: bool = False  # For moderation


class ContactSubmission(BaseModel):
    """Model for contact form submission."""
    id: str
    name: str
    email: str
    subject: Optional[str] = None
    message: str
    created_at: datetime
    responded: bool = False


class Category(BaseModel):
    """Model for news category."""
    name: str
    slug: str
    description: Optional[str] = None
