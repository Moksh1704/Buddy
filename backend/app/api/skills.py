from fastapi import APIRouter

router = APIRouter(
    prefix="/skills",
    tags=["Skills"]
)

@router.get("/health")
async def skills_health():
    return {
        "status": "ok",
        "message": "Skills API placeholder. Endpoints will be added in a future release."
    }