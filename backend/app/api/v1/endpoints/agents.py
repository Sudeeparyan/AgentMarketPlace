import random
import time
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.core.security import get_current_user_id, get_optional_user_id
from app.db.memory import db

router = APIRouter()


class AgentCreate(BaseModel):
    name: str
    tagline: str
    description: str
    category_id: str
    model_id: str
    tags: list[str] = []
    pricing: dict = {"type": "free", "free_tasks": 999, "price_per_task": 0, "monthly_pro": 0}
    workflow_type: str = "single-prompt"
    tech_stack: list[str] = []


class AgentUpdate(BaseModel):
    name: str | None = None
    tagline: str | None = None
    description: str | None = None
    category_id: str | None = None
    model_id: str | None = None
    tags: list[str] | None = None
    pricing: dict | None = None
    workflow_type: str | None = None
    tech_stack: list[str] | None = None
    status: str | None = None


@router.get("")
def list_agents(
    category: str | None = None,
    model: str | None = None,
    tag: str | None = None,
    price_type: str | None = None,
    min_rating: float | None = None,
    sort: str = "trending",
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    featured: bool | None = None,
):
    results = [a for a in db.agents if a.get("status") == "live"]

    if category:
        results = [a for a in results if a["category_id"] == category]
    if model:
        results = [a for a in results if a.get("model_provider", "").lower() == model.lower()]
    if tag:
        results = [a for a in results if tag.lower() in [t.lower() for t in a.get("tags", [])]]
    if price_type:
        results = [a for a in results if a.get("pricing", {}).get("type") == price_type]
    if min_rating:
        results = [a for a in results if a.get("avg_rating", 0) >= min_rating]
    if featured is not None:
        results = [a for a in results if a.get("is_featured") == featured]

    sort_keys = {
        "trending": lambda a: a.get("tasks_completed", 0),
        "most_sold": lambda a: a.get("total_sales", 0),
        "top_rated": lambda a: a.get("avg_rating", 0),
        "newest": lambda a: a.get("created_at", ""),
    }
    results.sort(key=sort_keys.get(sort, sort_keys["trending"]), reverse=True)

    total = len(results)
    start = (page - 1) * limit
    page_results = results[start : start + limit]

    return {"agents": page_results, "total": total, "page": page, "limit": limit}


@router.get("/featured")
def featured_agents():
    return [a for a in db.agents if a.get("is_featured") and a.get("status") == "live"]


@router.get("/trending")
def trending_agents():
    live = [a for a in db.agents if a.get("status") == "live"]
    live.sort(key=lambda a: a.get("tasks_completed", 0), reverse=True)
    return live[:10]


@router.get("/{agent_id}")
def get_agent(agent_id: str):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")
    seller = db.find(db.users, "id", agent.get("seller_id"))
    seller_info = None
    if seller:
        seller_info = {
            "id": seller["id"],
            "username": seller["username"],
            "display_name": seller["display_name"],
            "avatar": seller["avatar"],
            "reputation_score": seller.get("reputation_score", 0),
        }
    return {**agent, "seller": seller_info}


@router.post("")
def create_agent(data: AgentCreate, user_id: str = Depends(get_current_user_id)):
    model = db.find(db.models, "id", data.model_id)
    slug = data.name.lower().replace(" ", "-")

    agent = {
        "id": db.next_id(db.agents, "agent"),
        "name": data.name,
        "slug": slug,
        "tagline": data.tagline,
        "description": data.description,
        "category_id": data.category_id,
        "model_id": data.model_id,
        "model_name": model["name"] if model else "Unknown",
        "model_provider": model["provider"] if model else "Custom",
        "seller_id": user_id,
        "tags": data.tags,
        "pricing": data.pricing,
        "avg_rating": 0,
        "review_count": 0,
        "total_sales": 0,
        "tasks_completed": 0,
        "uptime_pct": 99.9,
        "avg_response_time_ms": 2000,
        "is_verified": False,
        "is_featured": False,
        "status": "live",
        "workflow_type": data.workflow_type,
        "tech_stack": data.tech_stack,
        "screenshots": [],
        "version": "1.0.0",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    db.agents.append(agent)

    user = db.find(db.users, "id", user_id)
    if user:
        user["total_agents"] = user.get("total_agents", 0) + 1

    return agent


@router.patch("/{agent_id}")
def update_agent(agent_id: str, data: AgentUpdate, user_id: str = Depends(get_current_user_id)):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")
    if agent["seller_id"] != user_id:
        raise HTTPException(403, "Not authorized")

    for field, value in data.model_dump(exclude_none=True).items():
        agent[field] = value
    agent["updated_at"] = datetime.now(timezone.utc).isoformat()
    return agent


@router.delete("/{agent_id}")
def delete_agent(agent_id: str, user_id: str = Depends(get_current_user_id)):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")
    if agent["seller_id"] != user_id:
        raise HTTPException(403, "Not authorized")
    db.agents.remove(agent)
    return {"message": "Agent deleted"}


@router.post("/{agent_id}/run")
def run_agent(agent_id: str, body: dict = {}, user_id: str | None = Depends(get_optional_user_id)):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")

    # Deduct credits if user is authenticated
    cost = agent.get("pricing", {}).get("price_per_task", 1) or 1
    if user_id:
        user = db.find(db.users, "id", user_id)
        if user:
            if user.get("credits", 0) < cost:
                raise HTTPException(402, "Insufficient credits")
            user["credits"] = user.get("credits", 0) - cost
            txn = {
                "id": db.next_id(db.transactions, "txn"),
                "user_id": user_id,
                "type": "agent_run",
                "amount": -cost,
                "description": f"Ran {agent['name']}",
                "agent_id": agent_id,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
            db.transactions.append(txn)

    mock_responses = {
        "OpenAI": "Based on my analysis using GPT-4o, here's what I found:\n\n",
        "Anthropic": "I've carefully analyzed your request. Here are my findings:\n\n",
        "Google": "Using Gemini's multimodal capabilities, I've processed your input:\n\n",
        "DeepSeek": "After deep reasoning about your query, here's my response:\n\n",
        "Meta": "Processing with Llama, I've generated the following:\n\n",
        "Mistral": "Analyzing with Mistral, here's my assessment:\n\n",
        "Cohere": "Using enterprise-grade RAG, here's what I found:\n\n",
        "Alibaba": "Processed with Qwen vision capabilities:\n\n",
    }
    provider = agent.get("model_provider", "OpenAI")
    prefix = mock_responses.get(provider, "Here's my response:\n\n")
    response = prefix + f"This is a mock response from {agent['name']} ({agent['model_name']}). In production, this would call the actual {provider} API to process your request."

    agent["tasks_completed"] = agent.get("tasks_completed", 0) + 1

    return {
        "response": response,
        "model": agent["model_name"],
        "provider": provider,
        "tokens_used": random.randint(150, 800),
        "response_time_ms": random.randint(800, 5000),
    }


@router.get("/{agent_id}/metrics")
def get_agent_metrics(agent_id: str):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")

    days = []
    for i in range(30):
        days.append({
            "date": f"2026-02-{max(1, 28-i):02d}",
            "tasks": random.randint(10, 200),
            "response_time_ms": random.randint(1000, 5000),
        })

    return {
        "uptime_pct": agent.get("uptime_pct", 99.5),
        "avg_response_time_ms": agent.get("avg_response_time_ms", 2500),
        "tasks_completed": agent.get("tasks_completed", 0),
        "total_sales": agent.get("total_sales", 0),
        "daily_metrics": days,
    }
