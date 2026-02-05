from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.services.real_data_service import real_data_service
from app.services.statistical_service import statistical_service
from app.services.data_service import data_service
from pydantic import BaseModel
from typing import Dict, List, Optional
import pandas as pd

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

class StockInfoResponse(BaseModel):
    symbol: str
    company_name: str
    sector: str
    industry: str
    market_cap: float
    pe_ratio: float
    dividend_yield: float
    beta: float
    w52_high: float = None
    w52_low: float = None
    
    class Config:
        fields = {'w52_high': '52w_high', 'w52_low': '52w_low'}

class FinancialRatiosResponse(BaseModel):
    pe_ratio: float
    pb_ratio: float
    debt_to_equity: float
    current_ratio: float
    roe: float
    roa: float

class StatisticsResponse(BaseModel):
    price_stats: Dict
    returns_stats: Dict
    volume_stats: Dict
    volatility_analysis: Dict

class TrendAnalysisResponse(BaseModel):
    trend: str
    slope: float
    r_squared: float
    trend_strength: str
    signal: str
    price_vs_sma20: float
    price_vs_sma50: float

class SupportResistanceResponse(BaseModel):
    current_price: float
    pivot_point: float
    resistance_levels: Dict
    support_levels: Dict
    nearest_resistance: float
    nearest_support: float

class ForecastResponse(BaseModel):
    forecasts: Dict

class RiskMetricsResponse(BaseModel):
    var_95: float
    cvar_95: float
    max_drawdown: float
    sortino_ratio: float
    downside_volatility: float
    risk_level: str

@router.get("/stock-info/{symbol}")
async def get_stock_info(symbol: str):
    """Get comprehensive stock information from Yahoo Finance"""
    try:
        symbol = symbol.upper()
        info = real_data_service.get_stock_info(symbol)
        
        if not info:
            raise HTTPException(status_code=404, detail="Stock information not found")
        
        return info
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/financial-ratios/{symbol}", response_model=FinancialRatiosResponse)
async def get_financial_ratios(symbol: str):
    """Get financial ratios for fundamental analysis"""
    try:
        symbol = symbol.upper()
        ratios = real_data_service.get_financial_ratios(symbol)
        
        if not ratios:
            raise HTTPException(status_code=404, detail="Financial ratios not found")
        
        return ratios
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/index-comparison/{symbol}")
async def compare_with_index(symbol: str):
    """Compare stock performance with Nifty 50 index"""
    try:
        symbol = symbol.upper()
        comparison = real_data_service.compare_with_index(symbol)
        
        if not comparison:
            raise HTTPException(status_code=404, detail="Comparison data not available")
        
        return comparison
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/statistics/{symbol}", response_model=StatisticsResponse)
async def get_statistics(symbol: str, db: Session = Depends(get_db)):
    """Get comprehensive descriptive statistics"""
    try:
        symbol = symbol.upper()
        
        # Try to get data from yfinance first
        df = real_data_service.fetch_from_yfinance(symbol, period="1y")
        
        # Fallback to database
        if df is None or df.empty:
            prices = data_service.ensure_recent_data(db, symbol, days=365)
            if len(prices) < 30:
                raise HTTPException(status_code=400, detail="Insufficient data")
            
            df = pd.DataFrame([{
                'date': p.date,
                'open': p.open,
                'high': p.high,
                'low': p.low,
                'close': p.close,
                'volume': p.volume
            } for p in prices])
        
        stats = statistical_service.descriptive_statistics(df)
        return stats
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/trend-analysis/{symbol}", response_model=TrendAnalysisResponse)
async def get_trend_analysis(symbol: str, db: Session = Depends(get_db)):
    """Get trend analysis using statistical methods"""
    try:
        symbol = symbol.upper()
        
        # Try yfinance first
        df = real_data_service.fetch_from_yfinance(symbol, period="6mo")
        
        if df is None or df.empty:
            prices = data_service.ensure_recent_data(db, symbol, days=180)
            if len(prices) < 50:
                raise HTTPException(status_code=400, detail="Insufficient data")
            
            df = pd.DataFrame([{
                'date': p.date,
                'close': p.close
            } for p in prices])
        
        trend = statistical_service.trend_analysis(df)
        return trend
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/support-resistance/{symbol}", response_model=SupportResistanceResponse)
async def get_support_resistance(symbol: str, db: Session = Depends(get_db)):
    """Get support and resistance levels"""
    try:
        symbol = symbol.upper()
        
        df = real_data_service.fetch_from_yfinance(symbol, period="6mo")
        
        if df is None or df.empty:
            prices = data_service.ensure_recent_data(db, symbol, days=180)
            if len(prices) < 50:
                raise HTTPException(status_code=400, detail="Insufficient data")
            
            df = pd.DataFrame([{
                'date': p.date,
                'open': p.open,
                'high': p.high,
                'low': p.low,
                'close': p.close
            } for p in prices])
        
        levels = statistical_service.support_resistance_levels(df)
        return levels
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/forecast/{symbol}", response_model=ForecastResponse)
async def get_price_forecast(symbol: str, days: int = 30, db: Session = Depends(get_db)):
    """Get price forecasts using multiple methods"""
    try:
        symbol = symbol.upper()
        
        df = real_data_service.fetch_from_yfinance(symbol, period="1y")
        
        if df is None or df.empty:
            prices = data_service.ensure_recent_data(db, symbol, days=365)
            if len(prices) < 100:
                raise HTTPException(status_code=400, detail="Insufficient data for forecasting")
            
            df = pd.DataFrame([{
                'date': p.date,
                'close': p.close
            } for p in prices])
        
        forecasts = statistical_service.forecast_prices(df, days=days)
        return {'forecasts': forecasts}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/risk-metrics/{symbol}", response_model=RiskMetricsResponse)
async def get_risk_metrics(symbol: str, db: Session = Depends(get_db)):
    """Get comprehensive risk metrics"""
    try:
        symbol = symbol.upper()
        
        df = real_data_service.fetch_from_yfinance(symbol, period="1y")
        
        if df is None or df.empty:
            prices = data_service.ensure_recent_data(db, symbol, days=365)
            if len(prices) < 100:
                raise HTTPException(status_code=400, detail="Insufficient data")
            
            df = pd.DataFrame([{
                'date': p.date,
                'close': p.close
            } for p in prices])
        
        risk = statistical_service.risk_metrics(df)
        return risk
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/sync-real-data/{symbol}")
async def sync_real_data(symbol: str, db: Session = Depends(get_db)):
    """Sync real data from Yahoo Finance to database"""
    try:
        symbol = symbol.upper()
        
        # Fetch from Yahoo Finance
        df = real_data_service.fetch_from_yfinance(symbol, period="2y")
        
        if df is None or df.empty:
            raise HTTPException(status_code=404, detail="Unable to fetch data from Yahoo Finance")
        
        # Store in database
        symbol_obj = data_service.get_or_create_symbol(db, symbol)
        
        count = 0
        for _, row in df.iterrows():
            try:
                data_service.add_price_data(
                    db, symbol,
                    date=row['date'],
                    open_price=row['open'],
                    high=row['high'],
                    low=row['low'],
                    close=row['close'],
                    volume=int(row['volume'])
                )
                count += 1
            except:
                continue
        
        return {
            'symbol': symbol,
            'records_synced': count,
            'message': f'Successfully synced {count} records for {symbol}'
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
