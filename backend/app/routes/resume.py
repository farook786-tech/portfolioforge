import uuid
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, status, Response, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.resume import Resume
from app.schemas.resume import (
    ResumeCreate,
    ResumeUpdate,
    ResumeResponse,
    ResumeParseResponse,
    ResumeDebugParseResponse
)
from app.services.resume_parser import parse_resume_bytes, extract_basic_entities
from app.services.docx_exporter import create_resume_docx
from app.utils.file_validator import validate_resume_file
from app.utils.rate_limiter import limiter
from app.config import settings

router = APIRouter(prefix="/resume", tags=["Resume Builder & Parser"])

@router.post("/parse", response_model=ResumeParseResponse)
async def parse_resume(
    request: Request,
    file: Optional[UploadFile] = File(None),
    resume: Optional[UploadFile] = File(None),
    profile_photo: Optional[UploadFile] = File(None)
):
    """
    Parses an uploaded PDF, DOCX, or TXT resume across all pages and extracts normalized text and metadata.
    Accepts multipart field 'file' (or 'resume') and optional 'profile_photo'.
    """
    limiter.check_rate_limit(request, "resume_parse", max_requests=settings.RATE_LIMIT_RESUME_PARSE)
    upload_file = file or resume
    if not upload_file or not upload_file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a resume file before continuing."
        )

    safe_filename, ext = validate_resume_file(upload_file)
    contents = await upload_file.read()
    
    print(f"[RESUME_UPLOAD] Received field={'file' if file else 'resume'} filename={safe_filename} type={ext} size_bytes={len(contents)}")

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
        
        print(f"[RESUME_PARSE] Parsed successfully. filename={safe_filename} method={method} pages_or_blocks={count} characters={len(extracted_text)}")

        if len(extracted_text.strip()) < 30:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="We could not extract sufficient text from this resume. Please upload a text-based document."
            )

        return ResumeParseResponse(
            success=True,
            filename=safe_filename,
            file_type=ext.lstrip('.'),
            pages=count,
            characters=len(extracted_text),
            method=method,
            text=extracted_text,
            extracted_fields=basic_fields,
            message="Resume parsed successfully."
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Failed to parse resume: {str(e)}"
        )

@router.post("/debug-parse", response_model=ResumeDebugParseResponse)
async def debug_parse_resume(
    file: Optional[UploadFile] = File(None),
    resume: Optional[UploadFile] = File(None)
):
    """
    Development-only endpoint for debugging resume text extraction without invoking OpenAI.
    """
    upload_file = file or resume
    if not upload_file or not upload_file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a resume file to debug parse."
        )

    safe_filename, ext = validate_resume_file(upload_file)
    contents = await upload_file.read()
    extracted_text, basic_fields, count, method = parse_resume_bytes(safe_filename, contents)

    return ResumeDebugParseResponse(
        success=True,
        filename=safe_filename,
        file_type=ext.lstrip('.'),
        pages=count,
        characters=len(extracted_text),
        method=method,
        preview=extracted_text[:400] + ("..." if len(extracted_text) > 400 else ""),
        extracted_fields=basic_fields
    )

@router.post("", response_model=ResumeResponse)
def save_resume(resume_in: ResumeCreate, db: Session = Depends(get_db)):
    """Saves a new resume to the database."""
    try:
        resume_record = Resume(
            id=str(uuid.uuid4()),
            name=resume_in.name,
            template=resume_in.template or "ats-classic",
            resume_data=resume_in.resume_data.model_dump()
        )
        db.add(resume_record)
        db.commit()
        db.refresh(resume_record)
        return resume_record
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save resume: {str(e)}")

@router.get("/{id}", response_model=ResumeResponse)
def get_resume(id: str, db: Session = Depends(get_db)):
    """Retrieves a resume by ID."""
    resume_record = db.query(Resume).filter(Resume.id == id).first()
    if not resume_record:
        raise HTTPException(status_code=404, detail="Resume not found.")
    return resume_record

@router.put("/{id}", response_model=ResumeResponse)
def update_resume(id: str, resume_update: ResumeUpdate, db: Session = Depends(get_db)):
    """Updates an existing resume."""
    resume_record = db.query(Resume).filter(Resume.id == id).first()
    if not resume_record:
        raise HTTPException(status_code=404, detail="Resume not found.")
    
    if resume_update.name is not None:
        resume_record.name = resume_update.name
    if resume_update.template is not None:
        resume_record.template = resume_update.template
    if resume_update.resume_data is not None:
        resume_record.resume_data = resume_update.resume_data.model_dump()

    db.commit()
    db.refresh(resume_record)
    return resume_record

@router.delete("/{id}")
def delete_resume(id: str, db: Session = Depends(get_db)):
    """Deletes a resume."""
    resume_record = db.query(Resume).filter(Resume.id == id).first()
    if not resume_record:
        raise HTTPException(status_code=404, detail="Resume not found.")
    
    db.delete(resume_record)
    db.commit()
    return {"success": True, "message": "Resume deleted successfully."}

@router.post("/export-docx")
def export_docx(data: dict):
    """Generates and returns an ATS-compliant DOCX file stream."""
    try:
        buffer = create_resume_docx(data)
        filename = f"{data.get('name', 'resume').lower().replace(' ', '-')}-resume.docx"
        return Response(
            content=buffer.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate DOCX: {str(e)}")
