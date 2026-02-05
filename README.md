# NSE Stock Analysis Dashboard

A full-stack web application for analyzing Indian stocks using NSE data with ML-powered predictions.

## 🚀 Features

- **Real-time NSE Stock Data**: Fetch and analyze Indian stock market data
- **ML Predictions**: Machine learning models for price trend predictions
- **Interactive Dashboard**: Beautiful charts and visualizations
- **Watchlist Management**: Track your favorite stocks
- **Historical Analysis**: View OHLCV data and technical indicators

## 📁 Project Structure

```
.
├── backend/          # FastAPI backend with ML pipeline
│   ├── app/
│   │   ├── api/      # API routes
│   │   ├── models/   # Database models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── services/ # Business logic
│   │   ├── ml/       # ML pipeline
│   │   └── main.py   # FastAPI entry point
│   └── requirements.txt
│
├── frontend/         # Next.js 14 React dashboard
│   ├── src/
│   │   ├── app/      # App router pages
│   │   ├── components/ # React components
│   │   └── lib/      # Utilities
│   └── package.json
│
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **SQLite** - Local database
- **Pandas, NumPy** - Data manipulation
- **Scikit-learn** - Machine learning
- **Matplotlib, Seaborn** - Visualization

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Axios** - HTTP client

## 📋 Prerequisites

- Python 3.10 or higher
- Node.js 18 or higher
- npm or yarn

## ⚡ Quick Start

### 1. Backend Setup

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Initialize database and seed data
python -m app.init_db

# Start the backend server
uvicorn app.main:app --reload --port 8000
```

Backend will be available at: **http://localhost:8000**
API documentation at: **http://localhost:8000/docs**

### 2. Frontend Setup

Open a new terminal:

```powershell
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Frontend will be available at: **http://localhost:3000**

## 📊 API Endpoints

### Health
- `GET /health` - Health check

### Symbols
- `GET /api/symbols/search?q={query}` - Search NSE symbols
- `GET /api/symbols/popular` - Get popular NSE stocks
- `GET /api/symbols/{symbol}` - Get symbol details

### Prices
- `GET /api/prices/{symbol}` - Get historical OHLCV data
- `GET /api/prices/{symbol}/latest` - Get latest price data

### Watchlist
- `GET /api/watchlist` - Get user's watchlist
- `POST /api/watchlist` - Add symbol to watchlist
- `DELETE /api/watchlist/{symbol}` - Remove from watchlist

### ML Predictions
- `GET /api/ml/predict/{symbol}` - Get ML predictions
- `POST /api/ml/train/{symbol}` - Train model for symbol
- `GET /api/ml/features/{symbol}` - Get feature analysis

## 🎯 Usage

1. **Start Backend**: Run the FastAPI server (port 8000)
2. **Start Frontend**: Run the Next.js dev server (port 3000)
3. **Open Browser**: Navigate to http://localhost:3000
4. **Search Stocks**: Use the search bar to find NSE stocks
5. **View Analysis**: See charts, predictions, and technical indicators
6. **Manage Watchlist**: Add/remove stocks to track

## 🔧 Configuration

### Backend Configuration

Create `.env` file in `backend/` directory:

```env
DATABASE_URL=sqlite:///./nse_stocks.db
API_TITLE=NSE Stock Analysis API
API_VERSION=1.0.0
CORS_ORIGINS=http://localhost:3000
```

### Frontend Configuration

Create `.env.local` file in `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 📈 ML Model Details

The application uses **Random Forest Classifier** with the following features:
- Price-based: SMA, EMA, RSI, MACD, Bollinger Bands
- Volume-based: Volume moving averages, OBV
- Momentum: ROC, Stochastic Oscillator
- Volatility: ATR, Historical volatility

**Prediction**: Next day trend (Up/Down)

## 🧪 Testing

### Backend Tests
```powershell
cd backend
pytest
```

### Frontend Tests
```powershell
cd frontend
npm test
```

## 📝 Notes

- The app uses NSE India data (with caching to respect rate limits)
- Historical data is stored locally in SQLite
- ML models are trained on-demand and cached
- First-time data fetch may take a few moments

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License

## 👨‍💻 Author

Data Science Course Project - Semester 3
