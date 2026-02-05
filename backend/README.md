# Backend - NSE Stock Analysis API

FastAPI backend for Indian stock market analysis with ML predictions.

## 🚀 Quick Start

### 1. Create Virtual Environment

```powershell
python -m venv venv
```

### 2. Activate Virtual Environment

```powershell
.\venv\Scripts\Activate.ps1
```

If you encounter execution policy errors, run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 3. Install Dependencies

```powershell
pip install -r requirements.txt
```

### 4. Create Environment File

Create a `.env` file (copy from `.env.example`):
```powershell
copy .env.example .env
```

### 5. Initialize Database

```powershell
python -m app.init_db
```

This will:
- Create the SQLite database
- Seed popular NSE stocks
- Fetch initial historical data (may take 1-2 minutes)

### 6. Start the Server

```powershell
uvicorn app.main:app --reload --port 8000
```

The API will be available at:
- **API**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

## 📁 Project Structure

```
backend/
├── app/
│   ├── api/              # API route handlers
│   │   ├── symbols.py    # Stock symbol endpoints
│   │   ├── prices.py     # Price data endpoints
│   │   ├── watchlist.py  # Watchlist management
│   │   └── ml.py         # ML prediction endpoints
│   ├── models/           # Database models
│   │   └── database.py   # SQLAlchemy models
│   ├── schemas/          # Pydantic schemas
│   │   └── __init__.py   # Request/response schemas
│   ├── services/         # Business logic
│   │   ├── nse_service.py      # NSE data fetching
│   │   ├── data_service.py     # Database operations
│   │   └── ml_service.py       # ML training & prediction
│   ├── config.py         # Application settings
│   ├── db.py             # Database connection
│   ├── init_db.py        # Database initialization
│   └── main.py           # FastAPI application
├── ml_models/            # Trained ML models (auto-created)
├── requirements.txt      # Python dependencies
└── nse_stocks.db         # SQLite database (auto-created)
```

## 🔧 API Endpoints

### Health Check
- `GET /health` - Check API status

### Symbols
- `GET /api/symbols/popular` - Get popular NSE stocks
- `GET /api/symbols/search?q={query}` - Search stocks
- `GET /api/symbols/{symbol}` - Get stock details

### Prices
- `GET /api/prices/{symbol}?days=365` - Get historical prices
- `GET /api/prices/{symbol}/latest` - Get latest price

### Watchlist
- `GET /api/watchlist` - Get watchlist
- `POST /api/watchlist` - Add to watchlist
- `DELETE /api/watchlist/{symbol}` - Remove from watchlist

### Machine Learning
- `GET /api/ml/predict/{symbol}` - Get prediction
- `POST /api/ml/train/{symbol}` - Train model
- `GET /api/ml/features/{symbol}` - Get feature analysis

## 🤖 ML Model Details

### Algorithm
- **Random Forest Classifier** with 100 estimators
- Binary classification: UP (1) or DOWN (0)
- Predicts next-day price movement

### Features
**Technical Indicators:**
- Moving Averages: SMA (5, 10, 20, 50), EMA (12, 26)
- RSI (Relative Strength Index)
- MACD (Moving Average Convergence Divergence)
- Bollinger Bands
- Stochastic Oscillator
- Rate of Change (ROC)

**Volume Indicators:**
- Volume Moving Average
- On-Balance Volume (OBV)

**Volatility:**
- Historical Volatility
- Average True Range (ATR)

### Training
- Minimum 100 days of data required
- 80/20 train-test split (no shuffling - time series)
- Features automatically normalized
- Models saved to `ml_models/` directory

## 📊 Data Sources

### NSE India
- Primary source: NSE India website
- Fallback: Synthetic realistic data for demo/testing
- Data includes: OHLCV (Open, High, Low, Close, Volume)

### Popular Stocks
Pre-configured list of 25 popular NSE stocks:
- Reliance, TCS, HDFC Bank, Infosys, ICICI Bank
- Hindustan Unilever, ITC, SBI, Bharti Airtel
- And more...

## 🔍 Troubleshooting

### Import Errors
If you get import errors, ensure virtual environment is activated:
```powershell
.\venv\Scripts\Activate.ps1
```

### Database Issues
To reset the database:
```powershell
Remove-Item nse_stocks.db
python -m app.init_db
```

### Port Already in Use
Change the port:
```powershell
uvicorn app.main:app --reload --port 8001
```

### NSE API Issues
The app includes fallback synthetic data generation, so it will work even if NSE API is unavailable.

## 🧪 Testing

### Test Individual Endpoints
Use the interactive docs at http://localhost:8000/docs

### Example: Get Prediction
```powershell
curl http://localhost:8000/api/ml/predict/RELIANCE
```

### Example: Add to Watchlist
```powershell
curl -X POST http://localhost:8000/api/watchlist `
  -H "Content-Type: application/json" `
  -d '{"symbol": "TCS"}'
```

## 📝 Configuration

Edit `.env` file:
```env
DATABASE_URL=sqlite:///./nse_stocks.db
API_TITLE=NSE Stock Analysis API
API_VERSION=1.0.0
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

## 🚀 Production Deployment

For production:
1. Use PostgreSQL instead of SQLite
2. Set up proper environment variables
3. Use production ASGI server (gunicorn + uvicorn)
4. Enable HTTPS
5. Implement rate limiting
6. Add authentication

## 📚 Dependencies

- **FastAPI**: Web framework
- **SQLAlchemy**: ORM
- **Pandas/NumPy**: Data processing
- **Scikit-learn**: Machine learning
- **Matplotlib/Seaborn**: Visualization
- **HTTPX/Requests**: HTTP clients

## 💡 Tips

- Models are trained on-demand and cached
- Data is fetched and cached in database
- First load may be slow due to data fetching
- Use `/docs` for interactive API testing
