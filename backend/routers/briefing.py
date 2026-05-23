from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.mimo_client import mimo_chat, extract_json
from database.db import get_db

router = APIRouter(prefix="/api/briefing", tags=["briefing"])


class BriefingRequest(BaseModel):
    topic: str
    briefing_type: str = "daily"  # daily, weekly, research, industry
    audience: str = "professional"


class SummarizeRequest(BaseModel):
    content: str
    length: str = "medium"  # short, medium, detailed
    format: str = "bullets"  # bullets, paragraphs, executive


class TrendRequest(BaseModel):
    industry: str
    timeframe: str = "6 months"


@router.post("/generate")
async def generate_briefing(req: BriefingRequest):
    """Generate a structured briefing on any topic."""
    prompts = {
        "daily": f"""Create a daily briefing for a {req.audience} about: {req.topic}

Return ONLY a JSON object:
{{
  "title": "Daily Briefing: {req.topic}",
  "date": "Today",
  "executive_summary": "2-3 sentence overview",
  "top_stories": [
    {{"headline": "Story title", "summary": "2-3 sentences", "importance": "high|medium|low", "source_type": "news|report|analysis"}}
  ],
  "key_metrics": [
    {{"metric": "Metric name", "value": "Current value", "change": "+5%", "trend": "up|down|stable"}}
  ],
  "action_items": ["Action 1", "Action 2"],
  "watch_list": ["Item to monitor 1", "Item to monitor 2"],
  "quote_of_the_day": "Relevant quote"
}}""",

        "research": f"""Create a comprehensive research briefing about: {req.topic}

Return ONLY a JSON object:
{{
  "title": "Research Briefing: {req.topic}",
  "overview": "3-4 paragraph overview",
  "key_findings": [
    {{"finding": "What was discovered", "significance": "Why it matters", "confidence": "high|medium|low"}}
  ],
  "data_points": [
    {{"statistic": "X%", "context": "What this means"}}
  ],
  "expert_opinions": [
    {{"expert": "Dr. Name", "affiliation": "Institution", "opinion": "Their perspective"}}
  ],
  "implications": ["Implication 1", "Implication 2"],
  "further_reading": ["Topic 1 to explore", "Topic 2"],
  "open_questions": ["Question 1", "Question 2"]
}}""",

        "industry": f"""Create an industry analysis briefing about: {req.topic}

Return ONLY a JSON object:
{{
  "title": "Industry Briefing: {req.topic}",
  "market_overview": "Current state of the industry",
  "major_players": [
    {{"name": "Company", "market_share": "X%", "recent_move": "What they did"}}
  ],
  "trends": [
    {{"trend": "What's happening", "impact": "high|medium|low", "timeline": "short|medium|long term"}}
  ],
  "opportunities": ["Opportunity 1", "Opportunity 2"],
  "threats": ["Threat 1", "Threat 2"],
  "forecast": "6-month outlook",
  "key_events": [
    {{"event": "What happened", "date": "When", "significance": "Why it matters"}}
  ]
}}""",
    }

    prompt = prompts.get(req.briefing_type, prompts["daily"])

    try:
        result = await mimo_chat(prompt, temperature=0.5, max_tokens=3000)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))

    briefing = extract_json(result)

    conn = get_db()
    conn.execute("INSERT INTO briefings (topic, briefing_type, result) VALUES (?, ?, ?)",
                 (req.topic, req.briefing_type, str(result)[:2000]))
    conn.commit()
    conn.close()

    return briefing


@router.post("/summarize")
async def summarize_content(req: SummarizeRequest):
    """Summarize any content."""
    prompt = f"""Summarize this content.

Content: {req.content[:4000]}
Length: {req.length}
Format: {req.format}

Return ONLY a JSON object:
{{
  "title": "Summary title",
  "summary": "Main summary text",
  "key_points": ["point1", "point2", "point3"],
  "statistics": ["stat1", "stat2"],
  "actionable_insights": ["insight1", "insight2"],
  "one_sentence_summary": "The entire content in one sentence",
  "reading_time_saved": "X minutes"
}}"""

    try:
        result = await mimo_chat(prompt, temperature=0.4, max_tokens=2000)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))

    return extract_json(result)


@router.post("/trends")
async def analyze_trends(req: TrendRequest):
    """Analyze trends in an industry."""
    prompt = f"""Analyze trends in {req.industry} over the next {req.timeframe}.

Return ONLY a JSON object:
{{
  "industry": "{req.industry}",
  "current_state": "Where the industry stands now",
  "emerging_trends": [
    {{"trend": "Trend name", "description": "What's happening", "maturity": "emerging|growing|mainstream", "impact_score": 8, "affected_sectors": ["sector1"]}}
  ],
  "declining_trends": ["trend1", "trend2"],
  "technology_drivers": ["tech1", "tech2"],
  "regulatory_changes": ["change1"],
  "investment_flows": "Where money is going",
  "predictions": [
    {{"prediction": "What will happen", "probability": "high|medium|low", "timeline": "when"}}
  ],
  "recommended_actions": ["action1", "action2"]
}}"""

    try:
        result = await mimo_chat(prompt, temperature=0.5, max_tokens=3000)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))

    return extract_json(result)


@router.get("/history")
async def get_history():
    conn = get_db()
    briefings = conn.execute("SELECT * FROM briefings ORDER BY created_at DESC LIMIT 50").fetchall()
    conn.close()
    return [dict(b) for b in briefings]
