# app/models/resume.py

from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Text
from sqlalchemy import DateTime

from sqlalchemy.dialects.postgresql import JSONB

from datetime import datetime

from app.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)

    filename = Column(String)
    name = Column(String)
    email = Column(String)
    phone = Column(String)
    summary = Column(Text)

    skills = Column(JSONB)
    projects = Column(JSONB)
    experience = Column(JSONB)
    education = Column(JSONB)
    certifications = Column(JSONB)

    uploaded_at = Column(
        DateTime,
        default=datetime.utcnow
    )