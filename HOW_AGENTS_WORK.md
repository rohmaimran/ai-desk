# How AI News Agents Work - Complete Explanation

## 📋 Overview

Your AI news website uses **8 specialized OpenAI agents** working together in a pipeline to fetch, verify, and process real AI news from multiple sources. Here's how it all works:

---

## 🔄 News Fetching Flow

### **Step 1: Triggering News Fetch**

News fetching is triggered in **3 ways**:

1. **Automatic (Every Hour)**: Background scheduler runs `update_news_task()` every hour
2. **On Server Start**: When backend starts, it triggers initial news fetch
3. **Manual API Call**: You can call `POST /news/refresh` to manually trigger

### **Step 2: Main News Fetching Function** (`fetch_ai_news()`)

The main function orchestrates **4 specialized news-finding agents**:

#### **Agent 1: NewsFinderAgent** (General News)
- **Tools Used**: `fetch_rss_feeds`, `search_web_news`
- **What it does**:
  - Fetches from RSS feeds: OpenAI, MIT Tech Review, Google AI Blog, Microsoft Research, VentureBeat
  - Searches web using DuckDuckGo for latest AI news
  - Returns 5 news items

#### **Agent 2: ForbesNewsAgent** (Forbes-Specific)
- **Tools Used**: `fetch_forbes_ai_news`, `scrape_article_content`
- **What it does**:
  - Specifically searches Forbes website for AI articles
  - Uses DuckDuckGo with `site:forbes.com AI` query
  - Returns 3 Forbes articles

#### **Agent 3: GoogleNewsAgent** (Google News)
- **Tools Used**: `search_google_news`, `scrape_article_content`
- **What it does**:
  - Searches Google News for AI articles
  - Uses DuckDuckGo with Google News filter
  - Returns 3 Google News articles

#### **Agent 4: YouTubeNewsAgent** (YouTube Videos)
- **Tools Used**: `search_youtube_videos`, `extract_youtube_content`
- **What it does**:
  - Searches YouTube for AI news videos
  - Extracts video transcripts when available
  - Returns 3 YouTube news items

---

## 🔍 Processing Pipeline

After agents find news, each item goes through this **5-step pipeline**:

### **Step 1: Article Scraping** (`ArticleScraperAgent`)
- **What it does**:
  - Takes the article URL
  - Uses `scrape_article_content` tool to fetch full article text
  - Uses BeautifulSoup + Readability to extract main content
  - Removes ads, navigation, and other clutter
  - Returns clean article text (up to 5000 characters)

### **Step 2: Content Verification** (`ContentVerifierAgent`)
- **What it does**:
  - Analyzes content for authenticity, factuality, and appropriateness
  - Checks if content is misleading or false
  - **Rejects** content if:
    - Contains false information
    - Is misleading or inappropriate
    - Cannot be verified
  - **Approves** content if authentic and factual
  - Suggests appropriate category (Machine Learning, Deep Learning, etc.)

### **Step 3: Content Writing** (`ContentWriterAgent`)
- **What it does**:
  - Takes verified scraped content
  - Rewrites it into a comprehensive, original article
  - Creates 6-8 paragraphs with:
    - Engaging introduction
    - Key details and context
    - Technical implications
    - Industry impact
    - Expert perspectives
    - Conclusion
  - **Important**: Content is fully rewritten, not just copied

### **Step 4: SEO Generation** (`SEOAgent`)
- **What it does**:
  - Generates optimized meta title (50-60 chars)
  - Creates compelling meta description (150-160 chars)
  - Provides image keywords for content-based image selection

### **Step 5: Image Generation**
- **What it does**:
  - Uses `generate_content_based_image()` function
  - Analyzes article title and content for keywords
  - Selects appropriate image category (robot, neural, data, tech, business)
  - Generates unique image URL from Unsplash based on article title hash
  - **Each article gets a unique, consistent image**

---

## 📊 Real Data vs Fallback Data

### **How to Check if You're Getting Real Data:**

#### ✅ **Real Data Indicators:**
1. **Check Console Logs**: Look for these messages:
   ```
   Fetching from NewsFinderAgent...
   Fetching from ForbesNewsAgent...
   Fetching from GoogleNewsAgent...
   Fetching from YouTubeNewsAgent...
   Scraping content for: [Article Title]...
   Verifying content for: [Article Title]...
   Writing content for: [Article Title]...
   Generating SEO for: [Article Title]...
   ```

