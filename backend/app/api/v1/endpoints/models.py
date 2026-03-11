from fastapi import APIRouter, HTTPException
from app.db.memory import db

router = APIRouter()


@router.get("")
def list_models():
    result = []
    for model in db.models:
        agent_count = len([a for a in db.agents if a.get("model_id") == model["id"] and a.get("status") == "live"])
        agents_on_model = [a for a in db.agents if a.get("model_id") == model["id"] and a.get("status") == "live"]
        avg_rating = 0
        if agents_on_model:
            avg_rating = round(sum(a.get("avg_rating", 0) for a in agents_on_model) / len(agents_on_model), 1)
        top_agents = sorted(agents_on_model, key=lambda a: a.get("total_sales", 0), reverse=True)[:3]
        result.append({**model, "agent_count": agent_count, "avg_agent_rating": avg_rating, "top_agents": top_agents})
    return result


@router.get("/{model_slug}")
def get_model(model_slug: str):
    model = db.find(db.models, "slug", model_slug)
    if not model:
        raise HTTPException(404, "Model not found")
    agents = [a for a in db.agents if a.get("model_id") == model["id"] and a.get("status") == "live"]
    return {**model, "agents": agents}
