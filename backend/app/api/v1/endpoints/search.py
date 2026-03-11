from fastapi import APIRouter, Query
from app.db.memory import db

router = APIRouter()


@router.get("")
def search_agents(
    q: str = "",
    category: str | None = None,
    model: str | None = None,
    tag: str | None = None,
    price_type: str | None = None,
    min_rating: float | None = None,
    sort: str = "trending",
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
):
    results = [a for a in db.agents if a.get("status") == "live"]

    if q:
        q_lower = q.lower()
        results = [
            a for a in results
            if q_lower in a.get("name", "").lower()
            or q_lower in a.get("tagline", "").lower()
            or q_lower in a.get("description", "").lower()
            or any(q_lower in t.lower() for t in a.get("tags", []))
        ]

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

    sort_keys = {
        "trending": lambda a: a.get("tasks_completed", 0),
        "most_sold": lambda a: a.get("total_sales", 0),
        "top_rated": lambda a: a.get("avg_rating", 0),
        "newest": lambda a: a.get("created_at", ""),
        "most_tasks": lambda a: a.get("tasks_completed", 0),
    }
    results.sort(key=sort_keys.get(sort, sort_keys["trending"]), reverse=True)

    total = len(results)
    start = (page - 1) * limit
    page_results = results[start : start + limit]

    suggestions = []
    if q:
        all_names = [a["name"] for a in db.agents if a.get("status") == "live"]
        suggestions = [n for n in all_names if q.lower() in n.lower()][:5]

    return {"agents": page_results, "total": total, "page": page, "limit": limit, "suggestions": suggestions}
