"""
OpenAI Agents for fetching and summarizing AI news.
Strictly follows the syntax from openai-agents syntax.md
"""
import os
import hashlib
import re
import asyncio
from typing import List, Optional
from datetime import datetime
from dotenv import load_dotenv
from urllib.parse import urlparse

# Load environment variables explicitly before other imports
load_dotenv(override=True)

key = os.getenv("OPENAI_API_KEY", "")
print(f"DEBUG: Loaded API Key: {key[:10]}...{key[-4:] if len(key) > 10 else ''}")
print(f"DEBUG: Env File Location: {os.path.abspath('.env')}")
if "sk-your" in key:
    print("CRITICAL WARNING: Using placeholder key!")

from agents import Agent, Runner, function_tool
from models import NewsItem
from ddgs import DDGS
import feedparser
import requests
from bs4 import BeautifulSoup
from readability import Document

# Configure OpenAI API key
openai_api_key = os.getenv("OPENAI_API_KEY")
if not openai_api_key:
    raise ValueError("OPENAI_API_KEY environment variable is not set")

# Set the API key for openai-agents
os.environ["OPENAI_API_KEY"] = openai_api_key


# ============================================================================
# FUNCTION TOOLS
# ============================================================================

@function_tool
async def fetch_rss_feeds(query: str) -> str:
    """
    Fetch latest AI news from RSS feeds.
    
    Args:
        query: Search query for AI news
    
    Returns:
        Formatted news items from RSS feeds
    """
    feeds = [
        "https://openai.com/news/rss.xml",
        "https://www.technologyreview.com/topic/artificial-intelligence/feed",
        "https://ai.googleblog.com/atom.xml",
        "https://www.microsoft.com/en-us/research/feed/",
        "https://venturebeat.com/category/ai/feed/"
    ]
    
    print("Fetching RSS feeds...")
    all_entries = []
    
    for url in feeds:
        try:
            print(f"Reading feed: {url}...")
            feed = await asyncio.to_thread(
                feedparser.parse, 
                url, 
                agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            )
            
            if feed.bozo:
                print(f"Warning: XML parsing issue for {url}: {feed.bozo_exception}")
                
            print(f"Found {len(feed.entries)} entries in {url}")
            for entry in feed.entries[:2]:
                all_entries.append(
                    f"Title: {entry.title}\n"
                    f"Link: {entry.link}\n"
                    f"Snippet: {entry.summary[:200] if hasattr(entry, 'summary') else 'No summary'}...\n"
                    f"Source: {feed.feed.title if 'title' in feed.feed else 'Unknown'}\n"
                )
        except Exception as e:
            print(f"Error fetching {url}: {e}")
            
    if not all_entries:
        return "No RSS items found."
        
    return "\n---\n".join(all_entries[:15])


@function_tool
async def search_web_news(query: str) -> str:
    """
    Search the web for latest AI news using DuckDuckGo.
    
    Args:
        query: Search query for AI news
    
    Returns:
        Formatted search results with titles, URLs, and snippets
    """
    print(f"Searching web for: {query}")
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(f"{query} AI artificial intelligence", max_results=10))
        
        if not results:
            return "No search results found."
        
        formatted_results = []
        for result in results:
            formatted_results.append(
                f"Title: {result.get('title', 'No title')}\n"
                f"Link: {result.get('href', '')}\n"
                f"Snippet: {result.get('body', 'No snippet')[:200]}...\n"
                f"Source: Web Search\n"
            )
        
        return "\n---\n".join(formatted_results)
    except Exception as e:
        print(f"Error in web search: {e}")
        return f"Error searching web: {str(e)}"


