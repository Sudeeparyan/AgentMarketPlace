from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.security import get_current_user_id
from app.db.memory import db

router = APIRouter()

CREDIT_PACKS = [
    {"id": "pack-1", "name": "Starter", "credits": 100, "price": 9.99},
    {"id": "pack-2", "name": "Pro", "credits": 500, "price": 39.99},
    {"id": "pack-3", "name": "Enterprise", "credits": 2000, "price": 129.99},
]


class PurchaseRequest(BaseModel):
    pack_id: str


@router.get("/balance")
def get_balance(user_id: str = Depends(get_current_user_id)):
    user = db.find(db.users, "id", user_id)
    if not user:
        raise HTTPException(404, "User not found")
    return {"credits": user.get("credits", 0), "user_id": user_id}


@router.get("/packs")
def get_credit_packs():
    return CREDIT_PACKS


@router.post("/purchase")
def purchase_credits(data: PurchaseRequest, user_id: str = Depends(get_current_user_id)):
    pack = next((p for p in CREDIT_PACKS if p["id"] == data.pack_id), None)
    if not pack:
        raise HTTPException(404, "Credit pack not found")

    user = db.find(db.users, "id", user_id)
    if not user:
        raise HTTPException(404, "User not found")

    user["credits"] = user.get("credits", 0) + pack["credits"]

    txn = {
        "id": db.next_id(db.transactions, "txn"),
        "user_id": user_id,
        "type": "purchase",
        "amount": pack["credits"],
        "description": f"Credit Pack: {pack['name']} ({pack['credits']} credits)",
        "agent_id": None,
        "created_at": __import__("datetime").datetime.now().isoformat() + "Z",
    }
    db.transactions.append(txn)

    return {"credits": user["credits"], "transaction": txn}


@router.get("/transactions")
def get_transactions(user_id: str = Depends(get_current_user_id)):
    txns = [t for t in db.transactions if t["user_id"] == user_id]
    txns.sort(key=lambda t: t["created_at"], reverse=True)
    return txns
