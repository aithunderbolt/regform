from pydantic import BaseModel, Field, validator
from typing import Optional, List, Any, Dict
from datetime import datetime
import uuid

class FieldConfig(BaseModel):
    field_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    field_type: str  # text, number, email, date, file, textarea, select, checkbox, radio
    label: str
    placeholder: Optional[str] = None
    required: bool = False
    regex_pattern: Optional[str] = None
    regex_error_message: Optional[str] = None
    unique: bool = False
    char_type: Optional[str] = None  # 'english', 'arabic', 'both'
    max_length: Optional[int] = None
    min_length: Optional[int] = None
    # For file fields
    max_file_size_kb: Optional[int] = None
    allowed_file_types: Optional[List[str]] = None
    # For select, radio, checkbox
    options: Optional[List[str]] = None
    # Order for display
    order: int = 0

    class Config:
        json_schema_extra = {
            "example": {
                "field_type": "text",
                "label": "Full Name",
                "required": True,
                "order": 0
            }
        }

class FormCreate(BaseModel):
    title: str
    description: Optional[str] = None
    banner: Optional[str] = None
    fields: List[FieldConfig]
    is_active: bool = True
    start_date: Optional[str] = None  # ISO format: YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS
    end_date: Optional[str] = None

class FormUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    banner: Optional[str] = None
    fields: Optional[List[FieldConfig]] = None
    is_active: Optional[bool] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class FormResponse(BaseModel):
    form_id: str
    title: str
    description: Optional[str]
    banner: Optional[str]
    fields: List[FieldConfig]
    is_active: bool
    start_date: Optional[str]
    end_date: Optional[str]
    created_at: datetime
    updated_at: datetime
    public_link: str
    registration_count: int = 0

    class Config:
        from_attributes = True

class FormListItem(BaseModel):
    form_id: str
    title: str
    description: Optional[str]
    is_active: bool
    start_date: Optional[str]
    end_date: Optional[str]
    created_at: datetime
    updated_at: datetime
    registration_count: int
    public_link: str

class RegistrationSubmit(BaseModel):
    form_id: str
    data: Dict[str, Any]

class RegistrationResponse(BaseModel):
    registration_id: str
    form_id: str
    data: Dict[str, Any]
    submitted_at: datetime
    ip_address: Optional[str] = None

    class Config:
        from_attributes = True

