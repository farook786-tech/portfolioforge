from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class SectionAnalysisItem(BaseModel):
    section: str = ""
    status: str = "good"  # good, warning, missing
    score: int = 0
    feedback: str = ""

class ATSAnalysisResult(BaseModel):
    ats_score: int = Field(default=0, ge=0, le=100)
    keyword_match_score: int = Field(default=0, ge=0, le=100)
    skills_match_score: int = Field(default=0, ge=0, le=100)
    experience_match_score: int = Field(default=0, ge=0, le=100)
    formatting_score: int = Field(default=0, ge=0, le=100)
    education_score: int = Field(default=0, ge=0, le=100)
    structure_score: int = Field(default=0, ge=0, le=100)
    matched_keywords: List[str] = Field(default_factory=list)
    missing_keywords: List[str] = Field(default_factory=list)
    matched_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    strengths: List[str] = Field(default_factory=list)
    weaknesses: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
    section_analysis: List[SectionAnalysisItem] = Field(default_factory=list)
    optimized_summary: str = ""

class ATSAnalyzeRequest(BaseModel):
    resume_text: str
    job_title: Optional[str] = ""
    job_description: Optional[str] = ""

class ATSAnalyzeResponse(BaseModel):
    success: bool = True
    analysis: ATSAnalysisResult
    message: Optional[str] = None

class ATSOptimizeRequest(BaseModel):
    resume_text: str
    job_description: Optional[str] = ""

class ATSOptimizeResponse(BaseModel):
    success: bool = True
    optimized_resume: Dict[str, Any]
    message: Optional[str] = None
