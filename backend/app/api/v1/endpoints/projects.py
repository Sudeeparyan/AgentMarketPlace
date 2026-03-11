from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from app.core.security import get_current_user_id, get_optional_user_id
from app.db.memory import db

router = APIRouter()

VALID_STATUSES = ["idea", "in_progress", "seeking_developer", "claimed", "in_review", "production_ready", "listed"]

STATUS_LABELS = {
    "idea": "💡 Idea",
    "in_progress": "🚧 In Progress",
    "seeking_developer": "🔍 Seeking Developer",
    "claimed": "👥 Claimed",
    "in_review": "🧪 In Review",
    "production_ready": "🚀 Production Ready",
    "listed": "📦 Listed on Marketplace",
}


class ProjectCreate(BaseModel):
    title: str
    idea_description: str
    category_id: str | None = None
    tech_stack: list[str] = []
    ai_models_used: list[str] = []
    ai_tools_used: list[str] = []
    model_id: str | None = None
    repo_url: str | None = None
    completion_percentage: int = 0
    blockers: str = ""
    desired_skills: list[str] = []
    revenue_share: str = "50/50"
    current_status: str = "idea"


class ProjectUpdate(BaseModel):
    title: str | None = None
    idea_description: str | None = None
    category_id: str | None = None
    tech_stack: list[str] | None = None
    ai_models_used: list[str] | None = None
    ai_tools_used: list[str] | None = None
    repo_url: str | None = None
    completion_percentage: int | None = None
    blockers: str | None = None
    desired_skills: list[str] | None = None
    revenue_share: str | None = None
    current_status: str | None = None


class ProjectReviewCreate(BaseModel):
    idea_rating: int
    code_quality_rating: int
    production_readiness_rating: int
    comment: str = ""


def _enrich_project(proj: dict) -> dict:
    poster = db.find(db.users, "id", proj.get("poster_id"))
    claimed_user = None
    if proj.get("claimed_by"):
        claimed_user = db.find(db.users, "id", proj["claimed_by"])
    return {
        **proj,
        "status_label": STATUS_LABELS.get(proj.get("current_status", ""), ""),
        "poster": {
            "username": poster["username"],
            "display_name": poster["display_name"],
            "avatar": poster["avatar"],
        } if poster else None,
        "claimed_user": {
            "username": claimed_user["username"],
            "display_name": claimed_user["display_name"],
            "avatar": claimed_user["avatar"],
        } if claimed_user else None,
    }


@router.get("")
def list_projects(
    status: str | None = None,
    category_id: str | None = None,
    model_provider: str | None = None,
    min_completion: int | None = None,
    max_completion: int | None = None,
    sort: str = "composite_score",
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
):
    results = list(db.projects)

    if status:
        results = [p for p in results if p.get("current_status") == status]
    if category_id:
        results = [p for p in results if p.get("category_id") == category_id]
    if model_provider:
        results = [p for p in results if p.get("model_provider", "").lower() == model_provider.lower()]
    if min_completion is not None:
        results = [p for p in results if p.get("completion_percentage", 0) >= min_completion]
    if max_completion is not None:
        results = [p for p in results if p.get("completion_percentage", 0) <= max_completion]

    sort_keys = {
        "composite_score": lambda p: p.get("composite_score", 0),
        "upvotes": lambda p: p.get("upvotes", 0),
        "newest": lambda p: p.get("created_at", ""),
        "completion": lambda p: p.get("completion_percentage", 0),
        "idea_score": lambda p: p.get("idea_score", 0),
    }
    key_fn = sort_keys.get(sort, sort_keys["composite_score"])
    results.sort(key=key_fn, reverse=True)

    total = len(results)
    start = (page - 1) * limit
    results = results[start : start + limit]

    return {
        "projects": [_enrich_project(p) for p in results],
        "total": total,
        "page": page,
        "limit": limit,
    }


