import sqlite3
import json
from datetime import datetime
from typing import Optional, List, Dict, Any
import os
import uuid

MASTER_DB = "forms_master.db"
FORMS_DB_DIR = "db/forms"

os.makedirs(FORMS_DB_DIR, exist_ok=True)

def get_db_connection(db_path: str):
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def init_master_db():
    """Initialize the master database for storing form metadata"""
    conn = get_db_connection(MASTER_DB)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS forms (
            form_id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            banner TEXT,
            fields TEXT NOT NULL,
            is_active BOOLEAN DEFAULT 1,
            start_date TEXT,
            end_date TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            db_path TEXT NOT NULL
        )
    """)
    
    # Migration: Add start_date and end_date columns if they don't exist
    try:
        cursor.execute("SELECT start_date FROM forms LIMIT 1")
    except sqlite3.OperationalError:
        # Column doesn't exist, add it
        cursor.execute("ALTER TABLE forms ADD COLUMN start_date TEXT")
        cursor.execute("ALTER TABLE forms ADD COLUMN end_date TEXT")
        print("Database migrated: Added start_date and end_date columns")
    
    conn.commit()
    conn.close()

def create_form_db(form_id: str) -> str:
    """Create a new SQLite database for a specific form"""
    db_path = os.path.join(FORMS_DB_DIR, f"form_{form_id}.db")
    conn = get_db_connection(db_path)
    cursor = conn.cursor()
    
    # Create a flexible registrations table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS registrations (
            registration_id TEXT PRIMARY KEY,
            data TEXT NOT NULL,
            submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ip_address TEXT
        )
    """)
    
    conn.commit()
    conn.close()
    
    return db_path

