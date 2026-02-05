# 🏗️ ARCHITECTURE OVERVIEW

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                      http://localhost:3000                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/REST
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                     FRONTEND (Next.js 14)                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React Components                                         │  │
│  │  ├─ StockSearch (autocomplete, popular stocks)           │  │
│  │  ├─ StockChart (price/volume visualization)              │  │
│  │  ├─ PredictionCard (ML results display)                  │  │
│  │  └─ Watchlist (stock tracking)                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Client (Axios)                                       │  │
│  │  ├─ symbolsAPI                                            │  │
│  │  ├─ pricesAPI                                             │  │
│  │  ├─ watchlistAPI                                          │  │
│  │  └─ mlAPI                                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/REST
                             │ http://localhost:8000/api
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    BACKEND (FastAPI)                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Routes                                               │  │
│  │  ├─ /api/symbols/* (search, popular, details)            │  │
│  │  ├─ /api/prices/* (history, latest)                      │  │
│  │  ├─ /api/watchlist/* (CRUD operations)                   │  │
│  │  └─ /api/ml/* (predict, train, features)                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────┐  │
│  │  Services Layer                                           │  │
│  │  ├─ nse_service.py (data fetching)                       │  │
│  │  ├─ data_service.py (database operations)                │  │
│  │  └─ ml_service.py (ML training & prediction)             │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
         ┌───────────────────┴───────────────────┐
         │                                       │
┌────────▼────────┐                   ┌─────────▼────────┐
│  SQLite DB      │                   │  ML Models       │
│  (nse_stocks)   │                   │  (.joblib files) │
│                 │                   │                  │
│  ├─ symbols     │                   │  ├─ RELIANCE_   │
│  ├─ prices      │                   │  │    model      │
│  ├─ watchlist   │                   │  ├─ TCS_model   │
│  └─ ml_models   │                   │  └─ ...         │
└─────────────────┘                   └──────────────────┘
         │
         │
┌────────▼────────────────────────┐
│  NSE India API                  │
│  (External Data Source)         │
│  ├─ Stock Quotes                │
│  ├─ Historical Data             │
│  └─ Company Information         │
└─────────────────────────────────┘
```

## Data Flow

### 1. Stock Search Flow

```
User Input
    │
    ├─> Frontend: StockSearch Component
    │       │
    │       └─> API: GET /api/symbols/search?q={query}
    │               │
    │               └─> Backend: symbols.py router
    │                       │
    │                       └─> NSE Service: search_symbols()
    │                               │
    │                               └─> Popular Stocks Cache
    │
    └─> Display Results
```

### 2. Price Data Flow

```
Stock Selected
    │
    ├─> Frontend: Load price data
    │       │
    │       └─> API: GET /api/prices/{symbol}?days=365
    │               │
    │               └─> Backend: prices.py router
    │                       │
    │                       └─> Data Service: ensure_recent_data()
    │                               │
    │                               ├─> Check DB for existing data
    │                               │
    │                               └─> If missing/old:
    │                                   ├─> NSE Service: fetch data
    │                                   └─> Store in DB
    │
    └─> Display in StockChart
```

### 3. ML Prediction Flow

```
Request Prediction
    │
    ├─> Frontend: Get prediction
    │       │
    │       └─> API: GET /api/ml/predict/{symbol}
    │               │
    │               └─> Backend: ml.py router
    │                       │
    │                       └─> ML Service: predict()
    │                               │
    │                               ├─> Check for trained model
    │                               │   │
    │                               │   ├─ If exists: Load model
    │                               │   │
    │                               │   └─ If missing: Auto-train
    │                               │       │
    │                               │       └─> Feature Engineering
    │                               │           ├─ Calculate SMAs
    │                               │           ├─ Calculate EMAs
    │                               │           ├─ Calculate RSI
    │                               │           ├─ Calculate MACD
    │                               │           ├─ Calculate BB
    │                               │           └─ Train RF Model
    │                               │
    │                               └─> Make Prediction
    │                                   ├─ Apply features
    │                                   └─ Return prediction
    │
    └─> Display in PredictionCard
```

## Component Architecture

### Frontend Components

```
App (page.tsx)
├── Header
│   ├── Logo & Title
│   └── Live Market Indicator
│
├── StockSearch
│   ├── Search Input
│   ├── Autocomplete Dropdown
│   │   ├── Popular Stocks
│   │   └── Search Results
│   └── Click Outside Handler
│
├── Main Content (Grid Layout)
│   ├── Charts Section (2/3 width)
│   │   ├── StockChart
│   │   │   ├── Price Chart (Area)
│   │   │   └── Volume Chart (Area)
│   │   └── Stats Cards
│   │       ├── Latest Close
│   │       ├── Day High
│   │       ├── Day Low
│   │       └── Volume
│   │
│   └── Sidebar (1/3 width)
│       ├── PredictionCard
│       │   ├── Prediction Result
│       │   ├── Confidence Score
│       │   ├── Top Features
│       │   └── Retrain Button
│       │
│       └── Watchlist
│           ├── Watchlist Items
│           │   ├── Symbol
│           │   ├── Current Price
│           │   ├── Change %
│           │   └── Remove Button
│           └── Add Button
│
└── Error Display
```

### Backend Structure

```
FastAPI App
├── Routers (API Endpoints)
│   ├── symbols.py
│   │   ├── GET /popular
│   │   ├── GET /search
│   │   └── GET /{symbol}
│   │
│   ├── prices.py
│   │   ├── GET /{symbol}
│   │   └── GET /{symbol}/latest
│   │
│   ├── watchlist.py
│   │   ├── GET /
│   │   ├── POST /
│   │   └── DELETE /{symbol}
│   │
│   └── ml.py
│       ├── GET /predict/{symbol}
│       ├── POST /train/{symbol}
│       └── GET /features/{symbol}
│
├── Services (Business Logic)
│   ├── nse_service.py
│   │   ├── get_popular_stocks()
│   │   ├── search_symbols()
│   │   ├── get_quote()
│   │   ├── get_historical_data()
│   │   └── get_company_info()
│   │
│   ├── data_service.py
│   │   ├── get_or_create_symbol()
│   │   ├── get_price_data()
│   │   ├── fetch_and_store_prices()
│   │   └── ensure_recent_data()
│   │
│   └── ml_service.py
│       ├── FeatureEngineer
│       │   ├── calculate_sma()
│       │   ├── calculate_ema()
│       │   ├── calculate_rsi()
│       │   ├── calculate_macd()
│       │   ├── calculate_bollinger_bands()
│       │   └── calculate_volume_indicators()
│       │
│       └── MLService
│           ├── prepare_data()
│           ├── train_model()
│           ├── predict()
│           └── get_feature_importance()
│
├── Models (Database)
│   ├── Symbol (stocks catalog)
│   ├── Price (OHLCV data)
│   ├── Watchlist (user tracking)
│   └── MLModel (model metadata)
│
└── Schemas (Pydantic)
    ├── Symbol schemas
    ├── Price schemas
    ├── Watchlist schemas
    └── ML schemas
```

## Technology Stack

### Frontend Stack

```
┌──────────────────────────────────────┐
│  Next.js 14 (React Framework)       │
│  ├── App Router                      │
│  ├── Server Components               │
│  └── Client Components               │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  React 18                            │
│  ├── Hooks (useState, useEffect)    │
│  ├── Client-side rendering           │
│  └── Component composition           │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  UI Libraries                        │
│  ├── Tailwind CSS (styling)         │
│  ├── Recharts (visualization)       │
│  └── Lucide React (icons)           │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  HTTP Client                         │
│  └── Axios (API communication)       │
└──────────────────────────────────────┘
```

### Backend Stack

```
┌──────────────────────────────────────┐
│  FastAPI (Web Framework)             │
│  ├── Async support                   │
│  ├── Auto API docs                   │
│  └── Pydantic validation             │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  Database Layer                      │
│  ├── SQLAlchemy (ORM)                │
│  ├── SQLite (database)               │
│  └── Alembic (migrations)            │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  Data Processing                     │
│  ├── Pandas (data manipulation)     │
│  ├── NumPy (numerical operations)   │
│  └── Python-dateutil (dates)        │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  Machine Learning                    │
│  ├── Scikit-learn (models)          │
│  ├── Joblib (model persistence)     │
│  └── Pandas-TA (indicators)         │
└──────────────────────────────────────┘
            │
┌───────────▼──────────────────────────┐
│  External APIs                       │
│  ├── Requests (HTTP)                 │
│  ├── HTTPX (async HTTP)              │
│  └── NSE India API                   │
└──────────────────────────────────────┘
```

## Database Schema

```sql
-- Symbols Table
CREATE TABLE symbols (
    symbol VARCHAR PRIMARY KEY,
    company_name VARCHAR NOT NULL,
    industry VARCHAR,
    sector VARCHAR,
    isin VARCHAR,
    is_active BOOLEAN DEFAULT TRUE,
    last_updated TIMESTAMP
);

-- Prices Table
CREATE TABLE prices (
    id INTEGER PRIMARY KEY,
    symbol VARCHAR NOT NULL,
    date TIMESTAMP NOT NULL,
    open FLOAT NOT NULL,
    high FLOAT NOT NULL,
    low FLOAT NOT NULL,
    close FLOAT NOT NULL,
    volume INTEGER NOT NULL,
    adjusted_close FLOAT,
    created_at TIMESTAMP,
    UNIQUE(symbol, date)
);

-- Watchlist Table
CREATE TABLE watchlist (
    id INTEGER PRIMARY KEY,
    symbol VARCHAR UNIQUE NOT NULL,
    added_at TIMESTAMP,
    notes TEXT
);

-- ML Models Table
CREATE TABLE ml_models (
    id INTEGER PRIMARY KEY,
    symbol VARCHAR NOT NULL,
    model_type VARCHAR NOT NULL,
    model_path VARCHAR NOT NULL,
    accuracy FLOAT,
    precision FLOAT,
    recall FLOAT,
    f1_score FLOAT,
    training_samples INTEGER NOT NULL,
    features_used TEXT,
    trained_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

## Deployment Architecture

```
Production Setup:

┌─────────────────────────────────────────┐
│  CDN (Vercel/Netlify)                   │
│  ├── Static Assets                      │
│  ├── Next.js Pages                      │
│  └── Edge Functions                     │
└────────────┬────────────────────────────┘
             │
             │ API Calls
             │
┌────────────▼────────────────────────────┐
│  Backend Server (Cloud VM/Container)    │
│  ├── FastAPI App                        │
│  ├── Uvicorn Server                     │
│  └── NGINX Reverse Proxy                │
└────────────┬────────────────────────────┘
             │
     ┌───────┴────────┐
     │                │
┌────▼────┐    ┌─────▼──────┐
│ PostgreSQL│   │ File Storage│
│ Database  │   │ (ML Models) │
└───────────┘   └────────────┘
```

## Security Considerations

- **CORS**: Configured for localhost development
- **Input Validation**: Pydantic schemas validate all inputs
- **SQL Injection**: SQLAlchemy ORM prevents injection
- **Rate Limiting**: Should be added for production
- **Authentication**: Not implemented (add JWT/OAuth2 for production)

## Performance Optimizations

- **Caching**: Database caches historical data
- **Model Persistence**: ML models saved to disk
- **Lazy Loading**: Models trained on-demand
- **Connection Pooling**: SQLAlchemy manages connections
- **Code Splitting**: Next.js automatic code splitting

## Scalability Considerations

For production scale:
1. Replace SQLite with PostgreSQL
2. Add Redis for caching
3. Implement WebSocket for real-time updates
4. Use message queue (Celery) for ML training
5. Deploy with Docker/Kubernetes
6. Add load balancer
7. Implement CDN for static assets
