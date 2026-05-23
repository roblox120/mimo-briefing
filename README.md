# MiMo Briefing — AI Daily Briefing & Research Assistant

[![MiMo V2.5](https://img.shields.io/badge/Powered%20by-MiMo%20V2.5-sky)](https://mimo.xiaomi.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> AI-powered briefing generator that creates structured daily briefings, research summaries, industry analyses, and content summaries using MiMo V2.5 reasoning.

## Features

- **Daily Briefing** — Top stories, key metrics, action items, watch lists
- **Research Briefing** — Key findings, data points, expert opinions, open questions
- **Industry Analysis** — Major players, trends, opportunities, threats, forecasts
- **Content Summarizer** — Condense any text with key points and actionable insights
- **Audience-Aware** — Adapts tone for professional, executive, technical, or general audiences

## Quick Start

```bash
git clone https://github.com/yourusername/mimo-briefing.git
cd mimo-briefing
cp .env.example .env
# Edit .env with your MiMo API key

cd backend && pip install -r requirements.txt
export MIMO_API_KEY=your-key
uvicorn main:app --host 0.0.0.0 --port 8000 &

cd ../frontend && npm install && npm run dev
```

Visit http://localhost:3000

## Tech Stack

- **Backend:** FastAPI + SQLite + httpx
- **Frontend:** Next.js 14 + Tailwind CSS
- **AI:** MiMo V2.5 (Xiaomi)
- **Docker:** docker-compose support

## License

MIT License
