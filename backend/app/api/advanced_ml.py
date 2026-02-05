from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.services.data_service import data_service
from app.services.advanced_ml_service import advanced_ml_service
from pydantic import BaseModel
from typing import Dict, List
import pandas as pd

router = APIRouter(prefix="/api/advanced-ml", tags=["advanced-ml"])

class MultiModelTrainResponse(BaseModel):
    symbol: str
    results: Dict
    best_model: str
    trained_at: str

class VisualizationResponse(BaseModel):
    image: str
    type: str
    description: str

@router.post("/train-multiple/{symbol}", response_model=MultiModelTrainResponse)
async def train_multiple_models(symbol: str, db: Session = Depends(get_db)):
    """Train multiple ML models and compare performance"""
    try:
        symbol = symbol.upper()
        
        # Get data
        prices = data_service.ensure_recent_data(db, symbol, days=730)
        if len(prices) < 100:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient data. Need at least 100 days, got {len(prices)}"
            )
        
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        result = advanced_ml_service.train_multiple_models(symbol, df)
        
        return MultiModelTrainResponse(
            symbol=result['symbol'],
            results=result['results'],
            best_model=result['best_model'],
            trained_at=result['trained_at'].isoformat()
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/correlation-matrix/{symbol}", response_model=VisualizationResponse)
async def get_correlation_matrix(symbol: str, db: Session = Depends(get_db)):
    """Get correlation matrix heatmap for technical indicators"""
    try:
        symbol = symbol.upper()
        
        prices = data_service.ensure_recent_data(db, symbol, days=365)
        if len(prices) < 100:
            raise HTTPException(status_code=400, detail="Insufficient data")
        
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        image_base64 = advanced_ml_service.generate_correlation_matrix(df)
        
        return VisualizationResponse(
            image=image_base64,
            type="correlation_matrix",
            description="Correlation matrix of all technical indicators"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/model-comparison/{symbol}", response_model=VisualizationResponse)
async def get_model_comparison(symbol: str):
    """Get model comparison visualization"""
    try:
        symbol = symbol.upper()
        
        # Load saved results
        import joblib
        from pathlib import Path
        
        model_path = Path("models") / f"{symbol}_advanced_model.joblib"
        if not model_path.exists():
            raise HTTPException(
                status_code=404,
                detail="Models not trained yet. Please train models first."
            )
        
        model_data = joblib.load(model_path)
        results = model_data['all_results']
        
        image_base64 = advanced_ml_service.generate_model_comparison_chart(results)
        
        return VisualizationResponse(
            image=image_base64,
            type="model_comparison",
            description="Performance comparison of all ML models"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/confusion-matrices/{symbol}", response_model=VisualizationResponse)
async def get_confusion_matrices(symbol: str):
    """Get confusion matrices for all models"""
    try:
        symbol = symbol.upper()
        
        import joblib
        from pathlib import Path
        
        model_path = Path("models") / f"{symbol}_advanced_model.joblib"
        if not model_path.exists():
            raise HTTPException(
                status_code=404,
                detail="Models not trained yet. Please train models first."
            )
        
        model_data = joblib.load(model_path)
        results = model_data['all_results']
        
        image_base64 = advanced_ml_service.generate_confusion_matrices(results)
        
        return VisualizationResponse(
            image=image_base64,
            type="confusion_matrices",
            description="Confusion matrices for all trained models"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/price-metrics-heatmap/{symbol}", response_model=VisualizationResponse)
async def get_price_metrics_heatmap(symbol: str, db: Session = Depends(get_db)):
    """Get price metrics heatmap"""
    try:
        symbol = symbol.upper()
        
        prices = data_service.ensure_recent_data(db, symbol, days=180)
        if len(prices) < 50:
            raise HTTPException(status_code=400, detail="Insufficient data")
        
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        image_base64 = advanced_ml_service.generate_price_metrics_heatmap(df)
        
        return VisualizationResponse(
            image=image_base64,
            type="price_metrics_heatmap",
            description="Weekly aggregated price metrics heatmap"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/trading-metrics-heatmap/{symbol}", response_model=VisualizationResponse)
async def get_trading_metrics_heatmap(symbol: str, db: Session = Depends(get_db)):
    """Get trading metrics heatmap for technical indicators"""
    try:
        symbol = symbol.upper()
        
        prices = data_service.ensure_recent_data(db, symbol, days=180)
        if len(prices) < 50:
            raise HTTPException(status_code=400, detail="Insufficient data")
        
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        image_base64 = advanced_ml_service.generate_trading_metrics_heatmap(df)
        
        return VisualizationResponse(
            image=image_base64,
            type="trading_metrics_heatmap",
            description="Technical indicators heatmap (last 30 days)"
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
