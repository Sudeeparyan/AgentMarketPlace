from fastapi import APIRouter
from app.db.memory import db

router = APIRouter()


@router.get("")
def get_leaderboard():
    board = db.leaderboard

    def enrich_agent_entries(entries):
        enriched = []
        for entry in entries:
            agent = db.find(db.agents, "id", entry.get("agent_id"))
            if agent:
                enriched.append({**entry, "agent_name": agent["name"], "model_name": agent.get("model_name"), "model_provider": agent.get("model_provider")})
        return enriched

    def enrich_builder_entries(entries):
        enriched = []
        for entry in entries:
            user = db.find(db.users, "id", entry.get("user_id"))
            if user:
                enriched.append({**entry, "username": user["username"], "display_name": user["display_name"], "avatar": user["avatar"]})
        return enriched

    return {
        "most_sold": enrich_agent_entries(board.get("most_sold", [])),
        "top_rated": enrich_agent_entries(board.get("top_rated", [])),
        "trending": enrich_agent_entries(board.get("trending", [])),
        "top_builders": enrich_builder_entries(board.get("top_builders", [])),
        "model_popularity": board.get("model_popularity", []),
    }


@router.get("/by-model/{provider}")
def get_model_leaderboard(provider: str):
    agents = [a for a in db.agents if a.get("model_provider", "").lower() == provider.lower() and a.get("status") == "live"]
    agents.sort(key=lambda a: a.get("total_sales", 0), reverse=True)
    return agents[:10]