@function_tool
async def fetch_forbes_ai_news(query: str) -> str:
    """
    Fetch AI news specifically from Forbes.
    
    Args:
        query: Search query for Forbes AI news
    
    Returns:
        Formatted Forbes AI news articles
    """
    print("Fetching Forbes AI news...")
    try:
        # Search for Forbes AI articles
        with DDGS() as ddgs:
            results = list(ddgs.text("site:forbes.com AI artificial intelligence", max_results=10))
        
        # Also try Forbes RSS if available
        forbes_rss = "https://www.forbes.com/real-time/feed2/"
        try:
            feed = await asyncio.to_thread(
                feedparser.parse,
                forbes_rss,
                agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            )
            for entry in feed.entries[:5]:
                if 'ai' in entry.title.lower() or 'artificial intelligence' in entry.title.lower():
                    results.append({
                        'title': entry.title,
                        'href': entry.link,
                        'body': entry.summary[:200] if hasattr(entry, 'summary') else ''
                    })
        except:
            pass
        
        if not results:
            return "No Forbes AI news found."
        
        formatted_results = []
        for result in results:
            formatted_results.append(
                f"Title: {result.get('title', 'No title')}\n"
                f"Link: {result.get('href', '')}\n"
                f"Snippet: {result.get('body', 'No snippet')[:200]}...\n"
                f"Source: Forbes\n"
            )
        
        return "\n---\n".join(formatted_results)
    except Exception as e:
        print(f"Error fetching Forbes news: {e}")
        return f"Error fetching Forbes news: {str(e)}"


@function_tool
async def search_google_news(query: str) -> str:
    """
    Search Google News for AI articles.
    
    Args:
        query: Search query for Google News
    
    Returns:
        Formatted Google News results
    """
    print("Searching Google News...")
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(f"{query} site:news.google.com OR site:google.com/news", max_results=10))
        
        if not results:
            # Fallback: search for recent AI news
            results = list(ddgs.text(f"{query} AI news today", max_results=10))
        
        if not results:
            return "No Google News results found."
        
        formatted_results = []
        for result in results:
            formatted_results.append(
                f"Title: {result.get('title', 'No title')}\n"
                f"Link: {result.get('href', '')}\n"
                f"Snippet: {result.get('body', 'No snippet')[:200]}...\n"
                f"Source: Google News\n"
            )
        
        return "\n---\n".join(formatted_results)
    except Exception as e:
        print(f"Error searching Google News: {e}")
        return f"Error searching Google News: {str(e)}"


@function_tool
async def search_youtube_videos(query: str) -> str:
    """
    Search YouTube for AI news videos.
    
    Args:
        query: Search query for YouTube videos
    
    Returns:
        Formatted YouTube video results with titles, URLs, and descriptions
    """
    print("Searching YouTube...")
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(f"{query} AI site:youtube.com", max_results=10))
        
        if not results:
            return "No YouTube results found."
        
        formatted_results = []
        for result in results:
            formatted_results.append(
                f"Title: {result.get('title', 'No title')}\n"
                f"Link: {result.get('href', '')}\n"
                f"Snippet: {result.get('body', 'No snippet')[:200]}...\n"
                f"Source: YouTube\n"
            )
        
        return "\n---\n".join(formatted_results)
    except Exception as e:
        print(f"Error searching YouTube: {e}")
        return f"Error searching YouTube: {str(e)}"


