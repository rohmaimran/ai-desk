async function test() {
    console.log("Testing connection to backend...");
    const url = "http://127.0.0.1:8000/news";
    try {
        const res = await fetch(url);
        console.log(`Status: ${res.status}`);
        const data = await res.json();
        console.log(`Got ${data.length} items`);
    } catch (e) {
        console.error("Fetch failed:", e);
    }
}
test();
