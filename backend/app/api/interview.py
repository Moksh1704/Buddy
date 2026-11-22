from fastapi import APIRouter

router = APIRouter(
    prefix="/interview",
    tags=["Interview"]
)

@router.get("/health")
async def interview_health():
    return {
        "message": "Interview API coming soon"
    }