@router.get("/leaderboard")
def project_leaderboard():
    projects = list(db.projects)

    top_ideas = sorted(
        [p for p in projects if p.get("current_status") in ("idea", "in_progress", "seeking_developer")],
        key=lambda p: p.get("upvotes", 0),
        reverse=True,
    )[:10]

    seeking = sorted(
        [p for p in projects if p.get("current_status") == "seeking_developer"],
        key=lambda p: p.get("composite_score", 0),
        reverse=True,
    )[:10]

    completed = sorted(
        [p for p in projects if p.get("current_status") in ("production_ready", "listed", "in_review")],
        key=lambda p: p.get("composite_score", 0),
        reverse=True,
    )[:10]

    # Top rescuers: users who have claimed and progressed projects
    rescuer_stats: dict[str, dict] = {}
    for p in projects:
        claimed_by = p.get("claimed_by")
        if claimed_by and p.get("current_status") in ("claimed", "in_review", "production_ready", "listed"):
            if claimed_by not in rescuer_stats:
                user = db.find(db.users, "id", claimed_by)
                rescuer_stats[claimed_by] = {
                    "user_id": claimed_by,
                    "username": user["username"] if user else "unknown",
                    "display_name": user["display_name"] if user else "Unknown",
                    "avatar": user.get("avatar", "") if user else "",
                    "projects_rescued": 0,
                    "avg_score": 0,
                    "total_score": 0,
                }
            rescuer_stats[claimed_by]["projects_rescued"] += 1
            rescuer_stats[claimed_by]["total_score"] += p.get("composite_score", 0)

    for r in rescuer_stats.values():
        if r["projects_rescued"] > 0:
            r["avg_score"] = round(r["total_score"] / r["projects_rescued"], 1)

    top_rescuers = sorted(rescuer_stats.values(), key=lambda r: r["projects_rescued"], reverse=True)[:10]

    return {
        "top_ideas": [_enrich_project(p) for p in top_ideas],
        "seeking_developer": [_enrich_project(p) for p in seeking],
        "recently_completed": [_enrich_project(p) for p in completed],
        "top_rescuers": top_rescuers,
    }


@router.get("/{project_id}")
def get_project(project_id: str):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")
    return _enrich_project(proj)


