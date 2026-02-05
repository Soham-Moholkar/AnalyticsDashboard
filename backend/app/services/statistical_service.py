"""
Advanced analytics service with statistical analysis and forecasting
"""
import pandas as pd
import numpy as np
from typing import Dict, List, Tuple
from datetime import datetime, timedelta
from scipy import stats
from sklearn.preprocessing import StandardScaler
import warnings
warnings.filterwarnings('ignore')

# For time series forecasting
try:
    from prophet import Prophet
    PROPHET_AVAILABLE = True
except ImportError:
    PROPHET_AVAILABLE = False

class StatisticalAnalysisService:
    """Advanced statistical analysis and forecasting"""
    
    def descriptive_statistics(self, df: pd.DataFrame) -> Dict:
        """Comprehensive descriptive statistics"""
        
        stats_dict = {
            'price_stats': {
                'mean': float(df['close'].mean()),
                'median': float(df['close'].median()),
                'std': float(df['close'].std()),
                'min': float(df['close'].min()),
                'max': float(df['close'].max()),
                'range': float(df['close'].max() - df['close'].min()),
                'coefficient_of_variation': float(df['close'].std() / df['close'].mean()),
                'skewness': float(df['close'].skew()),
                'kurtosis': float(df['close'].kurtosis())
            },
            'returns_stats': {},
            'volume_stats': {},
            'volatility_analysis': {}
        }
        
        # Returns analysis
        df['returns'] = df['close'].pct_change()
        stats_dict['returns_stats'] = {
            'mean_return': float(df['returns'].mean()),
            'std_return': float(df['returns'].std()),
            'sharpe_ratio': float((df['returns'].mean() / df['returns'].std()) * np.sqrt(252)),
            'positive_days': int((df['returns'] > 0).sum()),
            'negative_days': int((df['returns'] < 0).sum()),
            'max_gain': float(df['returns'].max()),
            'max_loss': float(df['returns'].min())
        }
        
        # Volume analysis
        stats_dict['volume_stats'] = {
            'avg_volume': float(df['volume'].mean()),
            'median_volume': float(df['volume'].median()),
            'volume_std': float(df['volume'].std()),
            'high_volume_days': int((df['volume'] > df['volume'].mean()).sum())
        }
        
        # Volatility analysis (rolling windows)
        df['volatility_10d'] = df['returns'].rolling(window=10).std()
        df['volatility_30d'] = df['returns'].rolling(window=30).std()
        
        stats_dict['volatility_analysis'] = {
            'current_volatility_10d': float(df['volatility_10d'].iloc[-1]),
            'current_volatility_30d': float(df['volatility_30d'].iloc[-1]),
            'avg_volatility': float(df['volatility_30d'].mean()),
            'volatility_trend': 'increasing' if df['volatility_30d'].iloc[-1] > df['volatility_30d'].mean() else 'decreasing'
        }
        
        return stats_dict
    
    def trend_analysis(self, df: pd.DataFrame) -> Dict:
        """Identify trends using statistical methods"""
        
        df = df.copy()
        df['date_ordinal'] = pd.to_datetime(df['date']).map(datetime.toordinal)
        
        # Linear regression for trend
        slope, intercept, r_value, p_value, std_err = stats.linregress(
            df['date_ordinal'], df['close']
        )
        
        # Moving averages crossovers
        df['sma_20'] = df['close'].rolling(window=20).mean()
        df['sma_50'] = df['close'].rolling(window=50).mean()
        
        current_price = df['close'].iloc[-1]
        sma_20_current = df['sma_20'].iloc[-1]
        sma_50_current = df['sma_50'].iloc[-1]
        
        # Determine trend
        if slope > 0:
            trend = 'uptrend'
        elif slope < 0:
            trend = 'downtrend'
        else:
            trend = 'sideways'
        
        # Crossover signal
        if sma_20_current > sma_50_current:
            signal = 'bullish'
        elif sma_20_current < sma_50_current:
            signal = 'bearish'
        else:
            signal = 'neutral'
        
        return {
            'trend': trend,
            'slope': float(slope),
            'r_squared': float(r_value ** 2),
            'p_value': float(p_value),
            'trend_strength': 'strong' if abs(r_value) > 0.7 else 'moderate' if abs(r_value) > 0.4 else 'weak',
            'signal': signal,
            'price_vs_sma20': float((current_price - sma_20_current) / sma_20_current * 100),
            'price_vs_sma50': float((current_price - sma_50_current) / sma_50_current * 100)
        }
    
    def support_resistance_levels(self, df: pd.DataFrame, window: int = 20) -> Dict:
        """Calculate support and resistance levels using pivot points and price action"""
        
        df = df.tail(100).copy()  # Last 100 days
        
        # Pivot Points (Standard)
        high = df['high'].iloc[-1]
        low = df['low'].iloc[-1]
        close = df['close'].iloc[-2]  # Previous close
        
        pivot = (high + low + close) / 3
        r1 = 2 * pivot - low
        r2 = pivot + (high - low)
        r3 = high + 2 * (pivot - low)
        s1 = 2 * pivot - high
        s2 = pivot - (high - low)
        s3 = low - 2 * (high - pivot)
        
        # Find local maxima and minima for support/resistance
        from scipy.signal import argrelextrema
        
        local_max = argrelextrema(df['high'].values, np.greater, order=window)[0]
        local_min = argrelextrema(df['low'].values, np.less, order=window)[0]
        
        resistance_levels = sorted(df['high'].iloc[local_max].values, reverse=True)[:3]
        support_levels = sorted(df['low'].iloc[local_min].values, reverse=True)[:3]
        
        current_price = df['close'].iloc[-1]
        
        return {
            'current_price': float(current_price),
            'pivot_point': float(pivot),
            'resistance_levels': {
                'R1': float(r1),
                'R2': float(r2),
                'R3': float(r3),
                'psychological_resistance': resistance_levels
            },
            'support_levels': {
                'S1': float(s1),
                'S2': float(s2),
                'S3': float(s3),
                'psychological_support': support_levels
            },
            'nearest_resistance': float(min([r for r in [r1, r2, r3] if r > current_price], default=r1)),
            'nearest_support': float(max([s for s in [s1, s2, s3] if s < current_price], default=s1))
        }
    
    def forecast_prices(self, df: pd.DataFrame, days: int = 30) -> Dict:
        """Forecast future prices using multiple methods"""
        
        forecasts = {}
        
        # Method 1: Simple Moving Average Forecast
        df = df.copy()
        sma_20 = df['close'].tail(20).mean()
        forecasts['sma_forecast'] = {
            'method': 'Simple Moving Average (20-day)',
            'predicted_price': float(sma_20),
            'confidence': 'low'
        }
        
        # Method 2: Linear Regression Forecast
        df['date_ordinal'] = pd.to_datetime(df['date']).map(datetime.toordinal)
        X = df['date_ordinal'].values.reshape(-1, 1)
        y = df['close'].values
        
        from sklearn.linear_model import LinearRegression
        model = LinearRegression()
        model.fit(X, y)
        
        # Predict 30 days ahead
        last_date = df['date_ordinal'].iloc[-1]
        future_dates = np.array([last_date + i for i in range(1, days + 1)]).reshape(-1, 1)
        lr_predictions = model.predict(future_dates)
        
        forecasts['linear_regression'] = {
            'method': 'Linear Regression',
            'predictions': [
                {
                    'day': i + 1,
                    'predicted_price': float(lr_predictions[i])
                } for i in range(min(7, days))  # Show first 7 days
            ],
            'confidence': 'medium'
        }
        
        # Method 3: Exponential Moving Average
        ema_span = 20
        ema = df['close'].ewm(span=ema_span).mean().iloc[-1]
        forecasts['ema_forecast'] = {
            'method': f'Exponential Moving Average ({ema_span}-day)',
            'predicted_price': float(ema),
            'confidence': 'medium'
        }
        
        # Method 4: Prophet (if available)
        if PROPHET_AVAILABLE:
            try:
                prophet_df = df[['date', 'close']].copy()
                prophet_df.columns = ['ds', 'y']
                prophet_df['ds'] = pd.to_datetime(prophet_df['ds'])
                
                model = Prophet(daily_seasonality=True, yearly_seasonality=True)
                model.fit(prophet_df)
                
                future = model.make_future_dataframe(periods=days)
                forecast = model.predict(future)
                
                prophet_predictions = forecast.tail(days)[['ds', 'yhat', 'yhat_lower', 'yhat_upper']]
                
                forecasts['prophet'] = {
                    'method': 'Facebook Prophet (Advanced Time Series)',
                    'predictions': [
                        {
                            'date': row['ds'].strftime('%Y-%m-%d'),
                            'predicted_price': float(row['yhat']),
                            'lower_bound': float(row['yhat_lower']),
                            'upper_bound': float(row['yhat_upper'])
                        } for _, row in prophet_predictions.head(7).iterrows()
                    ],
                    'confidence': 'high'
                }
            except Exception as e:
                print(f"Prophet forecasting error: {e}")
        
        return forecasts
    
    def risk_metrics(self, df: pd.DataFrame) -> Dict:
        """Calculate comprehensive risk metrics"""
        
        df = df.copy()
        df['returns'] = df['close'].pct_change()
        
        # Value at Risk (VaR)
        confidence_level = 0.95
        var_95 = np.percentile(df['returns'].dropna(), (1 - confidence_level) * 100)
        
        # Conditional Value at Risk (CVaR)
        cvar_95 = df['returns'][df['returns'] <= var_95].mean()
        
        # Maximum Drawdown
        cumulative = (1 + df['returns']).cumprod()
        running_max = cumulative.expanding().max()
        drawdown = (cumulative - running_max) / running_max
        max_drawdown = drawdown.min()
        
        # Sortino Ratio (downside deviation)
        downside_returns = df['returns'][df['returns'] < 0]
        sortino_ratio = (df['returns'].mean() / downside_returns.std()) * np.sqrt(252) if len(downside_returns) > 0 else 0
        
        return {
            'var_95': float(var_95),
            'cvar_95': float(cvar_95),
            'max_drawdown': float(max_drawdown),
            'sortino_ratio': float(sortino_ratio),
            'downside_volatility': float(downside_returns.std()),
            'risk_level': 'high' if abs(max_drawdown) > 0.3 else 'medium' if abs(max_drawdown) > 0.15 else 'low'
        }

# Singleton instance
statistical_service = StatisticalAnalysisService()
