# AI News Website

A complete full-stack AI news website with automatic news fetching, summarization, and a modern 3D UI.

## Features

### Backend (FastAPI + Python)
- 🤖 OpenAI agents for intelligent news fetching and summarization
- 🔍 Web search integration for latest AI news
- ⏰ Automatic hourly news updates
- 📡 RESTful API endpoints
- 💾 In-memory storage (no database required)

### Frontend (Next.js + React)
- 🎨 Modern glassmorphism design
- 🌐 3D animated background using Three.js
- 🎠 Featured news carousel with auto-play
- ✨ Smooth animations with Framer Motion
- 📱 Fully responsive design
- 🔍 SEO optimized with dynamic metadata

## Project Structure

```
ai-desk/
├── backend/          # FastAPI backend
│   ├── main.py       # FastAPI app
│   ├── agents.py     # OpenAI agents
│   ├── models.py     # Pydantic models
│   ├── scheduler.py  # Background tasks
│   └── .env.example  # Environment template
└── frontend/         # Next.js frontend
    ├── app/          # Next.js app router
    ├── components/   # React components
    ├── lib/          # Utilities
    └── types/        # TypeScript types
```

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- OpenAI API key
- `uv` package manager for Python

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create `.env` file:
```bash
OPENAI_API_KEY=your_openai_api_key_here
```

3. Install dependencies:
```bash
uv sync
```

4. Run the backend:
```bash
uv run uvicorn main:app --reload
```

Backend will be available at http://localhost:8000

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

4. Run the development server:
```bash
npm run dev
```

Frontend will be available at http://localhost:3000

## API Endpoints

- `GET /` - API information
- `GET /news` - Get all news items
- `GET /news/{id}` - Get specific news item by ID
- `POST /news/refresh` - Manually trigger news refresh

## Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **OpenAI Agents SDK** - AI agent orchestration
- **APScheduler** - Background task scheduling
- **Pydantic** - Data validation
- **uv** - Fast Python package manager

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Utility-first CSS
- **Three.js** - 3D graphics
- **React Three Fiber** - React renderer for Three.js
- **Framer Motion** - Animation library
- **Lucide React** - Icon library

## How It Works

1. **News Fetching**: The backend uses OpenAI agents with web search capabilities to find the latest AI news
2. **Summarization**: Each news article is automatically summarized using AI
3. **Storage**: News items are stored in memory with automatic hourly updates
4. **Display**: The frontend fetches news from the API and displays it with a beautiful 3D background
5. **SEO**: Each news page has dynamic metadata for optimal search engine visibility

## Development Notes

- The backend automatically fetches news on startup and every hour
- The frontend uses Next.js App Router with server components for optimal performance
- The 3D background is interactive and responds to mouse movement
- All animations are GPU-accelerated for smooth performance

## License

MIT
