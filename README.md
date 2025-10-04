# Dynamic Registration Forms Application

A full-stack web application for creating and managing dynamic registration forms with customizable fields, banners, and validation options.

## Features

### Admin Features
- ✅ Create forms with customizable fields (text, number, email, date, file, textarea, select, radio, checkbox)
- ✅ Configure field properties (label, required, regex validation, unique constraints, character restrictions)
- ✅ Upload and manage banner images
- ✅ Duplicate existing forms
- ✅ View all forms with search and filter
- ✅ View registrations with search
- ✅ Download registrations as CSV or Excel
- ✅ Copy public registration links
- ✅ Delete forms

### User Features
- ✅ Access registration forms via unique public links
- ✅ Submit registrations with validation
- ✅ Upload files with size and type restrictions
- ✅ Real-time validation feedback

## Tech Stack

### Backend
- Python 3.11+
- FastAPI
- SQLite (separate DB per form)
- Pydantic for data validation
- openpyxl for Excel export

### Frontend
- React 18
- TypeScript
- Vite
- TailwindCSS
- React Router
- React Hook Form
- Axios

## Project Structure

```
regform/
├── server/
│   ├── main.py                 # FastAPI entry point
│   ├── models/
│   │   └── schemas.py          # Pydantic models
│   ├── routers/
│   │   ├── forms.py            # Form CRUD endpoints
│   │   ├── registrations.py   # Registration endpoints
│   │   └── files.py            # File upload endpoints
│   ├── db/
│   │   ├── database.py         # Database utilities
│   │   └── forms/              # Individual form databases
│   ├── utils/
│   │   ├── validators.py       # Data validation
│   │   └── exporters.py        # CSV/Excel export
│   ├── static/
│   │   ├── banners/            # Uploaded banners
│   │   └── uploads/            # Form submissions files
│   ├── requirements.txt
│   └── forms_master.db         # Master database
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx        # Main dashboard
│   │   │   ├── FormBuilder.tsx      # Create new form
│   │   │   ├── FormEditor.tsx       # Edit existing form
│   │   │   ├── RegistrationForm.tsx # Public form
│   │   │   └── ViewRegistrations.tsx # View submissions
│   │   ├── components/
│   │   │   └── FieldEditor.tsx      # Field configuration
│   │   ├── api/
│   │   │   ├── client.ts            # Axios setup
│   │   │   ├── forms.ts             # Forms API
│   │   │   ├── registrations.ts    # Registrations API
│   │   │   └── files.ts             # Files API
│   │   ├── types/
│   │   │   └── index.ts             # TypeScript types
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Python 3.11 or higher
- Node.js 18 or higher
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Create a virtual environment (optional but recommended):
```bash
python -m venv venv
.\venv\Scripts\activate  # On Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file (optional, defaults are provided):
```bash
BASE_URL=http://localhost:5173
API_HOST=0.0.0.0
API_PORT=8000
```

5. Start the backend server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Usage

### Creating a Form

1. Go to `http://localhost:5173`
2. Click "New Form"
3. Enter form title and description
4. Optionally upload a banner image
5. Add fields by clicking the field type buttons
6. Configure each field:
   - Set label and placeholder
   - Mark as required/unique
   - Add validation rules
   - For file fields: set max size and allowed types
   - For select/radio/checkbox: add options
7. Click "Create Form"

### Sharing a Form

1. From the dashboard, click the "Copy Link" icon on any form
2. Share the link with users
3. Users can access the form without authentication

### Viewing Registrations

1. Click "View" on any form card
2. Search through registrations
3. Download as CSV or Excel

### Editing a Form

1. Click the "Edit" icon on any form card
2. Modify form settings or fields
3. Click "Update Form"

### Duplicating a Form

1. Click the "Duplicate" icon on any form card
2. A copy will be created with a new unique link

## API Endpoints

### Forms
- `POST /api/forms/create` - Create a new form
- `GET /api/forms/` - List all forms (with optional filters)
- `GET /api/forms/{id}` - Get form by ID
- `PUT /api/forms/{id}` - Update form
- `POST /api/forms/{id}/duplicate` - Duplicate form
- `DELETE /api/forms/{id}` - Delete form

### Registrations
- `POST /api/registrations/submit` - Submit registration
- `GET /api/registrations/{form_id}` - Get registrations for a form
- `GET /api/registrations/{form_id}/download/csv` - Download CSV
- `GET /api/registrations/{form_id}/download/excel` - Download Excel

### Files
- `POST /api/files/upload/banner` - Upload banner image
- `POST /api/files/upload/field` - Upload field file
- `GET /api/files/banners` - List available banners

## Field Types

### Text Input
- Single-line text
- Optional character type restriction (English/Arabic)
- Min/max length validation
- Custom regex validation

### Text Area
- Multi-line text
- Same validation options as text input

### Number
- Numeric input only
- Automatic validation

### Email
- Email format validation
- Standard email pattern matching

### Date
- Date picker
- ISO format validation

### Select Dropdown
- Single selection from options
- Configurable option list

### Radio Buttons
- Single selection from options
- Displayed as radio buttons

### Checkboxes
- Multiple selection from options
- Displayed as checkboxes

### File Upload
- File upload with validation
- Max file size (KB)
- Allowed file types (extensions)

## Database Schema

### Master Database (`forms_master.db`)
```sql
CREATE TABLE forms (
    form_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    banner TEXT,
    fields TEXT NOT NULL,  -- JSON
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    db_path TEXT NOT NULL
);
```

### Form Database (`form_<uuid>.db`)
```sql
CREATE TABLE registrations (
    registration_id TEXT PRIMARY KEY,
    data TEXT NOT NULL,  -- JSON
    submitted_at TIMESTAMP,
    ip_address TEXT
);
```

## Validation Rules

- **Required**: Field must be filled
- **Unique**: Value must be unique across submissions (checked server-side)
- **Regex**: Custom pattern matching
- **Character Type**: English only, Arabic only, or both
- **Length**: Min/max character length
- **File Size**: Maximum file size in KB
- **File Types**: Allowed file extensions

## Security Features

- File upload validation (type and size)
- SQL injection prevention (parameterized queries)
- CORS configuration
- Input sanitization via Pydantic
- Server-side validation

## Development

### Building for Production

Backend:
```bash
# Install production dependencies
pip install -r requirements.txt

# Run with production settings
uvicorn main:app --host 0.0.0.0 --port 8000
```

Frontend:
```bash
# Build
npm run build

# Preview
npm run preview
```

### Adding New Field Types

1. Add field type to `FieldConfig` in `server/models/schemas.py`
2. Add validation logic in `server/utils/validators.py`
3. Add field type option in `client/src/pages/FormBuilder.tsx`
4. Add rendering logic in `client/src/pages/RegistrationForm.tsx`
5. Update `FieldEditor.tsx` for configuration options

## Troubleshooting

### Backend won't start
- Check Python version: `python --version` (should be 3.11+)
- Ensure all dependencies are installed: `pip install -r requirements.txt`
- Check if port 8000 is already in use

### Frontend won't start
- Check Node version: `node --version` (should be 18+)
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check if port 5173 is already in use

### File uploads fail
- Ensure `static/banners` and `static/uploads` directories exist
- Check file permissions
- Verify file size limits

### Database errors
- Check if `server/db/forms` directory exists
- Ensure write permissions for database files

## License

This project is open source and free to use.

## Support

For issues and questions, please create an issue in the repository.

