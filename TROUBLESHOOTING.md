# 🔧 TROUBLESHOOTING GUIDE

## Common Issues and Solutions

### Backend Issues

#### Issue: Virtual Environment Activation Fails

**Error**: "Cannot be loaded because running scripts is disabled"

**Solution**:
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then activate again
cd backend
.\venv\Scripts\Activate.ps1
```

#### Issue: Module Import Errors

**Error**: "ModuleNotFoundError: No module named 'fastapi'"

**Solution**:
```powershell
# Ensure venv is activated (you should see (venv) in prompt)
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

#### Issue: Database Initialization Fails

**Error**: "sqlite3.OperationalError: table already exists"

**Solution**:
```powershell
# Delete existing database
Remove-Item nse_stocks.db

# Reinitialize
python -m app.init_db
```

#### Issue: Port 8000 Already in Use

**Error**: "Address already in use"

**Solution**:
```powershell
# Option 1: Find and kill process
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Option 2: Use different port
uvicorn app.main:app --reload --port 8001

# Update frontend .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8001
```

#### Issue: NSE Data Fetch Fails

**Error**: Connection timeout or 403 errors

**Solution**:
The app automatically falls back to synthetic data for testing. This is normal and won't affect functionality.

To force synthetic data:
```python
# In nse_service.py, the app already has fallback logic
# Just ensure you have internet connection for best results
```

#### Issue: ML Model Training Slow

**Problem**: First training takes 30-60 seconds

**Solution**:
This is normal for first-time training. Subsequent predictions use cached models.

To speed up:
```python
# In ml_service.py, reduce n_estimators
model = RandomForestClassifier(
    n_estimators=50,  # Reduced from 100
    # ... other params
)
```

### Frontend Issues

#### Issue: Dependencies Installation Fails

**Error**: "npm ERR! code ERESOLVE"

**Solution**:
```powershell
# Clear npm cache
npm cache clean --force

# Delete node_modules and lock file
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Reinstall
npm install
```

#### Issue: Next.js Won't Start

**Error**: "Module not found" or build errors

**Solution**:
```powershell
# Clear Next.js cache
Remove-Item -Recurse -Force .next

# Reinstall and rebuild
npm install
npm run dev
```

#### Issue: TypeScript Errors

**Error**: Lots of red squiggles in VSCode

**Solution**:
```powershell
# These are expected until dependencies are installed
npm install

# Restart VSCode TypeScript server
# In VSCode: Ctrl+Shift+P -> "TypeScript: Restart TS Server"
```

#### Issue: API Connection Fails

**Error**: "Network Error" or "Failed to fetch"

**Solutions**:
1. **Check backend is running**:
   ```powershell
   # Test backend
   curl http://localhost:8000/health
   ```

2. **Check CORS settings**:
   ```python
   # In backend/app/config.py
   CORS_ORIGINS = ["http://localhost:3000"]
   ```

3. **Check .env.local**:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. **Browser console**: Look for specific error messages

#### Issue: Charts Not Rendering

**Error**: Blank space where charts should be

**Solution**:
```powershell
# Ensure recharts is installed
npm install recharts

# Check if data is loading
# Open browser console and look for API responses
```

### Database Issues

#### Issue: Database Locked

**Error**: "database is locked"

**Solution**:
```powershell
# Stop all running backend instances
# Delete database and reinitialize
Remove-Item nse_stocks.db
python -m app.init_db
```

#### Issue: Old Data in Database

**Problem**: Seeing outdated prices

**Solution**:
```powershell
# Option 1: Let it auto-update (checks daily)

# Option 2: Force refresh by deleting prices
# In Python:
python
>>> from app.db import SessionLocal
>>> from app.models import Price
>>> db = SessionLocal()
>>> db.query(Price).filter(Price.symbol == 'RELIANCE').delete()
>>> db.commit()
```

### ML/Prediction Issues

#### Issue: No Prediction Available

**Error**: "Model not found for {symbol}"

**Solution**:
```powershell
# Auto-training should happen automatically
# If not, manually train:
curl -X POST http://localhost:8000/api/ml/train/RELIANCE
```

#### Issue: Low Model Accuracy

**Problem**: Predictions seem random

**Solution**:
This is expected for stock prediction (challenging problem). To improve:

1. **More data**: Fetch more historical data
2. **More features**: Add technical indicators
3. **Better preprocessing**: Normalize features
4. **Different model**: Try Gradient Boosting

```python
# In ml_service.py
from sklearn.ensemble import GradientBoostingClassifier

model = GradientBoostingClassifier(
    n_estimators=100,
    learning_rate=0.1,
    max_depth=5
)
```

#### Issue: Feature Calculation Errors

**Error**: NaN values in features

**Solution**:
```python
# In ml_service.py, adjust minimum data requirement
MIN_TRAINING_SAMPLES = 200  # Increased from 100

# Or handle NaN better in feature engineering
df = df.fillna(method='ffill').fillna(method='bfill')
```

### Windows-Specific Issues

#### Issue: Path Too Long

**Error**: "The filename or extension is too long"

