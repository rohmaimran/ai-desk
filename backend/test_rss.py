import feedparser
import time

feeds = [
    "https://openai.com/news/rss.xml",
    "https://techcrunch.com/category/artificial-intelligence/feed/",
    "https://www.theverge.com/rss/artificial-intelligence/index.xml",
    "https://venturebeat.com/category/ai/feed/"
]

print("Testing RSS Feeds...")
for url in feeds:
    print(f"Checking {url}...")
    start = time.time()
    try:
        # User agent is often required
        d = feedparser.parse(url, agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64)")
        elapsed = time.time() - start
        
        if d.bozo:
             print(f"⚠️  Bozo Error (XML parsing): {d.bozo_exception}")

        if hasattr(d, 'status'):
            print(f"Status: {d.status}")
        
        print(f"✅ Found {len(d.entries)} entries in {elapsed:.2f}s")
        if len(d.entries) > 0:
            print(f"   Sample: {d.entries[0].title}")
    except Exception as e:
        print(f"❌ Error: {e}")
    print("-" * 30)
