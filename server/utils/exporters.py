import csv
import io
from typing import List, Dict
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

def export_to_csv(registrations: List[Dict], fields: List[Dict]) -> str:
    """Export registrations to CSV format"""
    output = io.StringIO()
    
    if not registrations:
        return output.getvalue()
    
    # Prepare headers
    headers = ['Registration ID', 'Submitted At', 'IP Address']
    field_headers = [field['label'] for field in sorted(fields, key=lambda x: x.get('order', 0))]
    headers.extend(field_headers)
    
    writer = csv.writer(output)
    writer.writerow(headers)
    
    # Write data
    for reg in registrations:
        row = [
            reg['registration_id'],
            reg['submitted_at'],
            reg.get('ip_address', '')
        ]
        
        # Add field values in order
        for field in sorted(fields, key=lambda x: x.get('order', 0)):
            field_id = field['field_id']
            value = reg['data'].get(field_id, '')
            
            # Handle list values (checkbox, multi-select)
            if isinstance(value, list):
                value = ', '.join(str(v) for v in value)
            
            # Handle dict values (file uploads)
            if isinstance(value, dict):
                value = value.get('url', '') or value.get('filename', '')
            
            row.append(str(value))
        
        writer.writerow(row)
    
    return output.getvalue()

def export_to_excel(registrations: List[Dict], fields: List[Dict]) -> bytes:
    """Export registrations to Excel format"""
    wb = Workbook()
    ws = wb.active
    ws.title = "Registrations"
    
    # Prepare headers
    headers = ['Registration ID', 'Submitted At', 'IP Address']
    field_headers = [field['label'] for field in sorted(fields, key=lambda x: x.get('order', 0))]
    headers.extend(field_headers)
    
    # Style headers
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")
    
    for col_num, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num)
        cell.value = header
        cell.fill = header_fill
        cell.font = header_font
    
    # Write data
    for row_num, reg in enumerate(registrations, 2):
        ws.cell(row=row_num, column=1, value=reg['registration_id'])
        ws.cell(row=row_num, column=2, value=reg['submitted_at'])
        ws.cell(row=row_num, column=3, value=reg.get('ip_address', ''))
        
        # Add field values in order
        col_num = 4
        for field in sorted(fields, key=lambda x: x.get('order', 0)):
            field_id = field['field_id']
            value = reg['data'].get(field_id, '')
            
            # Handle list values
            if isinstance(value, list):
                value = ', '.join(str(v) for v in value)
            
            # Handle dict values
            if isinstance(value, dict):
                value = value.get('url', '') or value.get('filename', '')
            
            ws.cell(row=row_num, column=col_num, value=str(value))
            col_num += 1
    
    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = column[0].column_letter
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[column_letter].width = adjusted_width
    
    # Save to bytes
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    
    return output.getvalue()

