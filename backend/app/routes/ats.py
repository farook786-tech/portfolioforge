import uuid
from fastapi import APIRouter, HTTPException, Depends, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.ats import ATSAnalysis
from app.schemas.ats import (
    ATSAnalyzeRequest, ATSAnalyzeResponse,
    ATSOptimizeRequest, ATSOptimizeResponse
)
from app.services.openai_service import openai_service
from app.utils.rate_limiter import limiter
from app.config import settings

router = APIRouter(prefix="/ats", tags=["ATS Resume Checker"])

@router.post("/analyze", response_model=ATSAnalyzeResponse)
def analyze_ats(req_body: ATSAnalyzeRequest, request: Request, db: Session = Depends(get_db)):
    """
    Analyzes resume text against a job title and description.
    Returns ATS score (0-100), breakdown scores, matched/missing keywords, and improvement steps.
    """
    limiter.check_rate_limit(request, "ats_analyze", max_requests=settings.RATE_LIMIT_ATS_ANALYZE)

    if not req_body.resume_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Resume text is required for ATS analysis."
        )
    if not req_body.job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Job description is required for ATS analysis."
        )

    try:
        analysis_result = openai_service.analyze_ats(
            resume_text=req_body.resume_text,
            job_title=req_body.job_title or "",
            job_description=req_body.job_description
        )

        # Store in database for analytics / history
        try:
            record = ATSAnalysis(
                id=str(uuid.uuid4()),
                job_title=req_body.job_title,
                job_description=req_body.job_description,
                score=analysis_result.ats_score,
                analysis=analysis_result.model_dump()
            )
            db.add(record)
            db.commit()
        except Exception as dbe:
            print(f"Failed to persist ATS analysis record: {dbe}")
            db.rollback()

        return ATSAnalyzeResponse(
            success=True,
            analysis=analysis_result,
            message="ATS analysis completed successfully."
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Server error during ATS analysis: {str(e)}"
        )

@router.post("/optimize", response_model=ATSOptimizeResponse)
def optimize_resume(req_body: ATSOptimizeRequest, request: Request):
    """
    Produces an ATS-optimized summary and bullet points based strictly on existing factual resume data.
    """
    limiter.check_rate_limit(request, "ats_optimize", max_requests=settings.RATE_LIMIT_ATS_OPTIMIZE)

    if not req_body.resume_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Resume text is required."
        )
    if not req_body.job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Job description is required."
        )

    try:
        optimized_data = openai_service.optimize_resume(
            resume_text=req_body.resume_text,
            job_description=req_body.job_description
        )
        return ATSOptimizeResponse(
            success=True,
            optimized_resume=optimized_data,
            message="Resume optimized successfully."
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Server error during resume optimization: {str(e)}"
        )
