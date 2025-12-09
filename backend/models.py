from pydantic import BaseModel
from typing import Optional


class NewsItem(BaseModel):
    """Model for a news item."""
    id: str
    title: str
    link: str
    thumbnail: Optional[str] = None
    summary: str
    content: str  # Detailed article content
    source: str