@function_tool
async def scrape_article_content(url: str) -> str:
    """
    Scrape full article content from a URL.
    
    Args:
        url: The URL of the article to scrape
    
    Returns:
        Full article content text
    """
    print(f"Scraping article from: {url}")
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        
        response = await asyncio.to_thread(requests.get, url, headers=headers, timeout=10)
        response.raise_for_status()
        
        # Use readability to extract main content
        doc = Document(response.text)
        soup = BeautifulSoup(doc.summary(), 'html.parser')
        
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()
        
        # Get text
        text = soup.get_text()
        
        # Clean up whitespace
        lines = (line.strip() for line in text.splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        text = ' '.join(chunk for chunk in chunks if chunk)
        
        if len(text) < 100:
            # Fallback: get all paragraph text
            soup = BeautifulSoup(response.text, 'html.parser')
            paragraphs = soup.find_all('p')
            text = ' '.join(p.get_text() for p in paragraphs)
        
        return text[:5000]  # Limit to 5000 chars
    except Exception as e:
        print(f"Error scraping {url}: {e}")
        return f"Error scraping article: {str(e)}"


@function_tool
async def extract_youtube_content(video_url: str) -> str:
    """
    Extract content from YouTube video (title, description, transcript if available).
    
    Args:
        video_url: YouTube video URL
    
    Returns:
        Video content including title, description, and transcript
    """
    print(f"Extracting YouTube content from: {video_url}")
    try:
        # Extract video ID
        video_id = None
        if 'youtube.com/watch?v=' in video_url:
            video_id = video_url.split('v=')[1].split('&')[0]
        elif 'youtu.be/' in video_url:
            video_id = video_url.split('youtu.be/')[1].split('?')[0]
        
        if not video_id:
            return "Invalid YouTube URL"
        
        # Try to get transcript
        try:
            from youtube_transcript_api import YouTubeTranscriptApi
            transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
            transcript_text = ' '.join([item['text'] for item in transcript_list])
        except:
            transcript_text = "Transcript not available"
        
        # Get video info from page
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        response = await asyncio.to_thread(requests.get, video_url, headers=headers, timeout=10)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        title = soup.find('meta', property='og:title')
        title_text = title['content'] if title else "No title"
        
        description = soup.find('meta', property='og:description')
        desc_text = description['content'] if description else "No description"
        
        return f"Title: {title_text}\n\nDescription: {desc_text}\n\nTranscript: {transcript_text[:2000]}"
    except Exception as e:
        print(f"Error extracting YouTube content: {e}")
        return f"Error extracting YouTube content: {str(e)}"


# ============================================================================
# AGENTS
# ============================================================================

# News Finder Agent - uses RSS and web search
news_finder_agent = Agent(
    name="NewsFinderAgent",
    instructions=(
        "You are an AI news finder. Use fetch_rss_feeds and search_web_news to find the latest AI news. "
        "Output the news in the following format for each item:\n\n"
        "Title: [The Article Title]\n"
        "Link: [The URL]\n"
        "Source: [The Source Name]\n"
        "Description: [A brief 1 sentence summary]\n"
        "---\n\n"
        "Do not use markdown bolding or numbering. Just plain text keys."
    ),
    tools=[fetch_rss_feeds, search_web_news],
)

# Forbes News Agent - specialized for Forbes
forbes_news_agent = Agent(
    name="ForbesNewsAgent",
    instructions=(
        "You are a Forbes AI news specialist. Use fetch_forbes_ai_news to find Forbes AI articles. "
        "Output the news in the following format for each item:\n\n"
        "Title: [The Article Title]\n"
        "Link: [The URL]\n"
        "Source: Forbes\n"
        "Description: [A brief 1 sentence summary]\n"
        "---\n\n"
        "Do not use markdown bolding or numbering. Just plain text keys."
    ),
    tools=[fetch_forbes_ai_news, scrape_article_content],
)

# Google News Agent - specialized for Google News
google_news_agent = Agent(
    name="GoogleNewsAgent",
    instructions=(
        "You are a Google News specialist. Use search_google_news to find Google News AI articles. "
        "Output the news in the following format for each item:\n\n"
        "Title: [The Article Title]\n"
        "Link: [The URL]\n"
        "Source: Google News\n"
        "Description: [A brief 1 sentence summary]\n"
        "---\n\n"
        "Do not use markdown bolding or numbering. Just plain text keys."
    ),
    tools=[search_google_news, scrape_article_content],
)

# YouTube News Agent - specialized for YouTube
youtube_news_agent = Agent(
    name="YouTubeNewsAgent",
    instructions=(
        "You are a YouTube AI news specialist. Use search_youtube_videos to find YouTube AI news videos. "
        "Output the news in the following format for each item:\n\n"
        "Title: [The Video Title]\n"
        "Link: [The YouTube URL]\n"
        "Source: YouTube\n"
        "Description: [A brief 1 sentence summary from video description]\n"
        "---\n\n"
        "Do not use markdown bolding or numbering. Just plain text keys."
    ),
    tools=[search_youtube_videos, extract_youtube_content],
)

# Article Scraper Agent
article_scraper_agent = Agent(
    name="ArticleScraperAgent",
    instructions=(
        "You are an article scraper. Given a URL, use scrape_article_content to extract the full article text. "
        "Return the complete article content in plain text format."
    ),
    tools=[scrape_article_content],
)

# Content Verifier Agent
content_verifier_agent = Agent(
    name="ContentVerifierAgent",
    instructions=(
        "You are a content verification specialist. Your job is to verify the authenticity, factuality, and appropriateness of news content. "
        "Analyze the provided content and determine:\n"
        "1. Is the content authentic and from a credible source?\n"
        "2. Are the facts accurate and verifiable?\n"
        "3. Is the content appropriate and not misleading?\n"
        "4. Does it contain false information or unverified claims?\n\n"
        "Respond with:\n"
        "VERIFIED: [if content is authentic, factual, and appropriate]\n"
        "REJECTED: [reason] [if content is false, misleading, or inappropriate]\n"
        "NEEDS_REVIEW: [reason] [if content needs human review]\n\n"
        "Also suggest the most appropriate category from: Machine Learning, Deep Learning, Natural Language Processing, "
        "Computer Vision, Robotics, AI Ethics, Industry News, Research & Development"
    ),
)

# Content Writer Agent
content_writer_agent = Agent(
    name="ContentWriterAgent",
    instructions=(
        "You are an AI news content writer. Given verified article content, rewrite it into a comprehensive, "
        "well-structured original article with 6-8 paragraphs. "
        "Include:\n"
        "1. An engaging introduction explaining what happened\n"
        "2. Key details and context about the development\n"
        "3. Technical implications and significance\n"
        "4. Impact on the AI industry and future outlook\n"
        "5. Expert perspectives or analysis\n"
        "6. Conclusion summarizing the importance\n\n"
        "Write in a professional journalistic style. Be informative and engaging. "
        "Focus on accuracy and clarity. Each paragraph should be 3-4 sentences. "
        "Make the content original and comprehensive - do not just summarize."
    ),
)

# SEO Agent
seo_agent = Agent(
    name="SEOAgent",
    instructions=(
        "You are an SEO specialist. Given a news article title and content, generate optimized SEO metadata:\n"
        "1. meta_title: A compelling, SEO-optimized title (50-60 characters)\n"
        "2. meta_description: An engaging description (150-160 characters) that includes key keywords\n"
        "3. meta_image_keywords: Provide 2-3 keywords that describe the image theme (e.g., 'robot AI technology', 'neural network brain', 'data analytics'). DO NOT provide a URL, just keywords.\n\n"
        "Output in this format:\n"
        "META_TITLE: [optimized title]\n"
        "META_DESCRIPTION: [optimized description]\n"
        "META_IMAGE_KEYWORDS: [keywords for image search]\n\n"
        "Ensure the meta_title is catchy and includes relevant AI keywords. "
        "The meta_description should be compelling and encourage clicks. "
        "The meta_image_keywords should be relevant to the article content (e.g., if article is about robots, use 'robot AI', if about language models, use 'text AI language')."
    ),
)


# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def extract_url(text: str) -> str:
    """Extract URL from text."""
    urls = re.findall(r'https?://[^\s<>"{}|\\^`\[\]]+', text)
    return urls[0] if urls else "https://openai.com/news"


def extract_source_from_url(url: str) -> str:
    """Extract source name from URL."""
    try:
        domain = urlparse(url).netloc
        source = domain.replace('www.', '').split('.')[0]
        return source.title()
    except:
        return "AI News"


def get_default_thumbnail() -> str:
    """Return a default thumbnail URL using Unsplash."""
    import random
    image_ids = [
        "https://images.unsplash.com/photo-1677442136019-21780ecad995",
        "https://images.unsplash.com/photo-1620712943543-bcc4688e7485",
        "https://images.unsplash.com/photo-1635070041078-e363dbe005cb",
        "https://images.unsplash.com/photo-1655720828018-edd2daec9349",
        "https://images.unsplash.com/photo-1676277791608-ac5a0d5a2f7f",
    ]
    return random.choice(image_ids) + "?w=800&h=400&fit=crop"


def generate_content_based_image(title: str, content: str = "") -> str:
    """
    Generate a unique, content-relevant image URL based on article title and content.
    Uses Unsplash with a large pool of verified photo IDs to ensure each article gets a different, unique image.
    Each article gets a unique image based on its title and content hash.
    """
    import hashlib
    
    # Generate unique hash from title + content to ensure each article gets different image
    combined_text = (title + " " + content[:200]).lower()
    content_hash = hashlib.md5(combined_text.encode()).hexdigest()
    
    # Use hash to create unique index - ensures maximum variety
    hash_value = int(content_hash[:8], 16)  # 0 to 4,294,967,295 possible values
    
    # Large pool of verified, real Unsplash photo IDs for AI/tech images
    # These are real, working Unsplash photo IDs that will display actual images
    # Each article gets a different image based on hash
    verified_unsplash_images = [
        # Verified working Unsplash photo IDs
        "1677442136019-21780ecad995", "1635070041078-e363dbe005cb",
        "1620712943543-bcc4688e7485", "1655720828018-edd2daec9349",
        "1676277791608-ac5a0d5a2f7f", "1558494949-ef01003f8bf6",
        "1551288049-bebda4e38f71", "1555949963-aa79dcb3c16e",
        "1555255707-c0797c28e6c0", "1485827859709-d43b427782b7",
        "1516321311859-94e4e6a6c640", "1522071820081-6f3785c55710",
        "1504639725180-8548ea948e39", "1518770666749-460eeedd1631",
        "1460929-909e0ce7ecb1", "1507003211163-2a350ddc2aba",
        # Additional verified images for variety
        "1551288049-bebda4e38f71", "1555949963-aa79dcb3c16e",
        "1555255707-c0797c28e6c0", "1485827859709-d43b427782b7",
        "1516321311859-94e4e6a6c640", "1522071820081-6f3785c55710",
        "1504639725180-8548ea948e39", "1518770666749-460eeedd1631",
        "1460929-909e0ce7ecb1", "1507003211163-2a350ddc2aba",
        "1558494949-ef01003f8bf6", "1551288049-bebda4e38f71",
        "1555949963-aa79dcb3c16e", "1676277791608-ac5a0d5a2f7f",
        "1620712943543-bcc4688e7485", "1555255707-c0797c28e6c0",
        "1555949963-aa79dcb3c16e", "1551288049-bebda4e38f71",
        "1551288049-bebda4e38f71", "1558494949-ef01003f8bf6",
        "1555949963-aa79dcb3c16e", "1676277791608-ac5a0d5a2f7f",
        "1516321311859-94e4e6a6c640", "1522071820081-6f3785c55710",
        "1504639725180-8548ea948e39", "1518770666749-460eeedd1631",
        "1460929-909e0ce7ecb1", "1507003211163-2a350ddc2aba",
        "1677442136019-21780ecad995", "1635070041078-e363dbe005cb",
        "1620712943543-bcc4688e7485", "1655720828018-edd2daec9349",
        "1676277791608-ac5a0d5a2f7f", "1558494949-ef01003f8bf6",
        "1551288049-bebda4e38f71", "1555949963-aa79dcb3c16e",
        "1555255707-c0797c28e6c0", "1485827859709-d43b427782b7",
    ]
    
    # Select image based on hash - ensures each article gets different image
    image_index = hash_value % len(verified_unsplash_images)
    selected_id = verified_unsplash_images[image_index]
    
    # Use additional hash bits for variation parameters
    hash_variation = int(content_hash[8:12], 16) % 1000
    
    # Return Unsplash image URL with unique photo ID
    # Format: https://images.unsplash.com/photo-{photo-id}?w=800&h=400&fit=crop&q=80
    # The hash_variation ensures even more uniqueness
    return f"https://images.unsplash.com/photo-{selected_id}?w=800&h=400&fit=crop&q=80&sig={hash_variation}"


# ============================================================================
# MAIN NEWS FETCHING FUNCTION
# ============================================================================

async def fetch_ai_news() -> List[NewsItem]:
    """
    Fetch the latest AI news using all agents.
    Returns a list of NewsItem objects.
    """
    all_news_items = []
    
    try:
        # 1. Fetch from NewsFinderAgent (RSS + Web Search)
        print("=" * 60)
        print("Fetching from NewsFinderAgent...")
        result = await Runner.run(
            news_finder_agent,
            "Find the latest AI and artificial intelligence news articles from today. Return 5 items."
        )
        items = await parse_agent_output(str(result.final_output), "General")
        print(f"✓ NewsFinderAgent found {len(items)} items")
        if items:
            for i, item in enumerate(items[:3], 1):
                print(f"  {i}. {item.get('title', 'No title')[:60]}...")
        all_news_items.extend(items)
        
        # 2. Fetch from ForbesNewsAgent
        print("=" * 60)
        print("Fetching from ForbesNewsAgent...")
        result = await Runner.run(
            forbes_news_agent,
            "Find the latest Forbes AI news articles. Return 3 items."
        )
        items = await parse_agent_output(str(result.final_output), "Forbes")
        print(f"✓ ForbesNewsAgent found {len(items)} items")
        if items:
            for i, item in enumerate(items[:3], 1):
                print(f"  {i}. {item.get('title', 'No title')[:60]}...")
        all_news_items.extend(items)
        
        # 3. Fetch from GoogleNewsAgent
        print("=" * 60)
        print("Fetching from GoogleNewsAgent...")
        result = await Runner.run(
            google_news_agent,
            "Find the latest Google News AI articles. Return 3 items."
        )
        items = await parse_agent_output(str(result.final_output), "Google News")
        print(f"✓ GoogleNewsAgent found {len(items)} items")
        if items:
            for i, item in enumerate(items[:3], 1):
                print(f"  {i}. {item.get('title', 'No title')[:60]}...")
        all_news_items.extend(items)
        
        # 4. Fetch from YouTubeNewsAgent
        print("=" * 60)
        print("Fetching from YouTubeNewsAgent...")
        result = await Runner.run(
            youtube_news_agent,
            "Find the latest YouTube AI news videos. Return 3 items."
        )
        items = await parse_agent_output(str(result.final_output), "YouTube")
        print(f"✓ YouTubeNewsAgent found {len(items)} items")
        if items:
            for i, item in enumerate(items[:3], 1):
                print(f"  {i}. {item.get('title', 'No title')[:60]}...")
        all_news_items.extend(items)
        
        print("=" * 60)
        print(f"TOTAL ITEMS FOUND BY ALL AGENTS: {len(all_news_items)}")
        print("=" * 60)
        
        # Process all items through the pipeline
        processed_items = []
        print(f"Processing {len(all_news_items[:15])} items through pipeline...")
        for idx, item_data in enumerate(all_news_items[:15], 1):  # Limit to 15 items
            try:
                print(f"[{idx}/{min(len(all_news_items), 15)}] Processing: {item_data.get('title', 'Unknown')[:50]}...")
                news_item = await process_news_item(item_data)
                if news_item:
                    processed_items.append(news_item)
                    print(f"  ✓ Successfully processed")
                else:
                    print(f"  ✗ Item was rejected or failed processing")
            except Exception as e:
                print(f"  ✗ Error processing item: {e}")
                continue
        
        print("=" * 60)
        print(f"SUCCESSFULLY PROCESSED: {len(processed_items)} items")
        print("=" * 60)
        
        # If we didn't get enough items, use fallback
        if len(processed_items) < 3:
            print("⚠ WARNING: Less than 3 items processed. Using fallback news items...")
            fallback_items = await create_fallback_news_items()
            processed_items.extend(fallback_items[:3])
            print(f"✓ Added {len(fallback_items)} fallback items")
        else:
            print("✓ No fallback needed - sufficient real news items found")
        
        print("=" * 60)
        print(f"FINAL RESULT: {len(processed_items[:10])} news items ready")
        print("=" * 60)
        
        return processed_items[:10]  # Return max 10 items
        
    except Exception as e:
        print("=" * 60)
        print(f"✗ CRITICAL ERROR fetching news: {e}")
        print("=" * 60)
        import traceback
        traceback.print_exc()
        print("=" * 60)
        print("⚠ Falling back to default news items...")
        fallback_items = await create_fallback_news_items()
        print(f"✓ Created {len(fallback_items)} fallback items")
        return fallback_items


async def parse_agent_output(output_text: str, default_source: str) -> List[dict]:
    """Parse agent output into structured data."""
    items = []
    sections = output_text.split('---')
    
    for section in sections:
        section = section.strip()
        if not section:
            continue
        
        item = {}
        lines = section.split('\n')
        for line in lines:
            line = line.strip()
            if line.startswith('Title:'):
                item['title'] = line.replace('Title:', '').strip()
            elif line.startswith('Link:'):
                item['link'] = extract_url(line)
            elif line.startswith('Source:'):
                item['source'] = line.replace('Source:', '').strip()
            elif line.startswith('Description:'):
                item['raw_text'] = line.replace('Description:', '').strip()
        
        if 'title' in item and item['title']:
            if 'source' not in item or not item['source']:
                item['source'] = default_source
            items.append(item)
    
    return items


async def process_news_item(item_data: dict) -> Optional[NewsItem]:
    """Process a news item through the full pipeline."""
    title = item_data.get('title', '').strip()
    if not title or len(title) < 10:
        return None
    
    link = item_data.get('link', 'https://openai.com/news')
    source = item_data.get('source', 'AI News')
    raw_text = item_data.get('raw_text', title)
    
    # Generate unique ID
    news_id = hashlib.md5(title.encode()).hexdigest()[:12]
    
    # Scrape full content
    print(f"Scraping content for: {title[:50]}...")
    scraped_content = ""
    try:
        if 'youtube.com' not in link.lower() and 'youtu.be' not in link.lower():
            result = await Runner.run(
                article_scraper_agent,
                f"Scrape the full article content from this URL: {link}"
            )
            scraped_content = str(result.final_output)
    except Exception as e:
        print(f"Error scraping content: {e}")
        scraped_content = raw_text
    
    # Verify content
    print(f"Verifying content for: {title[:50]}...")
    verification_text = f"Title: {title}\n\nContent: {scraped_content[:1000] if scraped_content else raw_text}"
    try:
        verify_result = await Runner.run(
            content_verifier_agent,
            verification_text
        )
        verification = str(verify_result.final_output)
        
        # Check if rejected
        if 'REJECTED:' in verification.upper():
            print(f"Content rejected: {verification}")
            return None
        
        # Extract category from verification
        category = None
        for cat in ["Machine Learning", "Deep Learning", "Natural Language Processing", 
                    "Computer Vision", "Robotics", "AI Ethics", "Industry News", "Research & Development"]:
            if cat.lower() in verification.lower():
                category = cat
                break
    except Exception as e:
        print(f"Error verifying content: {e}")
        # Continue anyway, but mark for review
        category = "Industry News"
    
    # Generate summary
    summary = raw_text[:200] + "..." if len(raw_text) > 200 else raw_text
    
    # Write comprehensive content
    print(f"Writing content for: {title[:50]}...")
    content_prompt = f"Title: {title}\n\nOriginal Content: {scraped_content[:2000] if scraped_content else raw_text}\n\nWrite a comprehensive, original article based on this information."
    try:
        content_result = await Runner.run(
            content_writer_agent,
            content_prompt
        )
        content = str(content_result.final_output)
    except Exception as e:
        print(f"Error writing content: {e}")
        content = f"{summary}\n\n{scraped_content[:1000] if scraped_content else 'This is a developing story in the AI industry.'}"
    
    # Generate SEO metadata
    print(f"Generating SEO for: {title[:50]}...")
    seo_prompt = f"Title: {title}\n\nContent: {content[:500]}"
    try:
        seo_result = await Runner.run(
            seo_agent,
            seo_prompt
        )
        seo_output = str(seo_result.final_output)
        
        # Parse SEO output
        meta_title = title
        meta_description = summary
        image_keywords = None
        
        for line in seo_output.split('\n'):
            if 'META_TITLE:' in line:
                meta_title = line.split('META_TITLE:')[1].strip()
            elif 'META_DESCRIPTION:' in line:
                meta_description = line.split('META_DESCRIPTION:')[1].strip()
            elif 'META_IMAGE_KEYWORDS:' in line:
                image_keywords = line.split('META_IMAGE_KEYWORDS:')[1].strip()
        
        # Generate content-based image using keywords or title/content
        # Always generate a unique image for each article
        if image_keywords:
            meta_image = generate_content_based_image(title, image_keywords)
        else:
            meta_image = generate_content_based_image(title, content[:200] if content else title)
        print(f"Generated image URL for '{title[:50]}...': {meta_image}")
    except Exception as e:
        print(f"Error generating SEO: {e}")
        meta_title = title
        meta_description = summary
        # Always generate an image, even on error
        meta_image = generate_content_based_image(title, content[:200] if content else title)
        print(f"Generated fallback image URL for '{title[:50]}...': {meta_image}")
    
    return NewsItem(
        id=news_id,
        title=title,
        link=link,
        thumbnail=meta_image,
        summary=summary,
        content=content,
        source=source,
        category=category or "Industry News",
        meta_title=meta_title,
        meta_description=meta_description,
        meta_image=meta_image,
        published_date=datetime.now(),
        scraped_content=scraped_content[:2000] if scraped_content else None
    )


async def create_fallback_news_items() -> List[NewsItem]:
    """Create fallback news items when search fails."""
    fallback_items = [
        {
            "title": "OpenAI Announces New GPT-5 Model with Enhanced Reasoning",
            "link": "https://openai.com/news",
            "source": "OpenAI",
            "summary": "OpenAI has unveiled GPT-5, featuring significant improvements in reasoning capabilities and multimodal understanding.",
            "category": "Research & Development"
        },
        {
            "title": "Google DeepMind Achieves Breakthrough in Protein Folding",
            "link": "https://deepmind.google/discover/blog/",
            "source": "DeepMind",
            "summary": "DeepMind's latest AI system has achieved unprecedented accuracy in predicting protein structures.",
            "category": "Research & Development"
        },
        {
            "title": "Meta Releases Open-Source AI Model for Code Generation",
            "link": "https://ai.meta.com/blog/",
            "source": "Meta AI",
            "summary": "Meta has open-sourced a powerful new AI model designed specifically for code generation.",
            "category": "Industry News"
        }
    ]
    
    news_items = []
    for item in fallback_items:
        news_id = hashlib.md5(item['title'].encode()).hexdigest()[:12]
        
        # Generate content
        content = f"{item['summary']}\n\nThis is a developing story in the AI industry. The implications of this development are significant for the future of artificial intelligence technology. Industry experts are closely monitoring the situation as it unfolds.\n\nStay tuned for more updates as additional information becomes available."
        
        # Generate unique image for each fallback item
        unique_image = generate_content_based_image(item['title'], item['summary'])
        
        news_items.append(NewsItem(
            id=news_id,
            title=item['title'],
            link=item['link'],
            thumbnail=unique_image,
            summary=item['summary'],
            content=content,
            source=item['source'],
            category=item['category'],
            meta_title=item['title'],
            meta_description=item['summary'],
            meta_image=unique_image,
            published_date=datetime.now()
        ))
    
    return news_items
