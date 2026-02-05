"""
Advanced ML Service with multiple models and extensive visualizations
"""
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Dict, List, Tuple
from datetime import datetime
import joblib

# ML Models
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, AdaBoostClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.tree import DecisionTreeClassifier
from sklearn.neural_network import MLPClassifier

# Metrics
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report, roc_auc_score, roc_curve
)
from sklearn.model_selection import train_test_split, cross_val_score

# Visualization
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64

from app.services.ml_service import ml_service
from app.config import settings

class AdvancedMLService:
    def __init__(self):
        self.model_dir = Path("models")
        self.model_dir.mkdir(exist_ok=True)
        self.viz_dir = Path("visualizations")
        self.viz_dir.mkdir(exist_ok=True)
        
        # Define multiple models (only 4 models)
        self.models = {
            'random_forest': RandomForestClassifier(n_estimators=100, random_state=42),
            'logistic_regression': LogisticRegression(max_iter=1000, random_state=42),
            'knn': KNeighborsClassifier(n_neighbors=5),
            'linear_regression': LogisticRegression(max_iter=1000, random_state=42)  # Using LogisticRegression as classifier
        }
    
    def train_multiple_models(self, symbol: str, df: pd.DataFrame) -> Dict:
        """Train multiple ML models and compare performance"""
        
        # Engineer features using existing service
        df_features = ml_service.feature_engineer.engineer_features(df)
        df_features = df_features.dropna()
        
        if len(df_features) < 100:
            raise ValueError(f"Insufficient data. Need at least 100 samples, got {len(df_features)}")
        
        # Prepare features and target
        feature_cols = ml_service._get_feature_columns()
        X = df_features[feature_cols].values
        
        # Create target: 1 if next day's close > today's close
        df_features['target'] = (df_features['close'].shift(-1) > df_features['close']).astype(int)
        df_features = df_features.dropna()
        y = df_features['target'].values
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, shuffle=False
        )
        
        results = {}
        trained_models = {}
        
        # Train each model
        for model_name, model in self.models.items():
            try:
                # Train
                model.fit(X_train, y_train)
                
                # Predict
                y_pred = model.predict(X_test)
                y_pred_proba = model.predict_proba(X_test)[:, 1] if hasattr(model, 'predict_proba') else None
                
                # Calculate metrics
                accuracy = accuracy_score(y_test, y_pred)
                precision = precision_score(y_test, y_pred, zero_division=0)
                recall = recall_score(y_test, y_pred, zero_division=0)
                f1 = f1_score(y_test, y_pred, zero_division=0)
                
                # Cross-validation
                cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='accuracy')
                
                results[model_name] = {
                    'accuracy': float(accuracy),
                    'precision': float(precision),
                    'recall': float(recall),
                    'f1_score': float(f1),
                    'cv_mean': float(cv_scores.mean()),
                    'cv_std': float(cv_scores.std()),
                    'confusion_matrix': confusion_matrix(y_test, y_pred).tolist(),
                    'classification_report': classification_report(y_test, y_pred, output_dict=True)
                }
                
                if y_pred_proba is not None:
                    results[model_name]['roc_auc'] = float(roc_auc_score(y_test, y_pred_proba))
                
                trained_models[model_name] = model
                
            except Exception as e:
                print(f"Error training {model_name}: {e}")
                continue
        
        # Save best model
        best_model_name = max(results.items(), key=lambda x: x[1]['accuracy'])[0]
        best_model = trained_models[best_model_name]
        
        joblib.dump({
            'model': best_model,
            'model_name': best_model_name,
            'feature_cols': feature_cols,
            'trained_at': datetime.now(),
            'all_results': results
        }, self.model_dir / f"{symbol}_advanced_model.joblib")
        
        return {
            'symbol': symbol,
            'results': results,
            'best_model': best_model_name,
            'trained_at': datetime.now()
        }
    
    def generate_correlation_matrix(self, df: pd.DataFrame) -> str:
        """Generate correlation matrix heatmap"""
        
        df_features = ml_service.feature_engineer.engineer_features(df)
        df_features = df_features.dropna()
        
        # Select numeric columns
        numeric_cols = df_features.select_dtypes(include=[np.number]).columns
        correlation_matrix = df_features[numeric_cols].corr()
        
        # Create heatmap
        plt.figure(figsize=(20, 16))
        sns.heatmap(
            correlation_matrix,
            annot=False,
            cmap='coolwarm',
            center=0,
            square=True,
            linewidths=0.5,
            cbar_kws={"shrink": 0.8}
        )
        plt.title('Technical Indicators Correlation Matrix', fontsize=16, pad=20)
        plt.tight_layout()
        
        # Convert to base64
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()
        
        return image_base64
    
    def generate_model_comparison_chart(self, results: Dict) -> str:
        """Generate model comparison visualization"""
        
        models = list(results.keys())
        metrics = ['accuracy', 'precision', 'recall', 'f1_score']
        
        fig, axes = plt.subplots(2, 2, figsize=(15, 12))
        fig.suptitle('Model Performance Comparison', fontsize=16, fontweight='bold')
        
        for idx, metric in enumerate(metrics):
            ax = axes[idx // 2, idx % 2]
            values = [results[model][metric] for model in models]
            
            bars = ax.barh(models, values, color=plt.cm.viridis(np.linspace(0, 1, len(models))))
            ax.set_xlabel(metric.replace('_', ' ').title(), fontsize=12)
            ax.set_xlim(0, 1)
            ax.grid(axis='x', alpha=0.3)
            
            # Add value labels
            for bar, value in zip(bars, values):
                ax.text(value, bar.get_y() + bar.get_height()/2, 
                       f'{value:.3f}', ha='left', va='center', fontsize=9)
        
        plt.tight_layout()
        
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()
        
        return image_base64
    
    def generate_confusion_matrices(self, results: Dict) -> str:
        """Generate confusion matrices for all models"""
        
        n_models = len(results)
        cols = 3
        rows = (n_models + cols - 1) // cols
        
        fig, axes = plt.subplots(rows, cols, figsize=(15, 5*rows))
        fig.suptitle('Confusion Matrices - All Models', fontsize=16, fontweight='bold')
        
        axes = axes.flatten() if n_models > 1 else [axes]
        
        for idx, (model_name, model_results) in enumerate(results.items()):
            if idx < len(axes):
                cm = np.array(model_results['confusion_matrix'])
                sns.heatmap(
                    cm, annot=True, fmt='d', cmap='Blues',
                    ax=axes[idx], cbar=False,
                    xticklabels=['Down', 'Up'],
                    yticklabels=['Down', 'Up']
                )
                axes[idx].set_title(f'{model_name.replace("_", " ").title()}\nAcc: {model_results["accuracy"]:.3f}')
                axes[idx].set_ylabel('True Label')
                axes[idx].set_xlabel('Predicted Label')
        
        # Hide empty subplots
        for idx in range(n_models, len(axes)):
            axes[idx].axis('off')
        
        plt.tight_layout()
        
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()
        
        return image_base64
    
    def generate_price_metrics_heatmap(self, df: pd.DataFrame) -> str:
        """Generate heatmap for price-related metrics"""
        
        # Calculate various metrics
        df_copy = df.copy()
        df_copy['returns'] = df_copy['close'].pct_change()
        df_copy['log_returns'] = np.log(df_copy['close'] / df_copy['close'].shift(1))
        df_copy['volatility'] = df_copy['returns'].rolling(window=20).std()
        df_copy['high_low_spread'] = df_copy['high'] - df_copy['low']
        df_copy['close_open_spread'] = df_copy['close'] - df_copy['open']
        df_copy['volume_change'] = df_copy['volume'].pct_change()
        
        # Group by week and calculate aggregates
        df_copy['week'] = pd.to_datetime(df_copy['date']).dt.to_period('W')
        
        weekly_metrics = df_copy.groupby('week').agg({
            'returns': 'sum',
            'volatility': 'mean',
            'volume': 'sum',
            'high_low_spread': 'mean',
            'close_open_spread': 'sum'
        }).tail(20)  # Last 20 weeks
        
        # Create heatmap
        plt.figure(figsize=(12, 8))
        sns.heatmap(
            weekly_metrics.T,
            cmap='RdYlGn',
            center=0,
            annot=True,
            fmt='.2f',
            linewidths=0.5,
            cbar_kws={"shrink": 0.8}
        )
        plt.title('Weekly Price Metrics Heatmap (Last 20 Weeks)', fontsize=14, pad=20)
        plt.xlabel('Week')
        plt.ylabel('Metric')
        plt.tight_layout()
        
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()
        
        return image_base64
    
    def generate_trading_metrics_heatmap(self, df: pd.DataFrame) -> str:
        """Generate comprehensive trading metrics heatmap"""
        
        df_features = ml_service.feature_engineer.engineer_features(df)
        df_features = df_features.dropna()
        
        # Select key technical indicators
        indicators = [
            'sma_5', 'sma_10', 'sma_20', 'sma_50',
            'ema_12', 'ema_26',
            'rsi',
            'macd', 'macd_signal',
            'bb_upper', 'bb_middle', 'bb_lower',
            'atr',
            'obv'
        ]
        
        # Get last 30 days
        df_subset = df_features[indicators].tail(30)
        
        # Normalize each column to 0-1 range for better visualization
        df_normalized = (df_subset - df_subset.min()) / (df_subset.max() - df_subset.min())
        
        plt.figure(figsize=(16, 10))
        sns.heatmap(
            df_normalized.T,
            cmap='viridis',
            cbar_kws={"shrink": 0.8, "label": "Normalized Value"},
            linewidths=0.1
        )
        plt.title('Technical Indicators Heatmap (Last 30 Days - Normalized)', fontsize=14, pad=20)
        plt.xlabel('Day (Most Recent →)')
        plt.ylabel('Technical Indicator')
        plt.tight_layout()
        
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.read()).decode()
        plt.close()
        
        return image_base64

# Singleton instance
advanced_ml_service = AdvancedMLService()
