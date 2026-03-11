from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import get_current_user_id
from app.db.memory import db

router = APIRouter()


def _require_admin(user_id: str = Depends(get_current_user_id)):
    user = db.find(db.users, "id", user_id)
    if not user or not user.get("is_admin"):
        raise HTTPException(403, "Admin access required")
    return user_id


@router.get("/users")
def admin_list_users(user_id: str = Depends(_require_admin)):
    return [{k: v for k, v in u.items() if k != "password_hash"} for u in db.users]


@router.patch("/users/{target_id}/ban")
def admin_ban_user(target_id: str, user_id: str = Depends(_require_admin)):
    user = db.find(db.users, "id", target_id)
    if not user:
        raise HTTPException(404, "User not found")
    user["is_banned"] = not user.get("is_banned", False)
    return {"id": target_id, "is_banned": user["is_banned"]}


@router.patch("/users/{target_id}/role")
def admin_change_role(target_id: str, role: str, user_id: str = Depends(_require_admin)):
    user = db.find(db.users, "id", target_id)
    if not user:
        raise HTTPException(404, "User not found")
    user["role"] = role
    return {"id": target_id, "role": role}


@router.patch("/agents/{agent_id}/verify")
def admin_verify_agent(agent_id: str, user_id: str = Depends(_require_admin)):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")
    agent["is_verified"] = not agent.get("is_verified", False)
    return {"id": agent_id, "is_verified": agent["is_verified"]}


@router.patch("/agents/{agent_id}/feature")
def admin_feature_agent(agent_id: str, user_id: str = Depends(_require_admin)):
    agent = db.find(db.agents, "id", agent_id)
    if not agent:
        raise HTTPException(404, "Agent not found")
    agent["is_featured"] = not agent.get("is_featured", False)
    return {"id": agent_id, "is_featured": agent["is_featured"]}


@router.get("/stats")
def admin_stats(user_id: str = Depends(_require_admin)):
    return {
        "total_users": len(db.users),
        "total_agents": len(db.agents),
        "live_agents": len([a for a in db.agents if a.get("status") == "live"]),
        "total_reviews": len(db.reviews),
        "total_discussions": len(db.discussions),
    }
