from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from datetime import datetime
from app.schemas.portfolio import PortfolioData

class LinkItem(BaseModel):
    label: str = ""
    url: str = ""

ResumeData = PortfolioData

class ResumeCreate(BaseModel):
    name: str
    template: Optional[str] = "ats-classic"
    resume_data: PortfolioData

class ResumeUpdate(BaseModel):
    name: Optional[str] = None
    template: Optional[str] = None
    resume_data: Optional[PortfolioData] = None

class ResumeResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    name: str
    template: str
    resume_data: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ResumeParseResponse(BaseModel):
    success: bool = True
    filename: str
    file_type: str = ""
    pages: int = 1
    characters: int = 0
    method: str = ""
    text: str
    extracted_fields: Dict[str, Any] = Field(default_factory=dict)
    message: Optional[str] = None

class ResumeDebugParseResponse(BaseModel):
    success: bool = True
    filename: str
    file_type: str
    pages: int
    characters: int
    method: str
    preview: str
    extracted_fields: Dict[str, Any]
