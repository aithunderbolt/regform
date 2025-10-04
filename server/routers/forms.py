from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from models.schemas import FormCreate, FormResponse, FormUpdate, FormListItem
from db.database import (
    create_form, get_all_forms, get_form_by_id, 
    update_form, delete_form, duplicate_form, get_registration_count
)
import os

router = APIRouter()

def get_public_link(form_id: str) -> str:
    """Generate public link for a form"""
    base_url = os.getenv("BASE_URL", "http://localhost:5173")
    return f"{base_url}/register/{form_id}"

@router.post("/create", response_model=FormResponse)
def create_new_form(form: FormCreate):
    """Create a new registration form"""
    try:
        # Sort fields by order and convert to dict
        sorted_fields = sorted(form.fields, key=lambda x: x.order)
        fields_list = [field.model_dump() for field in sorted_fields]
        
        form_data = create_form(
            title=form.title,
            description=form.description,
            banner=form.banner,
            fields=fields_list,
            is_active=form.is_active,
            start_date=form.start_date,
            end_date=form.end_date
        )
        
        return FormResponse(
            **form_data,
            public_link=get_public_link(form_data['form_id']),
            registration_count=0
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=List[FormListItem])
def list_forms(
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None)
):
    """List all forms with optional filtering"""
    try:
        forms = get_all_forms()
        
        # Apply filters
        if search:
            search_lower = search.lower()
            forms = [f for f in forms if search_lower in f['title'].lower() or 
                    (f['description'] and search_lower in f['description'].lower())]
        
        if is_active is not None:
            forms = [f for f in forms if f['is_active'] == is_active]
        
        # Get registration counts
        result = []
        for form in forms:
            result.append(FormListItem(
                form_id=form['form_id'],
                title=form['title'],
                description=form['description'],
                is_active=form['is_active'],
                start_date=form.get('start_date'),
                end_date=form.get('end_date'),
                created_at=form['created_at'],
                updated_at=form['updated_at'],
                registration_count=get_registration_count(form['form_id']),
                public_link=get_public_link(form['form_id'])
            ))
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{form_id}", response_model=FormResponse)
def get_form(form_id: str):
    """Get a specific form by ID"""
    form = get_form_by_id(form_id)
    if not form:
        raise HTTPException(status_code=404, detail="Form not found")
    
    return FormResponse(
        **form,
        public_link=get_public_link(form['form_id']),
        registration_count=get_registration_count(form['form_id'])
    )

@router.put("/{form_id}", response_model=FormResponse)
def update_existing_form(form_id: str, form_update: FormUpdate):
    """Update an existing form"""
    try:
        update_data = form_update.model_dump(exclude_unset=True)
        
        if 'fields' in update_data and update_data['fields']:
            # Sort fields by order (they're already dicts after model_dump)
            sorted_fields = sorted(update_data['fields'], key=lambda x: x.get('order', 0))
            update_data['fields'] = sorted_fields
        
        updated_form = update_form(form_id, **update_data)
        
        if not updated_form:
            raise HTTPException(status_code=404, detail="Form not found")
        
        return FormResponse(
            **updated_form,
            public_link=get_public_link(updated_form['form_id']),
            registration_count=get_registration_count(updated_form['form_id'])
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{form_id}/duplicate", response_model=FormResponse)
def duplicate_existing_form(form_id: str):
    """Duplicate an existing form"""
    try:
        new_form = duplicate_form(form_id)
        if not new_form:
            raise HTTPException(status_code=404, detail="Form not found")
        
        return FormResponse(
            **new_form,
            public_link=get_public_link(new_form['form_id']),
            registration_count=0
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{form_id}")
def delete_existing_form(form_id: str):
    """Delete a form and all its data"""
    try:
        success = delete_form(form_id)
        if not success:
            raise HTTPException(status_code=404, detail="Form not found")
        
        return {"message": "Form deleted successfully", "form_id": form_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

