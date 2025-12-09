# AI News Website - Backend

FastAPI backend for the AI News website using OpenAI agents.

## Setup

1. Create `.env` file with your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
NEWS_API_KEY=your_newsapi_key_here_optional
```

2. Install dependencies with uv:
```bash
uv sync
```

3. Run the backend:
```bash
uv run uvicorn main:app --reload
```

The API will be available at http://localhost:8000

## API Endpoints

- `GET /` - API information
- `GET /news` - Get all news items
- `GET /news/{id}` - Get specific news item
- `POST /news/refresh` - Manually refresh news

## Features

- OpenAI agents for news fetching and summarization
- Web search integration
- Automatic hourly news updates
- In-memory storage
- CORS enabled for frontend integration
