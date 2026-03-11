from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import get_current_user_id
from app.db.memory import db

router = APIRouter()


class ReviewCreate(BaseModel):
    rating: int
    text: str


@router.get("/agent/{agent_id}")
def get_reviews(agent_id: str):
    reviews = db.find_all(db.reviews, "agent_id", agent_id)
    enriched = []
    for r in reviews:
        user = db.find(db.users, "id", r["user_id"])
        enriched.append({
            **r,
            "user": {
                "username": user["username"],
                "display_name": user["display_name"],
                "avatar": user["avatar"],
            } if user else None,
        })
    return enriched


@router.post("/agent/{agent_id}")
def create_review(agent_id: str, data: ReviewCreate, user_id: str = Depends(get_current_user_id)):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")

    existing = [r for r in db.reviews if r["agent_id"] == agent_id and r["user_id"] == user_id]
    if existing:
        raise HTTPException(400, "You already reviewed this agent")

    if data.rating < 1 or data.rating > 5:
        raise HTTPException(400, "Rating must be between 1 and 5")

    review = {
        "id": db.next_id(db.reviews, "rev"),
        "agent_id": agent_id,
        "user_id": user_id,
        "rating": data.rating,
        "text": data.text,
        "helpful_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.reviews.append(review)

    agent_reviews = db.find_all(db.reviews, "agent_id", agent_id)
    agent["avg_rating"] = round(sum(r["rating"] for r in agent_reviews) / len(agent_reviews), 1)
    agent["review_count"] = len(agent_reviews)

    return review


@router.patch("/{review_id}/helpful")
def toggle_helpful(review_id: str):
    review = db.find(db.reviews, "id", review_id)
    if not review:
        raise HTTPException(404, "Review not found")
    review["helpful_count"] = review.get("helpful_count", 0) + 1
    return review
