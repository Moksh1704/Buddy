from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String

from app.database import Base


class Resume(Base):
    __tablename__ = "resume"

    id = Column(Integer, primary_key=True, index=True)

    filename = Column(String, nullable=False)

    skills = Column(String)

    education = Column(String)

    experience = Column(String)