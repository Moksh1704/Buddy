import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, Integer, String
from sqlalchemy.dialects.postgresql import JSON, UUID
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.db.database import Base


class DiscoveryRun(Base):
    __tablename__ = "discovery_runs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    providers_used: Mapped[list | None] = mapped_column(JSON, nullable=True)
    total_jobs_fetched: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_unique_jobs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_eligible_jobs: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    average_match_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="running", nullable=False)
    duration_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)

    def __repr__(self) -> str:
        return (
            f"<DiscoveryRun(id={self.id}, status={self.status!r}, "
            f"total_eligible_jobs={self.total_eligible_jobs})>"
        )