**Solution**:
```powershell
# Enable long paths in Windows
# Run as Administrator:
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" `
  -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force

# Or move project to shorter path
# e.g., C:\Projects\stock-dashboard
```

#### Issue: Line Endings (CRLF vs LF)

**Problem**: Git shows all files as modified

**Solution**:
```powershell
# Configure git
git config --global core.autocrlf true

# In .gitattributes:
* text=auto
*.py text eol=lf
*.js text eol=lf
```

### Performance Issues

#### Issue: Slow Initial Load

**Problem**: First page load takes long

**Solutions**:
1. **Backend**: Data fetching on first request is slow
   - Pre-populate database with `python -m app.init_db`

2. **Frontend**: Initial bundle size
   - This is normal for development mode
   - Production build is optimized

#### Issue: High Memory Usage

**Problem**: Python process using lots of RAM

**Solution**:
```python
# In ml_service.py, limit model complexity
model = RandomForestClassifier(
    n_estimators=50,  # Reduced
    max_depth=10,     # Limit depth
    n_jobs=2          # Limit parallel jobs
)
```

### Development Environment Issues

#### Issue: VSCode Python Extension Not Working

**Solution**:
```powershell
# Select Python interpreter
# Ctrl+Shift+P -> "Python: Select Interpreter"
# Choose: .\venv\Scripts\python.exe
```

#### Issue: ESLint/Prettier Conflicts

**Solution**:
```json
// In .vscode/settings.json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## Debugging Tips

### Backend Debugging

1. **Enable SQL Logging**:
```python
# In db.py
engine = create_engine(
    settings.DATABASE_URL,
    echo=True  # Shows all SQL queries
)
```

2. **Add Logging**:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# In your code:
logger.debug(f"Processing symbol: {symbol}")
```

3. **Use FastAPI Docs**:
   - Go to http://localhost:8000/docs
   - Test endpoints interactively

### Frontend Debugging

1. **React DevTools**:
   - Install React DevTools browser extension
   - Inspect component state

2. **Console Logging**:
```typescript
console.log('Data:', data);
console.table(priceData);  // Nice table view
```

3. **Network Tab**:
   - Open browser DevTools (F12)
   - Check Network tab for API calls
   - Look for failed requests

### API Testing

```powershell
# Test health endpoint
curl http://localhost:8000/health

# Test with verbose output
curl -v http://localhost:8000/api/symbols/popular

# Test POST request
curl -X POST http://localhost:8000/api/watchlist `
  -H "Content-Type: application/json" `
  -d '{\"symbol\": \"TCS\"}' `
  -v
```

## Getting Additional Help

### Check Logs

**Backend logs**:
- Terminal output shows request logs
- Look for stack traces and error messages

**Frontend logs**:
- Browser console (F12)
- Look for network errors and JS errors

### Verify Setup

**Backend checklist**:
- [ ] Python 3.10+ installed
- [ ] Virtual environment activated
- [ ] All dependencies installed
- [ ] Database initialized
- [ ] Server running on port 8000
- [ ] `/health` endpoint responds

**Frontend checklist**:
- [ ] Node.js 18+ installed
- [ ] Dependencies installed
- [ ] `.env.local` file exists
- [ ] Server running on port 3000
- [ ] Can access in browser

### Reset Everything

If all else fails, complete reset:

```powershell
# Backend
cd backend
Remove-Item -Recurse -Force venv
Remove-Item nse_stocks.db
Remove-Item -Recurse -Force ml_models
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.init_db

# Frontend
cd ../frontend
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .next
Remove-Item package-lock.json
npm install
```

### Contact Information

For course-related issues:
- Check documentation in README files
- Review ARCHITECTURE.md for system design
- Check QUICKSTART.md for setup steps

### Useful Commands Reference

```powershell
# Backend
cd backend
.\venv\Scripts\Activate.ps1                    # Activate venv
pip list                                        # List installed packages
python -m app.init_db                          # Initialize DB
uvicorn app.main:app --reload --port 8000     # Start server
python                                          # Python REPL for debugging

# Frontend
cd frontend
npm install                                     # Install dependencies
npm run dev                                     # Start dev server
npm run build                                   # Production build
npm run lint                                    # Check for errors

# Database
sqlite3 nse_stocks.db                          # Open DB
.tables                                         # List tables
SELECT * FROM symbols LIMIT 10;                # Query data
.quit                                           # Exit

# System
netstat -ano | findstr :8000                   # Check port 8000
netstat -ano | findstr :3000                   # Check port 3000
tasklist | findstr python                      # Find Python processes
Get-Process | Where-Object {$_.Path -like "*python*"}  # PowerShell version
```

## Prevention Tips

1. **Always activate venv** before running backend commands
2. **Check .env files** are created from examples
3. **Run init_db** after fresh database
4. **Keep dependencies updated** with `pip install --upgrade`
5. **Clear caches** if seeing weird behavior
6. **Check ports** before starting servers
7. **Read error messages** carefully - they usually tell you what's wrong!

---

**Remember**: Most issues are resolved by:
1. Activating virtual environment
2. Installing dependencies
3. Checking environment variables
4. Ensuring both servers are running
