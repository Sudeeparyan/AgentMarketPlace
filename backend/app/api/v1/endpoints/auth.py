from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.db.memory import db

router = APIRouter()


class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    display_name: str
    role: str = "buyer"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


@router.post("/register")
def register(req: RegisterRequest):
    if db.find(db.users, "email", req.email):
        raise HTTPException(400, "Email already registered")
    if db.find(db.users, "username", req.username):
        raise HTTPException(400, "Username already taken")

    user = {
        "id": db.next_id(db.users, "user"),
        "username": req.username,
        "email": req.email,
        "password_hash": hash_password(req.password),
        "display_name": req.display_name,
        "bio": "",
        "avatar": f"https://api.dicebear.com/7.x/avataaars/svg?seed={req.username}",
        "role": req.role,
        "ai_stack": [],
        "github_url": "",
        "skills": [],
        "reputation_score": 0,
        "total_sales": 0,
        "total_agents": 0,
        "badges": [],
        "credits": 100,
        "is_admin": False,
        "is_banned": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.users.append(user)

    tokens = _issue_tokens(user["id"])
    return {**tokens, "user": _safe_user(user)}


@router.post("/login")
def login(req: LoginRequest):
    user = db.find(db.users, "email", req.email)
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    if user.get("is_banned"):
        raise HTTPException(403, "Account is banned")

    tokens = _issue_tokens(user["id"])
    return {**tokens, "user": _safe_user(user)}


@router.post("/refresh")
def refresh(req: RefreshRequest):
    payload = decode_token(req.refresh_token)
    if payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid refresh token")
    user_id = payload.get("sub")
    user = db.find(db.users, "id", user_id)
    if not user:
        raise HTTPException(401, "User not found")
    tokens = _issue_tokens(user_id)
    return tokens


@router.get("/me")
def me(user_id: str = __import__("fastapi").Depends(__import__("app.core.security", fromlist=["get_current_user_id"]).get_current_user_id)):
    user = db.find(db.users, "id", user_id)
    if not user:
        raise HTTPException(404, "User not found")
    return _safe_user(user)


@router.post("/logout")
def logout():
    return {"message": "Logged out successfully"}


def _issue_tokens(user_id: str) -> dict:
    return {
        "access_token": create_access_token({"sub": user_id}),
        "refresh_token": create_refresh_token({"sub": user_id}),
        "token_type": "bearer",
    }


def _safe_user(user: dict) -> dict:
    return {k: v for k, v in user.items() if k != "password_hash"}
