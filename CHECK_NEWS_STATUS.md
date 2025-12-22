# How to Check if News is Real or Fallback

## Quick Check Methods

### 1. **Check Diagnostics Endpoint** (Easiest)
Visit this URL in your browser:
```
http://127.0.0.1:8000/news/diagnostics
```

This shows:
- Total items count
- Data type (REAL, FALLBACK, or MIXED)
- Source breakdown
- Real vs fallback count
- Average content length

### 2. **Check Status Endpoint**
Visit:
```
http://127.0.0.1:8000/news/status
```

### 3. **Check Backend Console Logs**
When news is being fetched, you'll see detailed logs like:
```
============================================================
Fetching from NewsFinderAgent...
✓ NewsFinderAgent found 5 items
  1. [Article Title]...
  2. [Article Title]...
============================================================
Fetching from ForbesNewsAgent...
✓ ForbesNewsAgent found 3 items
...
============================================================
TOTAL ITEMS FOUND BY ALL AGENTS: 14
============================================================
Processing 14 items through pipeline...
[1/14] Processing: [Title]...
  ✓ Successfully processed
...
============================================================
SUCCESSFULLY PROCESSED: 10 items
============================================================
✓ No fallback needed - sufficient real news items found
============================================================
FINAL RESULT: 10 news items ready
============================================================
```

### 4. **Run Test Script**
In the backend directory, run:
```bash
cd backend
python test_agents.py
```

This will show detailed analysis of what agents are fetching.

## How to Identify Real vs Fallback

### ✅ **Real News Indicators:**
- **More than 3 items** (usually 10+)
- **Diverse sources**: "Forbes", "Google News", "YouTube", "OpenAI", "MIT Technology Review", etc.
- **Long content**: Average content length > 500 characters
- **Unique titles**: Not the 3 fallback titles
- **Console logs show**: "✓ NewsFinderAgent found X items", "✓ No fallback needed"

### ⚠️ **Fallback News Indicators:**
- **Exactly 3 items** (or less)
- **Generic titles**:
  - "OpenAI Announces New GPT-5 Model with Enhanced Reasoning"
  - "Google DeepMind Achieves Breakthrough in Protein Folding"
  - "Meta Releases Open-Source AI Model for Code Generation"
- **Only sources**: "OpenAI", "DeepMind", "Meta AI"
- **Short content**: Generic placeholder text
- **Console logs show**: "⚠ WARNING: Less than 3 items processed. Using fallback news items..."

## What Causes Fallback to be Used?

1. **Agents find no items** - Network issues, API problems, or search failures
2. **Items fail processing** - Content verification rejects items, scraping fails, etc.
3. **Less than 3 items processed** - System requires minimum 3 items
4. **Complete system failure** - Exception during news fetching

## Troubleshooting

### If You're Getting Fallback Data:

1. **Check OpenAI API Key**: Must be valid and set in `.env`
2. **Check Network**: Agents need internet to fetch RSS feeds and search web
3. **Check Console Logs**: Look for error messages from agents
4. **Check API Limits**: OpenAI API might be rate-limited
5. **Check Backend Logs**: Look for "Error fetching" or "Error processing" messages

### To Force Real News Fetch:

1. **Restart Backend**: This triggers fresh fetch
2. **Call API**: `POST http://127.0.0.1:8000/news/refresh`
3. **Wait for Hourly Update**: Scheduler will fetch automatically

## Example Diagnostics Output

**Real News:**
```json
{
  "total_items": 10,
  "data_type": "REAL",
  "has_fallback_data": false,
  "likely_real_data": true,
  "real_news_count": 10,
  "fallback_news_count": 0,
  "sources": ["Forbes", "Google News", "YouTube", "OpenAI", "MIT Technology Review"]
}
```

**Fallback News:**
```json
{
  "total_items": 3,
  "data_type": "FALLBACK",
  "has_fallback_data": true,
  "likely_real_data": false,
  "real_news_count": 0,
  "fallback_news_count": 3,
  "sources": ["OpenAI", "DeepMind", "Meta AI"]
}
```

