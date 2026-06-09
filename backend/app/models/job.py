from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import DateTime

from datetime import datetime

from app.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True)

    title = Column(String)

    company = Column(String)

    location = Column(String)

    description = Column(String)

    skills = Column(String)

    apply_link = Column(String)

    source = Column(String)

    posted_date = Column(String)

    posted_time_ago = Column(String)

    experience_level = Column(String)

    contract_type = Column(String)

    salary = Column(String)

    applications_count = Column(String)

    fetched_at = Column(
        DateTime,
        default=datetime.utcnow
    )