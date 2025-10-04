# Quick Setup Guide

This guide will help you set up and run the Dynamic Registration Forms application on Windows.

## Step 1: Install Prerequisites

### Python
1. Download Python 3.11 or higher from [python.org](https://www.python.org/downloads/)
2. During installation, check "Add Python to PATH"
3. Verify installation:
```bash
python --version
```

### Node.js
1. Download Node.js 18 or higher from [nodejs.org](https://nodejs.org/)
2. Run the installer (npm is included)
3. Verify installation:
```bash
node --version
npm --version
```

## Step 2: Setup Backend

Open PowerShell or Command Prompt in the project directory:

```bash
# Navigate to server directory
cd server

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

The backend will start on `http://localhost:8000`

**Keep this terminal window open!**

## Step 3: Setup Frontend

Open a NEW PowerShell or Command Prompt window:

```bash
# Navigate to client directory
cd client

# Install dependencies (first time only)
npm install

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:5173`

**Keep this terminal window open too!**

## Step 4: Access the Application

Open your browser and go to:
```
http://localhost:5173
```

## Quick Test

1. Click "New Form" button
2. Enter a form title (e.g., "Test Registration")
3. Add some fields:
   - Click "Text Input" to add a text field
   - Click "Email" to add an email field
4. Click "Create Form"
5. Copy the public link from the form card
6. Open the link in a new tab to test the registration form

## Common Issues

### "python is not recognized"
- Add Python to your system PATH
- Restart your terminal after installation

### "Port already in use"
Backend (8000):
```bash
# Find and stop the process using port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

Frontend (5173):
```bash
# Find and stop the process using port 5173
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Virtual environment activation fails
If `.\venv\Scripts\activate` doesn't work:
```bash
# Try this instead
.\venv\Scripts\Activate.ps1

# Or skip virtual environment (not recommended)
pip install -r requirements.txt
```

### Module import errors
```bash
# Reinstall dependencies
cd server
pip install --upgrade -r requirements.txt
```

## Stopping the Application

To stop the servers:
1. Go to each terminal window
2. Press `Ctrl + C`
3. Type `deactivate` in the backend terminal to exit virtual environment

## Next Steps

- Read the full [README.md](README.md) for detailed features and usage
- Check the API documentation at `http://localhost:8000/docs`
- Explore the example forms and field types

## Directory Structure After Setup

```
regform/
├── server/
│   ├── venv/                  # Virtual environment (created)
│   ├── static/                # Uploaded files (created automatically)
│   ├── db/                    # Databases (created automatically)
│   ├── forms_master.db        # Master DB (created on first run)
│   └── ...
├── client/
│   ├── node_modules/          # Node packages (created)
│   └── ...
```

## Production Deployment Notes

For production deployment on Windows Server:

1. Backend: Use `waitress` instead of `uvicorn`
```bash
pip install waitress
waitress-serve --host=0.0.0.0 --port=8000 main:app
```

2. Frontend: Build and serve static files
```bash
npm run build
# Serve the 'dist' folder with IIS or nginx
```

3. Configure firewall rules for ports 8000 and 5173 (or your chosen ports)

4. Set up proper environment variables in production

