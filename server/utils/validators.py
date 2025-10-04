import re
from typing import Dict, List, Any

def validate_registration_data(data: Dict[str, Any], fields: List[Dict]) -> Dict[str, str]:
    """Validate registration data against form field configurations"""
    errors = {}
    
    for field in fields:
        field_id = field['field_id']
        field_label = field['label']
        field_type = field['field_type']
        value = data.get(field_id)
        
        # Check required fields
        if field.get('required', False):
            if value is None or value == '' or (isinstance(value, list) and len(value) == 0):
                errors[field_id] = f"{field_label} is required"
                continue
        
        # Skip validation if field is empty and not required
        if value is None or value == '':
            continue
        
        # Validate based on field type
        if field_type == 'email':
            email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            if not re.match(email_pattern, str(value)):
                errors[field_id] = f"{field_label} must be a valid email address"
        
        elif field_type == 'number':
            try:
                float(value)
            except (ValueError, TypeError):
                errors[field_id] = f"{field_label} must be a valid number"
        
        elif field_type in ['text', 'textarea']:
            str_value = str(value)
            
            # Check character type restriction
            char_type = field.get('char_type')
            if char_type == 'english':
                if not re.match(r'^[a-zA-Z0-9\s\.,!?@#$%^&*()_+\-=\[\]{};:\'\"\\|<>\/]*$', str_value):
                    errors[field_id] = f"{field_label} must contain only English characters"
            elif char_type == 'arabic':
                if not re.match(r'^[\u0600-\u06FF\s\.,!?0-9]*$', str_value):
                    errors[field_id] = f"{field_label} must contain only Arabic characters"
            
            # Check length constraints
            min_length = field.get('min_length')
            if min_length and len(str_value) < min_length:
                errors[field_id] = f"{field_label} must be at least {min_length} characters"
            
            max_length = field.get('max_length')
            if max_length and len(str_value) > max_length:
                errors[field_id] = f"{field_label} must be at most {max_length} characters"
        
        # Custom regex validation
        regex_pattern = field.get('regex_pattern')
        if regex_pattern:
            try:
                if not re.match(regex_pattern, str(value)):
                    error_msg = field.get('regex_error_message', f"{field_label} format is invalid")
                    errors[field_id] = error_msg
            except re.error:
                pass  # Invalid regex pattern in form config
    
    return errors

