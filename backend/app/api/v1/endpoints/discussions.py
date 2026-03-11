from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import get_current_user_id
from app.db.memory import db

router = APIRouter()


class DiscussionCreate(BaseModel):
    title: str
    category: str
    content: str


class ReplyCreate(BaseModel):
    content: str


@router.get("")
def list_discussions(category: str | None = None):
    results = db.discussions
    if category:
        results = [d for d in results if d.get("category") == category]
    return results


@router.get("/{discussion_id}")
def get_discussion(discussion_id: str):
    disc = db.find(db.discussions, "id", discussion_id)
    if not disc:
        raise HTTPException(404, "Discussion not found")
    author = db.find(db.users, "id", disc.get("author_id"))
    replies = disc.get("replies", [])
    enriched_replies = []
    for r in replies:
        reply_author = db.find(db.users, "id", r.get("author_id"))
        enriched_replies.append({
            **r,
            "author": {
                "username": reply_author["username"],
                "display_name": reply_author["display_name"],
                "avatar": reply_author["avatar"],
            } if reply_author else None,
        })
    return {
        **disc,
        "author": {
            "username": author["username"],
            "display_name": author["display_name"],
            "avatar": author["avatar"],
        } if author else None,
        "replies": enriched_replies,
    }


@router.post("")
def create_discussion(data: DiscussionCreate, user_id: str = Depends(get_current_user_id)):
    disc = {
        "id": db.next_id(db.discussions, "disc"),
        "title": data.title,
        "category": data.category,
        "author_id": user_id,
        "content": data.content,
        "reply_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "replies": [],
    }
    db.discussions.append(disc)
    return disc


@router.post("/{discussion_id}/replies")
def add_reply(discussion_id: str, data: ReplyCreate, user_id: str = Depends(get_current_user_id)):
    disc = db.find(db.discussions, "id", discussion_id)
    if not disc:
        raise HTTPException(404, "Discussion not found")

    replies = disc.get("replies", [])
    reply = {
        "id": f"reply-{len(replies) + 100}",
        "author_id": user_id,
        "content": data.content,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    replies.append(reply)
    disc["replies"] = replies
    disc["reply_count"] = len(replies)
    return reply
