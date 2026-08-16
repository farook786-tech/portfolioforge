from sqlalchemy import Column, String, Integer, DateTime, JSON, Text
from datetime import datetime
import uuid
from app.database import Base

class ATSAnalysis(Base):
    __tablename__ = "ats_analyses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    resume_id = Column(String(36), nullable=True, index=True)
    job_title = Column(String(255), nullable=True)
    job_description = Column(Text, nullable=True)
    score = Column(Integer, default=0)
    analysis = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
