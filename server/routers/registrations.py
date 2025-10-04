from fastapi import APIRouter, HTTPException, Request, Response
from typing import List
from models.schemas import RegistrationSubmit, RegistrationResponse
from db.database import save_registration, get_registrations, get_form_by_id
from utils.validators import validate_registration_data
from utils.exporters import export_to_csv, export_to_excel
from utils.date_checker import is_form_active_by_date
import io

router = APIRouter()

@router.post("/submit", response_model=RegistrationResponse)
async def submit_registration(registration: RegistrationSubmit, request: Request):
    """Submit a new registration"""
    try:
        # Get form to validate against
        form = get_form_by_id(registration.form_id)
        if not form:
            raise HTTPException(status_code=404, detail="Form not found")
        
        # Check if form is manually inactive
        if not form['is_active']:
            raise HTTPException(status_code=400, detail="This form is no longer accepting registrations")
        
        # Check if form is active based on dates
        is_date_active, date_message = is_form_active_by_date(
            form.get('start_date'), 
            form.get('end_date')
        )
        if not is_date_active:
            raise HTTPException(status_code=400, detail=date_message or "This form is not currently accepting registrations")
        
        # Validate registration data
        validation_errors = validate_registration_data(registration.data, form['fields'])
        if validation_errors:
            raise HTTPException(status_code=400, detail={"errors": validation_errors})
        
        # Get client IP
        ip_address = request.client.host if request.client else None
        
        # Save registration
        saved = save_registration(registration.form_id, registration.data, ip_address)
        
        return RegistrationResponse(**saved)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{form_id}", response_model=List[RegistrationResponse])
def get_form_registrations(form_id: str):
    """Get all registrations for a form"""
    try:
        # Check if form exists
        form = get_form_by_id(form_id)
        if not form:
            raise HTTPException(status_code=404, detail="Form not found")
        
        registrations = get_registrations(form_id)
        return [RegistrationResponse(**reg) for reg in registrations]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{form_id}/download/csv")
def download_csv(form_id: str):
    """Download registrations as CSV"""
    try:
        form = get_form_by_id(form_id)
        if not form:
            raise HTTPException(status_code=404, detail="Form not found")
        
        registrations = get_registrations(form_id)
        csv_data = export_to_csv(registrations, form['fields'])
        
        return Response(
            content=csv_data,
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename=registrations_{form_id}.csv"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{form_id}/download/excel")
def download_excel(form_id: str):
    """Download registrations as Excel"""
    try:
        form = get_form_by_id(form_id)
        if not form:
            raise HTTPException(status_code=404, detail="Form not found")
        
        registrations = get_registrations(form_id)
        excel_data = export_to_excel(registrations, form['fields'])
        
        return Response(
            content=excel_data,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": f"attachment; filename=registrations_{form_id}.xlsx"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

