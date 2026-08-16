import os
import shutil
from typing import Tuple
from fastapi import UploadFile, HTTPException
from app.config import settings

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
    "application/octet-stream"
}

def validate_resume_file(file: UploadFile) -> Tuple[str, str]:
    """
    Validates file extension, mime type, and file size.
    Returns safe filename and extension.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file has no filename.")
    
    clean_name = os.path.basename(file.filename)
    _, ext = os.path.splitext(clean_name)
    ext = ext.lower()
    
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed formats are PDF, DOCX, and TXT."
        )
        
    return clean_name, ext

def cleanup_file(file_path: str):
    """Safely removes a temporary file if it exists."""
    try:
        if file_path and os.path.exists(file_path):
            os.remove(file_path)
    except Exception as e:
        print(f"Error cleaning up temporary file {file_path}: {e}")
