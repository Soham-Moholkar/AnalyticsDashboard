# Advanced Analytics Features Documentation

## 🚀 New Features Added

### 1. **Advanced Analytics Tab** ⚡

A completely new tab with cutting-edge visualizations and multi-model ML analysis.

---

## 📊 Heatmap Visualizations

### **Price Metrics Heatmap**
- **What it shows**: Weekly aggregated price metrics over the last 20 weeks
- **Metrics included**:
  - Returns (weekly price changes)
  - Volatility (price stability)
  - Volume (trading activity)
  - High-Low spread (daily price range)
  - Close-Open spread (intraday movement)
- **Use case**: Identify patterns in trading behavior, spot high-volatility periods, detect volume spikes
- **Color coding**: 
  - Green = Positive values (gains, high activity)
  - Red = Negative values (losses, low activity)

### **Trading Indicators Heatmap**
- **What it shows**: 30-day normalized view of all technical indicators
- **Indicators included**:
  - Simple Moving Averages (SMA 5, 10, 20, 50)
  - Exponential Moving Averages (EMA 12, 26)
  - RSI (Relative Strength Index)
  - MACD and Signal lines
  - Bollinger Bands (Upper, Middle, Lower)
  - ATR (Average True Range)
  - OBV (On-Balance Volume)
- **Use case**: See how indicators correlate over time, spot trend changes
- **Normalization**: All values scaled to 0-1 for easy comparison

### **Correlation Matrix**
- **What it shows**: Correlation between ALL technical indicators
- **Size**: Full correlation of 40+ technical features
- **Color coding**:
  - Dark Red = Strong negative correlation (-1.0)
  - White = No correlation (0.0)
  - Dark Blue = Strong positive correlation (+1.0)
- **Use case**: 
  - Find which indicators move together
  - Identify redundant indicators
  - Discover leading/lagging relationships
  - Understand indicator independence for ML model feature selection

---

## 🧠 Advanced ML Models Panel

### **9 Different Machine Learning Models**

#### Models Included:
1. **Random Forest** - Ensemble of decision trees
2. **Gradient Boosting** - Sequential ensemble learning
3. **Logistic Regression** - Linear classification
4. **Support Vector Machine (SVM)** - Maximum margin classifier
5. **K-Nearest Neighbors (KNN)** - Instance-based learning
6. **Decision Tree** - Single tree classifier
7. **Naive Bayes** - Probabilistic classifier
8. **AdaBoost** - Adaptive boosting ensemble
9. **Neural Network** - Multi-layer perceptron (100-50 neurons)

#### Metrics Displayed for Each Model:
- **Accuracy**: Overall correctness (%)
- **Precision**: True positive accuracy (%)
- **Recall**: Sensitivity to positive cases (%)
- **F1 Score**: Harmonic mean of precision and recall (%)
- **Cross-Validation**: 5-fold CV mean ± std deviation (%)

#### Features:
- **Auto-selection**: Best model highlighted in green
- **Ranked display**: Models sorted by accuracy
- **One-click training**: Train all 9 models with single button
- **Training time**: ~1-2 minutes for all models
- **Model persistence**: Results saved for later visualization

---

## 📈 Model Performance Analysis

### **Performance Comparison Chart**
- **Format**: Horizontal bar charts (4 metrics × 9 models)
- **Metrics visualized**:
  - Accuracy
  - Precision
  - Recall
  - F1 Score
- **Color coding**: Viridis gradient (each model gets unique color)
- **Values**: Displayed on each bar for precise reading
- **Use case**: Quick visual comparison of all models

### **Confusion Matrices (All Models)**
- **Layout**: 3×3 grid showing all 9 models
- **Matrix format**: 2×2 confusion matrix per model
  - True Positives (UP predicted correctly)
  - True Negatives (DOWN predicted correctly)
  - False Positives (Predicted UP but was DOWN)
  - False Negatives (Predicted DOWN but was UP)
- **Heatmap colors**: Blue gradient (darker = more predictions)
- **Accuracy shown**: In each subplot title
- **Use case**: 
  - See which models are better at predicting UP vs DOWN
  - Identify model biases
  - Compare error patterns across models

---

## 🎯 Technical Details

### Data Requirements
- **Minimum data**: 100 days of price history
- **Recommended**: 2 years (730 days) for model training
- **Optimal**: 3+ years for correlation analysis

### Feature Engineering
- **40+ Technical Indicators** computed automatically:
  - **Trend**: SMA (5,10,20,50,100,200), EMA (12,26)
  - **Momentum**: RSI, MACD, ROC, MOM
  - **Volatility**: ATR, Bollinger Bands, Standard Deviation
  - **Volume**: OBV, Volume SMA, Volume change
  - **Price patterns**: High-low spreads, returns, log returns

