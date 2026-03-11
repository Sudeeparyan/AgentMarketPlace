from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import get_current_user_id
from app.db.memory import db

router = APIRouter()


class ProfileUpdate(BaseModel):
    display_name: str | None = None
    bio: str | None = None
    ai_stack: list[str] | None = None
    github_url: str | None = None
    skills: list[str] | None = None


@router.get("/{username}")
def get_user_profile(username: str):
    user = db.find(db.users, "username", username)
    if not user:
        raise HTTPException(404, "User not found")

    agents = db.find_all(db.agents, "seller_id", user["id"])
    live_agents = [a for a in agents if a.get("status") == "live"]

    safe = {k: v for k, v in user.items() if k != "password_hash"}
    return {**safe, "agents": live_agents}


@router.patch("/me/profile")
def update_profile(data: ProfileUpdate, user_id: str = Depends(get_current_user_id)):
    user = db.find(db.users, "id", user_id)
    if not user:
        raise HTTPException(404, "User not found")

    for field, value in data.model_dump(exclude_none=True).items():
        user[field] = value
    return {k: v for k, v in user.items() if k != "password_hash"}


@router.get("/{username}/agents")
def get_user_agents(username: str):
    user = db.find(db.users, "username", username)
    if not user:
        raise HTTPException(404, "User not found")
    return db.find_all(db.agents, "seller_id", user["id"])


# Wishlist
@router.post("/me/wishlist/{agent_id}")
def add_wishlist(agent_id: str, user_id: str = Depends(get_current_user_id)):
    if user_id not in db.wishlists:
        db.wishlists[user_id] = []
    if agent_id not in db.wishlists[user_id]:
        db.wishlists[user_id].append(agent_id)
    return {"wishlist": db.wishlists[user_id]}


@router.delete("/me/wishlist/{agent_id}")
def remove_wishlist(agent_id: str, user_id: str = Depends(get_current_user_id)):
    if user_id in db.wishlists and agent_id in db.wishlists[user_id]:
        db.wishlists[user_id].remove(agent_id)
    return {"wishlist": db.wishlists.get(user_id, [])}


@router.get("/me/wishlist")
def get_wishlist(user_id: str = Depends(get_current_user_id)):
    agent_ids = db.wishlists.get(user_id, [])
    agents = [db.find(db.agents, "id", aid) for aid in agent_ids]
    return [a for a in agents if a]