def create_form(title: str, description: Optional[str], banner: Optional[str], 
                fields: List[Dict], is_active: bool = True, start_date: Optional[str] = None,
                end_date: Optional[str] = None) -> Dict:
    """Create a new form in the master database"""
    form_id = str(uuid.uuid4())
    db_path = create_form_db(form_id)
    
    conn = get_db_connection(MASTER_DB)
    cursor = conn.cursor()
    
    now = datetime.utcnow().isoformat()
    fields_json = json.dumps(fields)
    
    cursor.execute("""
        INSERT INTO forms (form_id, title, description, banner, fields, is_active, start_date, end_date, created_at, updated_at, db_path)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (form_id, title, description, banner, fields_json, is_active, start_date, end_date, now, now, db_path))
    
    conn.commit()
    conn.close()
    
    return {
        "form_id": form_id,
        "title": title,
        "description": description,
        "banner": banner,
        "fields": fields,
        "is_active": is_active,
        "start_date": start_date,
        "end_date": end_date,
        "created_at": now,
        "updated_at": now,
        "db_path": db_path
    }

def get_all_forms() -> List[Dict]:
    """Get all forms from master database"""
    conn = get_db_connection(MASTER_DB)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM forms ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    
    forms = []
    for row in rows:
        form = dict(row)
        form['fields'] = json.loads(form['fields'])
        # Ensure datetime fields are strings
        form['created_at'] = str(form['created_at'])
        form['updated_at'] = str(form['updated_at'])
        if form.get('start_date'):
            form['start_date'] = str(form['start_date'])
        if form.get('end_date'):
            form['end_date'] = str(form['end_date'])
        forms.append(form)

    return forms

def get_form_by_id(form_id: str) -> Optional[Dict]:
    """Get a specific form by ID"""
    conn = get_db_connection(MASTER_DB)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM forms WHERE form_id = ?", (form_id,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        form = dict(row)
        form['fields'] = json.loads(form['fields'])
        # Ensure datetime fields are strings
        form['created_at'] = str(form['created_at'])
        form['updated_at'] = str(form['updated_at'])
        if form.get('start_date'):
            form['start_date'] = str(form['start_date'])
        if form.get('end_date'):
            form['end_date'] = str(form['end_date'])
        return form
    return None

def update_form(form_id: str, **kwargs) -> Optional[Dict]:
    """Update a form"""
    conn = get_db_connection(MASTER_DB)
    cursor = conn.cursor()
    
    # Build update query dynamically
    allowed_fields = ['title', 'description', 'banner', 'fields', 'is_active', 'start_date', 'end_date']
    update_fields = []
    values = []
    
    for key, value in kwargs.items():
        if key in allowed_fields and value is not None:
            if key == 'fields':
                value = json.dumps(value)
            update_fields.append(f"{key} = ?")
            values.append(value)
    
    if not update_fields:
        return get_form_by_id(form_id)
    
    update_fields.append("updated_at = ?")
    values.append(datetime.utcnow().isoformat())
    values.append(form_id)
    
    query = f"UPDATE forms SET {', '.join(update_fields)} WHERE form_id = ?"
    cursor.execute(query, values)
    conn.commit()
    conn.close()

    form = get_form_by_id(form_id)
    if form:
        # Ensure datetime fields are strings
        form['created_at'] = str(form['created_at'])
        form['updated_at'] = str(form['updated_at'])
        if form.get('start_date'):
            form['start_date'] = str(form['start_date'])
        if form.get('end_date'):
            form['end_date'] = str(form['end_date'])
    return form

def delete_form(form_id: str) -> bool:
    """Delete a form and its database"""
    form = get_form_by_id(form_id)
    if not form:
        return False
    
    # Delete the form's database file
    if os.path.exists(form['db_path']):
        os.remove(form['db_path'])
    
    # Delete from master database
    conn = get_db_connection(MASTER_DB)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM forms WHERE form_id = ?", (form_id,))
    conn.commit()
    conn.close()
    
    return True

def duplicate_form(form_id: str) -> Optional[Dict]:
    """Duplicate an existing form"""
    original = get_form_by_id(form_id)
    if not original:
        return None
    
    new_form = create_form(
        title=f"{original['title']} (Copy)",
        description=original['description'],
        banner=original['banner'],
        fields=original['fields'],
        is_active=original['is_active'],
        start_date=original.get('start_date'),
        end_date=original.get('end_date')
    )

    # Ensure datetime fields are strings
    new_form['created_at'] = str(new_form['created_at'])
    new_form['updated_at'] = str(new_form['updated_at'])
    if new_form.get('start_date'):
        new_form['start_date'] = str(new_form['start_date'])
    if new_form.get('end_date'):
        new_form['end_date'] = str(new_form['end_date'])

    return new_form

def save_registration(form_id: str, data: Dict[str, Any], ip_address: Optional[str] = None) -> Dict:
    """Save a registration to the form's database"""
    form = get_form_by_id(form_id)
    if not form:
        raise ValueError("Form not found")
    
    registration_id = str(uuid.uuid4())
    db_path = form['db_path']
    
    conn = get_db_connection(db_path)
    cursor = conn.cursor()
    
    now = datetime.utcnow().isoformat()
    data_json = json.dumps(data)
    
    cursor.execute("""
        INSERT INTO registrations (registration_id, data, submitted_at, ip_address)
        VALUES (?, ?, ?, ?)
    """, (registration_id, data_json, now, ip_address))
    
    conn.commit()
    conn.close()
    
    return {
        "registration_id": registration_id,
        "form_id": form_id,
        "data": data,
        "submitted_at": now,
        "ip_address": ip_address
    }

def get_registrations(form_id: str) -> List[Dict]:
    """Get all registrations for a form"""
    form = get_form_by_id(form_id)
    if not form:
        return []
    
    db_path = form['db_path']
    if not os.path.exists(db_path):
        return []
    
    conn = get_db_connection(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM registrations ORDER BY submitted_at DESC")
    rows = cursor.fetchall()
    conn.close()
    
    registrations = []
    for row in rows:
        reg = dict(row)
        reg['data'] = json.loads(reg['data'])
        reg['form_id'] = form_id
        registrations.append(reg)
    
    return registrations

def get_registration_count(form_id: str) -> int:
    """Get the count of registrations for a form"""
    form = get_form_by_id(form_id)
    if not form:
        return 0
    
    db_path = form['db_path']
    if not os.path.exists(db_path):
        return 0
    
    conn = get_db_connection(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as count FROM registrations")
    result = cursor.fetchone()
    conn.close()
    
    return result['count'] if result else 0

