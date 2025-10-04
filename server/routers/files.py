from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from typing import Optional
import os
import uuid
import shutil

router = APIRouter()

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"}
MAX_BANNER_SIZE = 5 * 1024 * 1024  # 5MB

@router.post("/upload/banner")
async def upload_banner(file: UploadFile = File(...)):
    """Upload a banner image"""
    try:
        # Validate file type
        if file.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(status_code=400, detail="Invalid file type. Only images are allowed.")
        
        # Read file
        contents = await file.read()
        
        # Validate size
        if len(contents) > MAX_BANNER_SIZE:
            raise HTTPException(status_code=400, detail="File too large. Maximum size is 5MB.")
        
        # Generate unique filename
        ext = os.path.splitext(file.filename)[1]
        filename = f"{uuid.uuid4()}{ext}"
        file_path = os.path.join("static", "banners", filename)
        
        # Save file
        with open(file_path, "wb") as f:
            f.write(contents)
        
        return {
            "filename": filename,
            "url": f"/static/banners/{filename}"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload/field")
async def upload_field_file(
    file: UploadFile = File(...),
    form_id: str = Form(...),
    field_id: str = Form(...),
    max_size_kb: Optional[int] = Form(None),
    allowed_types: Optional[str] = Form(None)
):
    """Upload a file for a form field"""
    try:
        # Validate size if specified
        contents = await file.read()
        
        if max_size_kb:
            max_size_bytes = max_size_kb * 1024
            if len(contents) > max_size_bytes:
                raise HTTPException(
                    status_code=400, 
                    detail=f"File too large. Maximum size is {max_size_kb}KB."
                )
        
        # Validate type if specified
        if allowed_types:
            allowed_list = [t.strip() for t in allowed_types.split(",")]
            file_ext = os.path.splitext(file.filename)[1].lower()
            if file_ext not in allowed_list:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid file type. Allowed types: {allowed_types}"
                )
        
        # Create form-specific directory
        upload_dir = os.path.join("static", "uploads", form_id, field_id)
        os.makedirs(upload_dir, exist_ok=True)
        
        # Generate unique filename
        ext = os.path.splitext(file.filename)[1]
        filename = f"{uuid.uuid4()}{ext}"
        file_path = os.path.join(upload_dir, filename)
        
        # Save file
        with open(file_path, "wb") as f:
            f.write(contents)
        
        return {
            "filename": filename,
            "original_name": file.filename,
            "url": f"/static/uploads/{form_id}/{field_id}/{filename}",
            "size": len(contents)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/banners")
def list_banners():
    """List all available banners"""
    try:
        banner_dir = os.path.join("static", "banners")
        if not os.path.exists(banner_dir):
            return []
        
        banners = []
        for filename in os.listdir(banner_dir):
            if os.path.isfile(os.path.join(banner_dir, filename)):
                banners.append({
                    "filename": filename,
                    "url": f"/static/banners/{filename}"
                })
        
        return banners
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

