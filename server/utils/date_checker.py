from datetime import datetime
from typing import Optional

def is_form_active_by_date(start_date: Optional[str], end_date: Optional[str]) -> tuple[bool, Optional[str]]:
    """
    Check if a form should be active based on start and end dates.
    Returns (is_active, message)
    """
    now = datetime.utcnow()
    
    # If no dates specified, form is controlled by is_active flag only
    if not start_date and not end_date:
        return True, None
    
    # Check start date
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
            if now < start_dt:
                return False, f"This form will open on {start_dt.strftime('%B %d, %Y at %I:%M %p UTC')}"
        except (ValueError, AttributeError):
            pass  # Invalid date format, ignore
    
    # Check end date
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
            if now > end_dt:
                return False, f"This form closed on {end_dt.strftime('%B %d, %Y at %I:%M %p UTC')}"
        except (ValueError, AttributeError):
            pass  # Invalid date format, ignore
    
    return True, None

def get_form_status_message(is_active: bool, start_date: Optional[str], end_date: Optional[str]) -> Optional[str]:
    """Get a user-friendly status message for a form"""
    if not is_active:
        return "This form is currently inactive"
    
    is_date_active, date_message = is_form_active_by_date(start_date, end_date)
    
    if not is_date_active:
        return date_message
    
    # Form is active, show schedule if available
    if start_date or end_date:
        messages = []
        if start_date:
            try:
                start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
                messages.append(f"Opens: {start_dt.strftime('%b %d, %Y %I:%M %p')}")
            except:
                pass
        if end_date:
            try:
                end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
                messages.append(f"Closes: {end_dt.strftime('%b %d, %Y %I:%M %p')}")
            except:
                pass
        
        if messages:
            return " | ".join(messages)
    
    return None

