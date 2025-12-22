from duckduckgo_search import DDGS

def test_search():
    print("Testing DuckDuckGo Search...")
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text("latest artificial intelligence news", max_results=5))
            
        if results:
            print(f"✅ Success! Found {len(results)} results.")
            for i, r in enumerate(results):
                print(f"\nResult {i+1}:")
                print(f"Title: {r.get('title')}")
                print(f"Link: {r.get('href')}")
        else:
            print("❌ Search returned no results.")
            
    except Exception as e:
        print(f"❌ Error during search: {e}")

if __name__ == "__main__":
    test_search()
