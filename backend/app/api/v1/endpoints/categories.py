from fastapi import APIRouter, HTTPException
from app.db.memory import db

router = APIRouter()


@router.get("")
def list_categories():
    return db.categories


@router.get("/{category_id}")
def get_category(category_id: str):
    cat = db.find(db.categories, "id", category_id)
    if not cat:
        cat = db.find(db.categories, "slug", category_id)
    if not cat:
        raise HTTPException(404, "Category not found")
    agents = db.find_all(db.agents, "category_id", cat["id"])
    live_agents = [a for a in agents if a.get("status") == "live"]
    return {**cat, "agents": live_agents}
