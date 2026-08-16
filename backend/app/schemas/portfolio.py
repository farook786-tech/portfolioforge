from typing import List, Optional, Union
from pydantic import BaseModel, Field
from datetime import datetime

class ExperienceItem(BaseModel):
    company: str = ""
    role: str = ""
    startDate: str = ""
    endDate: str = ""
    description: str = ""
    achievements: List[str] = Field(default_factory=list)
    location: str = ""

class InternshipItem(BaseModel):
    company: str = ""
    role: str = ""
    startDate: str = ""
    endDate: str = ""
    duration: str = ""
    location: str = ""
    description: str = ""
    skills: Union[List[str], str] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)

class EducationItem(BaseModel):
    institution: str = ""
    school: str = ""
    degree: str = ""
    field: str = ""
    year: str = ""
    startDate: str = ""
    endDate: str = ""
    grade: str = ""
    cgpa: str = ""

class ProjectItem(BaseModel):
    name: str = ""
    role: str = ""
    description: str = ""
    technologies: Union[List[str], str] = Field(default_factory=list)
    github: str = ""
    demo: str = ""
    achievements: List[str] = Field(default_factory=list)

class CertificationItem(BaseModel):
    name: str = ""
    issuer: str = ""
    year: str = ""
    date: str = ""
    credentialId: str = ""
    url: str = ""

class AchievementItem(BaseModel):
    title: str = ""
    description: str = ""
    year: str = ""
    organization: str = ""

class LanguageItem(BaseModel):
    name: str = ""
    proficiency: str = ""

class CustomSectionItem(BaseModel):
    title: str = ""
    subtitle: str = ""
    date: str = ""
    description: str = ""

class CustomSection(BaseModel):
    id: str = ""
    title: str = ""
    description: str = ""
    items: List[CustomSectionItem] = Field(default_factory=list)

class PortfolioData(BaseModel):
    name: str = ""
    title: str = ""
    summary: str = ""
    about: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    website: str = ""
    photo: str = ""
    skills: List[str] = Field(default_factory=list)
    experience: List[ExperienceItem] = Field(default_factory=list)
    internships: List[InternshipItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    certifications: List[CertificationItem] = Field(default_factory=list)
    achievements: List[AchievementItem] = Field(default_factory=list)
    languages: Union[List[str], List[LanguageItem]] = Field(default_factory=list)
    customSections: List[CustomSection] = Field(default_factory=list)
    sectionOrder: List[str] = Field(default_factory=lambda: [
        "about", "skills", "experience", "internships", "projects", "education", "certifications", "achievements", "languages", "custom"
    ])
    sectionVisibility: dict = Field(default_factory=lambda: {
        "about": True,
        "skills": True,
        "experience": True,
        "internships": True,
        "projects": True,
        "education": True,
        "certifications": True,
        "achievements": True,
        "languages": True,
        "custom": True
    })

class GeneratePortfolioRequest(BaseModel):
    profile: Optional[dict] = Field(default_factory=dict)
    resume_text: Optional[str] = ""
    theme: Optional[str] = "midnight"

class GeneratePortfolioResponse(BaseModel):
    success: bool = True
    portfolio: PortfolioData
    message: Optional[str] = None

class PortfolioCreate(BaseModel):
    name: str
    title: Optional[str] = ""
    theme: Optional[str] = "midnight"
    portfolio_data: PortfolioData

class PortfolioUpdate(BaseModel):
    name: Optional[str] = None
    title: Optional[str] = None
    theme: Optional[str] = None
    portfolio_data: Optional[PortfolioData] = None

class PortfolioResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    name: str
    title: Optional[str] = None
    theme: str
    portfolio_data: PortfolioData
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