@router.post("")
def create_project(data: ProjectCreate, user_id: str = Depends(get_current_user_id)):
    if data.current_status not in VALID_STATUSES:
        raise HTTPException(400, f"Invalid status. Must be one of: {VALID_STATUSES}")

    slug = data.title.lower().replace(" ", "-")[:50]

    model = db.find(db.models, "id", data.model_id) if data.model_id else None

    proj = {
        "id": db.next_id(db.projects, "proj"),
        "title": data.title,
        "slug": slug,
        "idea_description": data.idea_description,
        "current_status": data.current_status,
        "category_id": data.category_id,
        "poster_id": user_id,
        "claimed_by": None,
        "tech_stack": data.tech_stack,
        "ai_models_used": data.ai_models_used,
        "ai_tools_used": data.ai_tools_used,
        "model_id": data.model_id,
        "model_provider": model["provider"] if model else "",
        "repo_url": data.repo_url,
        "completion_percentage": max(0, min(100, data.completion_percentage)),
        "blockers": data.blockers,
        "desired_skills": data.desired_skills,
        "revenue_share": data.revenue_share,
        "screenshots": [],
        "upvotes": 0,
        "upvoted_by": [],
        "idea_score": 0,
        "code_quality_score": 0,
        "production_readiness_score": 0,
        "composite_score": 0,
        "review_count": 0,
        "claim_attempts": 0,
        "reviews": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    db.projects.append(proj)
    return _enrich_project(proj)


@router.patch("/{project_id}")
def update_project(project_id: str, data: ProjectUpdate, user_id: str = Depends(get_current_user_id)):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")
    if proj["poster_id"] != user_id and proj.get("claimed_by") != user_id:
        raise HTTPException(403, "Only the poster or claimed developer can update this project")

    if data.current_status and data.current_status not in VALID_STATUSES:
        raise HTTPException(400, f"Invalid status. Must be one of: {VALID_STATUSES}")

    updates = data.model_dump(exclude_none=True)
    if "completion_percentage" in updates:
        updates["completion_percentage"] = max(0, min(100, updates["completion_percentage"]))
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    proj.update(updates)
    return _enrich_project(proj)


@router.delete("/{project_id}")
def delete_project(project_id: str, user_id: str = Depends(get_current_user_id)):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")
    if proj["poster_id"] != user_id:
        raise HTTPException(403, "Only the poster can delete this project")
    db.projects.remove(proj)
    return {"detail": "Project deleted"}


@router.post("/{project_id}/upvote")
def upvote_project(project_id: str, user_id: str = Depends(get_current_user_id)):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")

    upvoted_by = proj.get("upvoted_by", [])
    if user_id in upvoted_by:
        upvoted_by.remove(user_id)
        proj["upvotes"] = max(0, proj.get("upvotes", 0) - 1)
    else:
        upvoted_by.append(user_id)
        proj["upvotes"] = proj.get("upvotes", 0) + 1
    proj["upvoted_by"] = upvoted_by
    proj["updated_at"] = datetime.now(timezone.utc).isoformat()
    return {"upvotes": proj["upvotes"], "upvoted": user_id in upvoted_by}


@router.post("/{project_id}/claim")
def claim_project(project_id: str, user_id: str = Depends(get_current_user_id)):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")
    if proj.get("current_status") not in ("seeking_developer", "idea", "in_progress"):
        raise HTTPException(400, "This project is not available for claiming")
    if proj["poster_id"] == user_id:
        raise HTTPException(400, "You cannot claim your own project")
    if proj.get("claimed_by"):
        raise HTTPException(400, "This project is already claimed")

    proj["claimed_by"] = user_id
    proj["current_status"] = "claimed"
    proj["claim_attempts"] = proj.get("claim_attempts", 0) + 1
    proj["updated_at"] = datetime.now(timezone.utc).isoformat()
    return _enrich_project(proj)


@router.post("/{project_id}/reviews")
def review_project(project_id: str, data: ProjectReviewCreate, user_id: str = Depends(get_current_user_id)):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")

    for rating in [data.idea_rating, data.code_quality_rating, data.production_readiness_rating]:
        if not 1 <= rating <= 5:
            raise HTTPException(400, "Ratings must be between 1 and 5")

    reviews = proj.get("reviews", [])
    if any(r["reviewer_id"] == user_id for r in reviews):
        raise HTTPException(400, "You have already reviewed this project")

    review = {
        "id": f"prev-{len(reviews) + 100}",
        "reviewer_id": user_id,
        "idea_rating": data.idea_rating,
        "code_quality_rating": data.code_quality_rating,
        "production_readiness_rating": data.production_readiness_rating,
        "comment": data.comment,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    reviews.append(review)
    proj["reviews"] = reviews
    proj["review_count"] = len(reviews)

    # Recalculate scores
    if reviews:
        proj["idea_score"] = round(sum(r["idea_rating"] for r in reviews) / len(reviews), 1)
        proj["code_quality_score"] = round(sum(r["code_quality_rating"] for r in reviews) / len(reviews), 1)
        proj["production_readiness_score"] = round(sum(r["production_readiness_rating"] for r in reviews) / len(reviews), 1)

    # Recalculate composite score
    max_upvotes = max((p.get("upvotes", 0) for p in db.projects), default=1) or 1
    upvote_norm = proj.get("upvotes", 0) / max_upvotes
    proj["composite_score"] = round(
        (proj.get("idea_score", 0) / 5 * 30)
        + (proj.get("code_quality_score", 0) / 5 * 30)
        + (proj.get("completion_percentage", 0) / 100 * 20)
        + (upvote_norm * 20)
    )
    proj["updated_at"] = datetime.now(timezone.utc).isoformat()

    reviewer = db.find(db.users, "id", user_id)
    return {
        **review,
        "reviewer": {
            "username": reviewer["username"],
            "display_name": reviewer["display_name"],
            "avatar": reviewer["avatar"],
        } if reviewer else None,
    }


@router.get("/{project_id}/reviews")
def get_project_reviews(project_id: str):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")

    reviews = proj.get("reviews", [])
    enriched = []
    for r in reviews:
        reviewer = db.find(db.users, "id", r.get("reviewer_id"))
        enriched.append({
            **r,
            "reviewer": {
                "username": reviewer["username"],
                "display_name": reviewer["display_name"],
                "avatar": reviewer["avatar"],
            } if reviewer else None,
        })
    return enriched


@router.patch("/{project_id}/status")
def update_project_status(project_id: str, status: str = Query(...), user_id: str = Depends(get_current_user_id)):
    proj = db.find(db.projects, "id", project_id)
    if not proj:
        raise HTTPException(404, "Project not found")
    if proj["poster_id"] != user_id and proj.get("claimed_by") != user_id:
        raise HTTPException(403, "Only the poster or claimed developer can update status")
    if status not in VALID_STATUSES:
        raise HTTPException(400, f"Invalid status. Must be one of: {VALID_STATUSES}")

    proj["current_status"] = status
    proj["updated_at"] = datetime.now(timezone.utc).isoformat()
    return _enrich_project(proj)
