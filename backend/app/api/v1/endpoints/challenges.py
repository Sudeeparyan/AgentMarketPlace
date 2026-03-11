from fastapi import APIRouter, HTTPException
from app.db.memory import db

router = APIRouter()


@router.get("")
def list_challenges():
    return db.challenges


@router.get("/{challenge_id}")
def get_challenge(challenge_id: str):
    challenge = db.find(db.challenges, "id", challenge_id)
    if not challenge:
        raise HTTPException(404, "Challenge not found")
    return challenge
