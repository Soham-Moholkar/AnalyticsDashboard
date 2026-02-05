from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.db import get_db
from app.services.data_service import data_service
from app.services.ml_service import ml_service
from app.schemas import MLPrediction, MLTrainRequest, MLTrainResponse, MLFeatureAnalysis, MLFeatureImportance
import pandas as pd

router = APIRouter(prefix="/api/ml", tags=["machine-learning"])

@router.post("/train/{symbol}", response_model=MLTrainResponse)
async def train_model(
    symbol: str,
    request: MLTrainRequest = None,
    db: Session = Depends(get_db)
):
    """Train ML model for a symbol"""
    try:
        symbol = symbol.upper()
        force_retrain = request.force_retrain if request else False
        
        # Ensure we have data
        prices = data_service.ensure_recent_data(db, symbol, days=730)  # 2 years
        
        if len(prices) < 100:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient data for training. Need at least 100 days, got {len(prices)}"
            )
        
        # Convert to DataFrame
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        # Train model
        result = ml_service.train_model(symbol, df, force_retrain)
        
        return MLTrainResponse(
            symbol=result['symbol'],
            model_type=result['model_type'],
            accuracy=result['accuracy'],
            precision=result['precision'],
            recall=result['recall'],
            f1_score=result['f1_score'],
            training_samples=result['training_samples'],
            trained_at=result['trained_at'],
            message=f"Model trained successfully with {result['accuracy']:.2%} accuracy"
        )
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/predict/{symbol}", response_model=MLPrediction)
async def predict(symbol: str, db: Session = Depends(get_db)):
    """Get ML prediction for a symbol"""
    try:
        symbol = symbol.upper()
        
        # Ensure we have recent data
        prices = data_service.ensure_recent_data(db, symbol, days=365)
        
        if len(prices) < 100:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient data for prediction. Need at least 100 days, got {len(prices)}"
            )
        
        # Convert to DataFrame
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        # Make prediction
        try:
            result = ml_service.predict(symbol, df)
        except ValueError as e:
            if "Model not found" in str(e):
                # Auto-train if model doesn't exist
                ml_service.train_model(symbol, df)
                result = ml_service.predict(symbol, df)
            else:
                raise
        
        return MLPrediction(
            symbol=result['symbol'],
            prediction=result['prediction'],
            confidence=result['confidence'],
            predicted_at=result['predicted_at'],
            features=result['top_features']
        )
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/features/{symbol}", response_model=MLFeatureAnalysis)
async def get_feature_analysis(symbol: str, db: Session = Depends(get_db)):
    """Get feature importance analysis for a symbol"""
    try:
        symbol = symbol.upper()
        
        # Get feature importance
        try:
            result = ml_service.get_feature_importance(symbol)
        except ValueError as e:
            if "Model not found" in str(e):
                raise HTTPException(
                    status_code=404,
                    detail=f"Model not found for {symbol}. Please train the model first."
                )
            raise
        
        # Get latest features
        prices = data_service.ensure_recent_data(db, symbol, days=365)
        df = pd.DataFrame([{
            'date': p.date,
            'open': p.open,
            'high': p.high,
            'low': p.low,
            'close': p.close,
            'volume': p.volume
        } for p in prices])
        
        df_features = ml_service.feature_engineer.engineer_features(df)
        df_features = df_features.dropna()
        
        if len(df_features) > 0:
            latest_row = df_features.iloc[-1]
            feature_cols = ml_service._get_feature_columns()
            latest_features = {col: float(latest_row[col]) for col in feature_cols if col in latest_row}
        else:
            latest_features = {}
        
        # Convert features list to MLFeatureImportance objects
        feature_list = [
            MLFeatureImportance(feature=f['feature'], importance=f['importance'])
            for f in result['features'][:15]
        ]
        
        return MLFeatureAnalysis(
            symbol=result['symbol'],
            features=feature_list,
            latest_features=latest_features
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
