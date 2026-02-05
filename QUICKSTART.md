# 🚀 QUICK START GUIDE

## Complete Setup in 5 Minutes

### Option 1: Automated Setup (Recommended)

Run the setup script:
```powershell
.\setup.ps1
```

This will automatically:
- Check Python and Node.js
- Create virtual environment
- Install all dependencies
- Initialize database
- Create configuration files

### Option 2: Manual Setup

#### Backend Setup

```powershell
# Navigate to backend
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Create environment file
copy .env.example .env

# Initialize database and seed data
python -m app.init_db

# Start the server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

Open a **new terminal**:

```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create environment file
copy .env.local.example .env.local

# Start the development server
npm run dev
```

## 🌐 Access the Application

Once both servers are running:

- **Frontend Dashboard**: http://localhost:3000
- **Backend API Docs**: http://localhost:8000/docs
- **Alternative API Docs**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## 🎯 First Steps

1. **Open Dashboard**: Go to http://localhost:3000
2. **Search Stock**: Type "RELIANCE" or "TCS" in the search bar
3. **View Charts**: See price history and volume data
4. **Get Prediction**: ML model will auto-train and predict next-day trend
5. **Add to Watchlist**: Click the "+" button to track the stock

## 📊 Try These Features

### Search Popular Stocks
- Click on the search bar to see popular stocks
- Search by symbol (e.g., "HDFC") or name (e.g., "Infosys")

### View Price Charts
- Interactive area chart shows price movement
- Volume chart displays trading activity
- Hover over charts for detailed information

### ML Predictions
- Automatic prediction when you select a stock
- Shows UP/DOWN trend with confidence score
- Click refresh icon to retrain model
- View top features influencing prediction

### Manage Watchlist
- Add stocks to track multiple companies
- See current prices and changes
- Quick switch between stocks
- Remove stocks you're no longer tracking

## 🛠️ Troubleshooting

### Backend Won't Start

**Problem**: Import errors or module not found
```powershell
# Solution: Ensure virtual environment is activated
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Problem**: Port 8000 already in use
```powershell
# Solution: Use a different port
uvicorn app.main:app --reload --port 8001

# Update frontend .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8001
```

**Problem**: Database errors
```powershell
# Solution: Reset database
Remove-Item nse_stocks.db
python -m app.init_db
```

### Frontend Won't Start

**Problem**: Dependencies not installed
```powershell
# Solution: Clean install
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

**Problem**: Port 3000 already in use
```powershell
# Solution: Next.js will offer to use 3001 automatically
# Or specify port: npm run dev -- -p 3001
```

**Problem**: Can't connect to backend
- Check backend is running on port 8000
- Verify `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000`
- Check browser console for CORS errors

### Execution Policy Errors (Windows)

```powershell
# Run as Administrator:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 📈 Using the Application

### Search & Analyze Stocks

1. **Search**: Type in search bar (e.g., "TCS", "RELIANCE")
2. **Select**: Click on a stock from results
3. **View**: See charts, stats, and predictions
4. **Track**: Add to watchlist for easy access

### Understanding ML Predictions

- **UP**: Model predicts price will increase tomorrow
- **DOWN**: Model predicts price will decrease tomorrow
- **Confidence**: How confident the model is (0-100%)
- **Features**: Technical indicators used for prediction

### Technical Indicators Explained

- **SMA/EMA**: Moving averages showing trends
- **RSI**: Momentum indicator (overbought/oversold)
- **MACD**: Trend-following momentum indicator
- **Bollinger Bands**: Volatility indicator
- **Volume**: Trading activity levels

## 🎨 Customization

### Change Chart Appearance

Edit `frontend/src/components/StockChart.tsx`:
- Modify colors
- Add/remove indicators
- Change chart types

### Modify Popular Stocks

Edit `backend/app/services/nse_service.py`:
```python
POPULAR_STOCKS = [
    {"symbol": "YOUR_STOCK", "name": "Company Name", "sector": "Sector"},
    # Add more stocks...
]
```

### Adjust ML Model

Edit `backend/app/services/ml_service.py`:
- Change feature engineering
- Modify model parameters
- Add new indicators

## 📚 API Examples

### Using cURL

```powershell
# Get popular stocks
curl http://localhost:8000/api/symbols/popular

# Get price history
curl http://localhost:8000/api/prices/RELIANCE?days=90

# Get ML prediction
curl http://localhost:8000/api/ml/predict/TCS

# Add to watchlist
curl -X POST http://localhost:8000/api/watchlist `
  -H "Content-Type: application/json" `
  -d '{\"symbol\": \"HDFC\"}'
```

### Using Python

```python
import requests

# Get prediction
response = requests.get('http://localhost:8000/api/ml/predict/RELIANCE')
prediction = response.json()
print(f"Prediction: {prediction['prediction']}")
print(f"Confidence: {prediction['confidence']:.2%}")
```

## 🔍 Data Sources

- **NSE India**: Primary source for stock data
- **Fallback**: Synthetic realistic data for testing
- **Popular Stocks**: 25 pre-configured NSE stocks
- **Historical Data**: Up to 5 years available

## 💡 Pro Tips

1. **Train Models**: First prediction auto-trains the model (takes ~30 seconds)
2. **Refresh Data**: Data is cached; backend fetches fresh data daily
3. **Multiple Stocks**: Use watchlist to track multiple stocks
4. **API Docs**: Explore http://localhost:8000/docs for all endpoints
5. **Retrain Models**: Click refresh icon in prediction card to retrain

## 🎓 Learning Resources

### For Backend (Python/FastAPI)
- FastAPI docs: https://fastapi.tiangolo.com/
- Pandas docs: https://pandas.pydata.org/
- Scikit-learn: https://scikit-learn.org/

### For Frontend (React/Next.js)
- Next.js docs: https://nextjs.org/docs
- React docs: https://react.dev/
- Tailwind CSS: https://tailwindcss.com/

### For Finance/ML
- Technical Analysis: https://www.investopedia.com/
- Machine Learning: https://developers.google.com/machine-learning

## 🤝 Support

### Common Issues

1. **Backend not responding**: Check if server is running on port 8000
2. **No predictions**: Wait for model training (first time takes longer)
3. **Charts not loading**: Ensure backend data is available
4. **Search not working**: Check backend connection

### Getting Help

- Check README files in `backend/` and `frontend/` folders
- Review error messages in terminal
- Check browser console for frontend errors
- Use API docs at http://localhost:8000/docs for testing

## 🎉 You're All Set!

Your NSE Stock Analysis Dashboard is ready to use!

Start exploring Indian stock market data with powerful ML predictions.

**Happy Trading! 📈💰**
