from fastapi import APIRouter, HTTPException, status, Request
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from app.schemas.portfolio import GeneratePortfolioRequest, GeneratePortfolioResponse, PortfolioData
from app.services.openai_service import openai_service
from app.utils.rate_limiter import limiter
from app.config import settings

router = APIRouter(prefix="/ai", tags=["AI Portfolio"])

class ExtractResumeRequest(BaseModel):
    resume_text: str = Field(..., description="Raw text extracted from uploaded resume")
    photo: Optional[str] = ""

class ExtractResumeResponse(BaseModel):
    success: bool = True
    extracted_data: PortfolioData
    message: Optional[str] = None

@router.post("/extract-resume", response_model=ExtractResumeResponse)
def extract_resume_details(req_body: ExtractResumeRequest, request: Request):
    """
    Extracts all structured professional details (personal info, summary, experience,
    education, skills, projects, certifications, achievements) directly from raw resume text
    with zero hallucination.
    """
    limiter.check_rate_limit(request, "ai_extract", max_requests=settings.RATE_LIMIT_AI_EXTRACT)

    if not req_body.resume_text or len(req_body.resume_text.strip()) < 30:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="We could not extract sufficient text from this resume. Please upload a valid text-based resume."
        )

    try:
        portfolio_data = openai_service.extract_structured_resume(
            resume_text=req_body.resume_text,
            photo=req_body.photo or ""
        )
        return ExtractResumeResponse(
            success=True,
            extracted_data=portfolio_data,
            message="Resume details successfully extracted."
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Server error while extracting resume details: {str(e)}"
        )

@router.post("/generate-portfolio", response_model=GeneratePortfolioResponse)
def generate_ai_portfolio(req_body: GeneratePortfolioRequest, request: Request):
    """
    Generates a structured portfolio from profile inputs and resume content.
    Strictly follows facts without inventing credentials.
    """
    limiter.check_rate_limit(request, "ai_generate", max_requests=settings.RATE_LIMIT_AI_GENERATE)

    try:
        portfolio_data = openai_service.generate_portfolio(
            profile=req_body.profile or {},
            resume_text=req_body.resume_text or "",
            theme=req_body.theme or "midnight"
        )
        return GeneratePortfolioResponse(
            success=True,
            portfolio=portfolio_data,
            message="Portfolio generated successfully."
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Server error while generating your portfolio: {str(e)}"
        )
