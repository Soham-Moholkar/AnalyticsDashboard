from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
from app.db import get_db
from app.services.data_service import data_service
from app.schemas import PriceData, PriceHistory, PriceResponse
from app.config import settings

router = APIRouter(prefix="/api/prices", tags=["prices"])

@router.get("/{symbol}", response_model=PriceHistory)
async def get_price_history(
    symbol: str,
    days: int = Query(default=365, ge=1, le=settings.MAX_HISTORY_DAYS),
    db: Session = Depends(get_db)
):
    """Get historical OHLCV data for a symbol"""
    try:
        symbol = symbol.upper()
        
        # Ensure we have recent data
        prices = data_service.ensure_recent_data(db, symbol, days)
        
        if not prices:
            raise HTTPException(status_code=404, detail=f"No price data found for {symbol}")
        
        # Convert to response format
        price_data = [
            PriceData(
                date=p.date.strftime("%Y-%m-%d"),
                open=p.open,
                high=p.high,
                low=p.low,
                close=p.close,
                volume=p.volume
            )
            for p in prices
        ]
        
        return PriceHistory(
            symbol=symbol,
            data=price_data,
            period=f"{days} days"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{symbol}/latest", response_model=PriceResponse)
async def get_latest_price(symbol: str, db: Session = Depends(get_db)):
    """Get latest price data for a symbol"""
    try:
        symbol = symbol.upper()
        
        # Ensure we have recent data
        data_service.ensure_recent_data(db, symbol, days=30)
        
        # Get latest price
        latest = data_service.get_latest_price(db, symbol)
        
        if not latest:
            raise HTTPException(status_code=404, detail=f"No price data found for {symbol}")
        
        return latest
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