### ML Pipeline
1. **Data Collection**: Fetch from database/NSE API
2. **Feature Engineering**: Calculate 40+ indicators
3. **Data Cleaning**: Remove NaN values
4. **Target Creation**: Binary classification (UP/DOWN next day)
5. **Train-Test Split**: 80-20 split, no shuffling (time series)
6. **Model Training**: Fit all 9 models
7. **Evaluation**: Calculate metrics, confusion matrices
8. **Visualization**: Generate matplotlib/seaborn plots
9. **Serialization**: Save models and results

### Visualization Technologies
- **Backend**: Matplotlib + Seaborn (Python)
- **Image Format**: Base64-encoded PNG
- **Resolution**: 100 DPI (high quality)
- **Size**: Optimized for web display
- **Download**: Available for all visualizations

---

## 💡 How to Use

### Step-by-Step Guide:

#### 1. Navigate to Advanced Analytics Tab
   - Click the "Advanced Analytics" tab (⚡ icon)

#### 2. Train Models First
   - Click "Train All Models" button in Advanced ML Models panel
   - Wait 1-2 minutes for training to complete
   - Best model will be highlighted automatically

#### 3. Explore Heatmaps
   - Switch between three heatmap types:
     - **Price Metrics**: See weekly trading patterns
     - **Trading Indicators**: View 30-day indicator trends
     - **Correlation Matrix**: Analyze indicator relationships
   - Download any heatmap using the download button

#### 4. Analyze Model Performance
   - View "Performance Comparison" chart
   - Study "Confusion Matrices" to understand model behavior
   - Download visualizations for reports/presentations

#### 5. Compare with Basic ML
   - Switch to "ML Insights" tab
   - See the original Random Forest model
   - Compare with advanced multi-model results

---

## 🔍 Use Cases

### For Traders:
- **Heatmaps**: Spot unusual patterns, high-volatility periods
- **Correlation**: Understand which indicators confirm each other
- **Multiple Models**: Get consensus predictions (if 7/9 models say UP, high confidence!)

### For Data Scientists:
- **Feature Selection**: Use correlation matrix to remove redundant features
- **Model Comparison**: See which algorithms work best for stock prediction
- **Error Analysis**: Study confusion matrices to understand failure modes

### For Students/Researchers:
- **Learning**: See how different ML algorithms perform on real data
- **Experimentation**: Compare ensemble vs single models
- **Visualization**: Professional-quality charts for papers/projects

---

## 📥 Download Capabilities

All visualizations can be downloaded as PNG images:
- High resolution (100 DPI)
- Filename format: `{SYMBOL}_{TYPE}.png`
- Examples:
  - `RELIANCE_correlation_matrix.png`
  - `TCS_model_comparison.png`
  - `INFY_price_metrics_heatmap.png`

---

## ⚡ Performance Notes

### Training Time:
- **Single model (original)**: ~5-10 seconds
- **All 9 models**: ~1-2 minutes
- **Heatmap generation**: ~2-5 seconds each

### Memory Usage:
- **Models**: ~10-50 MB per stock
- **Visualizations**: ~500 KB - 2 MB per image
- **Cache**: Cleared automatically for new stocks

### Accuracy Expectations:
- **Financial data**: Inherently noisy and unpredictable
- **Typical accuracy**: 55-70% (better than random 50%)
- **Best models**: Usually ensemble methods (Random Forest, Gradient Boosting)
- **Overfitting risk**: Mitigated by cross-validation

---

## 🛠️ Technical Stack

### Backend:
- **FastAPI**: REST API endpoints
- **scikit-learn**: ML algorithms
- **Matplotlib/Seaborn**: Visualization
- **Pandas/NumPy**: Data manipulation
- **Joblib**: Model serialization

### Frontend:
- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Base64 images**: Direct rendering from API

---

## 🎓 Educational Value

This dashboard demonstrates:
- ✅ End-to-end ML pipeline
- ✅ Multiple algorithm comparison
- ✅ Professional data visualization
- ✅ Real-world financial data analysis
- ✅ Full-stack development (Python + TypeScript)
- ✅ API design and integration
- ✅ Responsive UI/UX design

---

## 🚀 Future Enhancements (Ideas)

1. **Real-time NSE data** integration
2. **More models**: XGBoost, LightGBM, CatBoost
3. **Deep Learning**: LSTM, GRU for time series
4. **Fundamental analysis**: P/E ratio, EPS, debt-equity
5. **Sentiment analysis**: News and social media
6. **Portfolio optimization**: Modern Portfolio Theory
7. **Backtesting**: Historical strategy testing
8. **Alerts**: Email/SMS for predictions
9. **Multi-stock comparison**: Side-by-side analysis
10. **Export to Excel/CSV**: Raw data download

---

## 📞 Support

For issues or questions:
- Check browser console (F12) for errors
- Ensure both backend (8000) and frontend (3000) are running
- Try refreshing the page
- Check TROUBLESHOOTING.md in the project root

---

**Enjoy exploring the advanced analytics! 🎉**