2. **Check Article Sources**: Real articles will have diverse sources:
   - "Forbes"
   - "Google News"
   - "YouTube"
   - "OpenAI"
   - "MIT Technology Review"
   - etc.

3. **Check Article Links**: Real articles have actual URLs from news sites

4. **Check Article Content**: Real articles have detailed, comprehensive content (6-8 paragraphs)

#### ⚠️ **Fallback Data Indicators:**
1. **Only 3 Articles**: Fallback only creates 3 items
2. **Generic Titles**: 
   - "OpenAI Announces New GPT-5 Model with Enhanced Reasoning"
   - "Google DeepMind Achieves Breakthrough in Protein Folding"
   - "Meta Releases Open-Source AI Model for Code Generation"
3. **Generic Sources**: Only "OpenAI", "DeepMind", "Meta AI"
4. **Short Content**: Generic placeholder text like "This is a developing story..."

### **When Fallback is Used:**

Fallback data is used in **2 scenarios**:

1. **Not Enough Real Articles**: If agents find less than 3 real articles, fallback adds items to reach minimum
2. **Complete Failure**: If the entire news fetching process fails (network error, API error, etc.)

**Code Location**: `backend/news_agents.py` lines 729-732 and 740

```python
# If we didn't get enough items, use fallback
if len(processed_items) < 3:
    print("Using fallback news items...")
    fallback_items = await create_fallback_news_items()
    processed_items.extend(fallback_items[:3])
```

---

## 🛠️ Function Tools Explained

### **1. `fetch_rss_feeds(query)`**
- Fetches from 5 RSS feeds
- Returns formatted news items with title, link, snippet, source

### **2. `search_web_news(query)`**
- Uses DuckDuckGo to search web for AI news
- Returns search results with titles, links, snippets

### **3. `fetch_forbes_ai_news(query)`**
- Specifically searches Forbes website
- Uses `site:forbes.com AI` query

### **4. `search_google_news(query)`**
- Searches Google News via DuckDuckGo
- Returns Google News results

### **5. `search_youtube_videos(query)`**
- Searches YouTube via DuckDuckGo
- Returns video titles, URLs, descriptions

### **6. `scrape_article_content(url)`**
- Fetches full HTML from URL
- Uses Readability library to extract main content
- Cleans and returns article text

### **7. `extract_youtube_content(video_url)`**
- Extracts YouTube video ID
- Gets video transcript (if available)
- Fetches video title and description
- Returns combined content

---

## 🔐 Data Storage

- **Storage Type**: In-memory (no database)
- **Location**: `backend/storage.py`
- **What's Stored**:
  - News items (title, content, images, SEO metadata)
  - Categories (mapping of news to categories)
  - Reviews
  - Contact submissions

**⚠️ Important**: All data is lost when server restarts!

---

## ⏰ Scheduling

- **Frequency**: Every 1 hour
- **Scheduler**: APScheduler (AsyncIOScheduler)
- **Location**: `backend/scheduler.py`
- **Function**: `update_news_task()`

---

## 🐛 Troubleshooting

### **If You're Getting Fallback Data:**

1. **Check OpenAI API Key**: Must be valid and set in `.env`
2. **Check Network**: Agents need internet to fetch RSS feeds and search web
3. **Check Console Logs**: Look for error messages
4. **Check API Limits**: OpenAI API might be rate-limited

### **To Force Real Data Fetch:**

1. **Restart Backend**: This triggers fresh fetch
2. **Call API**: `POST http://127.0.0.1:8000/news/refresh`
3. **Wait for Hourly Update**: Scheduler will fetch automatically

---

## 📝 Summary

**Your system is designed to fetch REAL news** from:
- RSS feeds (OpenAI, MIT, Google, Microsoft, VentureBeat)
- Forbes website
- Google News
- YouTube

**Each article goes through**:
- Scraping → Verification → Writing → SEO → Image Generation

**Fallback is only used** if:
- Less than 3 real articles found
- Complete system failure

**To verify you're getting real data**, check:
- Console logs for agent activity
- Article sources (should be diverse)
- Article content (should be detailed and comprehensive)
- Number of articles (real data usually has 10+ items)

