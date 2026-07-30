from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import DateTime

from datetime import datetime

from app.database import Base


class AppliedJob(Base):

    __tablename__ = "applied_jobs"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    job_id = Column(
        Integer,
        nullable=False
    )

    applied_at = Column(
        DateTime,
        default=datetime.utcnow
    )