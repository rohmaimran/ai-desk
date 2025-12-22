"""
In-memory storage for news, categories, reviews, and contact submissions.
No database required - all data stored in memory.
"""
from typing import List, Dict, Optional
from datetime import datetime
from models import NewsItem, Review, ContactSubmission, Category

# News storage
news_storage: List[NewsItem] = []

# Categories storage - mapping category name to list of news IDs
categories_storage: Dict[str, List[str]] = {
    "Machine Learning": [],
    "Deep Learning": [],
    "Natural Language Processing": [],
    "Computer Vision": [],
    "Robotics": [],
    "AI Ethics": [],
    "Industry News": [],
    "Research & Development": [],
}

# Reviews storage
reviews_storage: List[Review] = []

# Contact submissions storage
contact_submissions: List[ContactSubmission] = []

# Category definitions
category_definitions: List[Category] = [
    Category(name="Machine Learning", slug="machine-learning", description="News about machine learning algorithms and applications"),
    Category(name="Deep Learning", slug="deep-learning", description="Neural networks and deep learning breakthroughs"),
    Category(name="Natural Language Processing", slug="natural-language-processing", description="NLP and language models"),
    Category(name="Computer Vision", slug="computer-vision", description="Image recognition and computer vision"),
    Category(name="Robotics", slug="robotics", description="AI in robotics and automation"),
    Category(name="AI Ethics", slug="ai-ethics", description="Ethics, safety, and regulation in AI"),
    Category(name="Industry News", slug="industry-news", description="AI industry updates and business news"),
    Category(name="Research & Development", slug="research-development", description="Academic research and R&D"),
]


def get_all_news() -> List[NewsItem]:
    """Get all news items."""
    return news_storage


def get_news_by_id(news_id: str) -> Optional[NewsItem]:
    """Get a specific news item by ID."""
    for item in news_storage:
        if item.id == news_id:
            return item
    return None


def get_news_by_category(category: str) -> List[NewsItem]:
    """Get news items by category."""
    news_ids = categories_storage.get(category, [])
    return [item for item in news_storage if item.id in news_ids]


def add_news_item(item: NewsItem, category: Optional[str] = None) -> None:
    """Add a news item to storage."""
    news_storage.append(item)
    if category and category in categories_storage:
        categories_storage[category].append(item.id)


def clear_news() -> None:
    """Clear all news items."""
    news_storage.clear()
    for category in categories_storage:
        categories_storage[category].clear()


def get_all_categories() -> List[Category]:
    """Get all category definitions."""
    return category_definitions


def get_all_reviews(approved_only: bool = True) -> List[Review]:
    """Get all reviews, optionally filtered by approval status."""
    if approved_only:
        return [r for r in reviews_storage if r.approved]
    return reviews_storage


def add_review(review: Review) -> None:
    """Add a review to storage."""
    reviews_storage.append(review)


def add_contact_submission(submission: ContactSubmission) -> None:
    """Add a contact submission to storage."""
    contact_submissions.append(submission)


def get_contact_submissions() -> List[ContactSubmission]:
    """Get all contact submissions."""
    return contact_submissions

