from sqlalchemy import Column, String, DateTime, JSON, Text
from datetime import datetime
import uuid
from app.database import Base

class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), nullable=True, index=True)
    name = Column(String(255), nullable=False)
    title = Column(String(255), nullable=True)
    theme = Column(String(50), default="midnight")
    portfolio_data = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
