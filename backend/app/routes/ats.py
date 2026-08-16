import uuid
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Depends, status, Request, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.ats import ATSAnalysis
from app.schemas.ats import (
    ATSAnalyzeRequest, ATSAnalyzeResponse,
    ATSOptimizeRequest, ATSOptimizeResponse
)
from app.services.openai_service import openai_service
from app.services.resume_parser import parse_resume_bytes
from app.utils.file_validator import validate_resume_file
from app.utils.rate_limiter import limiter
from app.config import settings

router = APIRouter(prefix="/ats", tags=["ATS Resume Checker"])

@router.post("/analyze", response_model=ATSAnalyzeResponse)
def analyze_ats(req_body: ATSAnalyzeRequest, request: Request, db: Session = Depends(get_db)):
    """
    Analyzes resume text against a target job title and optional description.
    When job description is omitted, performs a comprehensive General Resume Quality Audit.
    Returns ATS score (0-100), breakdown scores, matched/missing keywords, and improvement steps.
    """
    limiter.check_rate_limit(request, "ats_analyze", max_requests=settings.RATE_LIMIT_ATS_ANALYZE)

    if not req_body.resume_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Resume text is required for ATS analysis."
        )

    try:
        analysis_result = openai_service.analyze_ats(
            resume_text=req_body.resume_text,
            job_title=req_body.job_title or "",
            job_description=req_body.job_description or ""
        )

        # Store in database for analytics / history
        try:
            record = ATSAnalysis(
                id=str(uuid.uuid4()),
                job_title=req_body.job_title or "General Role",
                job_description=req_body.job_description or "General Resume Quality Audit",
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

@router.post("/analyze-file", response_model=ATSAnalyzeResponse)
async def analyze_ats_file(
    request: Request,
    file: UploadFile = File(...),
    job_title: Optional[str] = Form(""),
    job_description: Optional[str] = Form(""),
    db: Session = Depends(get_db)
):
    """
    Directly uploads and parses a PDF, DOCX, or TXT resume file, then runs the canonical ATS scoring pipeline.
    """
    limiter.check_rate_limit(request, "ats_analyze", max_requests=settings.RATE_LIMIT_ATS_ANALYZE)

    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a resume file before continuing."
        )

    safe_filename, ext = validate_resume_file(file)
    contents = await file.read()

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded resume file is empty."
        )

    try:
        extracted_text, basic_fields, count, method = parse_resume_bytes(safe_filename, contents)
    except Exception as pe:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(pe)
        )

    if len(extracted_text.strip()) < 30:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="This file appears to contain scanned or image-based content without selectable text. Please upload a text-based PDF, DOCX, or TXT file."
        )

    try:
        analysis_result = openai_service.analyze_ats(
            resume_text=extracted_text,
            job_title=job_title or "",
            job_description=job_description or ""
        )

        try:
            record = ATSAnalysis(
                id=str(uuid.uuid4()),
                job_title=job_title or "General Role",
                job_description=job_description or "General Resume Quality Audit",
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
            message="ATS file analysis completed successfully."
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
