# Testing Guide for Enhanced Features

## 🧪 Quick Test Checklist

### Prerequisites
- ✅ Backend running on http://localhost:8000
- ✅ Frontend running on http://localhost:3000
- ✅ All dependencies installed (yfinance, prophet, scipy, beautifulsoup4)

---

## 1. Test Real Data Integration

### Test Stock Information API
```bash
# PowerShell
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/stock-info/RELIANCE" | Select-Object -ExpandProperty Content
```

**Expected Response:**
```json
{
  "symbol": "RELIANCE.NS",
  "company_name": "Reliance Industries Limited",
  "sector": "Energy",
  "industry": "Oil & Gas Integrated",
  "market_cap": 1800000000000,
  "pe_ratio": 25.5,
  ...
}
```

### Test Financial Ratios API
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/financial-ratios/RELIANCE" | Select-Object -ExpandProperty Content
```

**Expected Response:**
```json
{
  "pe_ratio": 25.5,
  "pb_ratio": 2.8,
  "debt_to_equity": 0.45,
  "current_ratio": 1.2,
  "roe": 0.15,
  "roa": 0.08
}
```

---

## 2. Test Statistical Analysis

### Test Trend Analysis
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/trend-analysis/TCS" | Select-Object -ExpandProperty Content
```

**Expected Response:**
```json
{
  "trend": "Uptrend",
  "slope": 2.45,
  "r_squared": 0.78,
  "trend_strength": "Moderate",
  "signal": "BUY",
  "price_vs_sma20": 3.2,
  "price_vs_sma50": 5.8
}
```

### Test Support & Resistance Levels
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/support-resistance/INFY" | Select-Object -ExpandProperty Content
```

**Expected Response:**
```json
{
  "current_price": 1450.50,
  "pivot_point": 1445.20,
  "resistance_levels": {
    "R1": 1460.30,
    "R2": 1475.10,
    "R3": 1490.20
  },
  "support_levels": {
    "S1": 1430.10,
    "S2": 1415.00,
    "S3": 1400.20
  }
}
```

---

## 3. Test Price Forecasting

### Test 30-Day Forecast
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/forecast/RELIANCE?days=30" | Select-Object -ExpandProperty Content
```

**Expected Response:**
```json
{
  "forecasts": {
    "sma_forecast": 2850.45,
    "linear_regression_forecast": 2875.20,
    "ema_forecast": 2862.30,
    "prophet_forecast": 2868.75
  }
}
```

**Note**: Prophet forecast may take 5-10 seconds on first run.

---

## 4. Test Risk Metrics

### Test Risk Analysis
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/risk-metrics/HDFC" | Select-Object -ExpandProperty Content
```

**Expected Response:**
```json
{
  "var_95": 0.025,
  "cvar_95": 0.035,
  "max_drawdown": 0.18,
  "sortino_ratio": 1.45,
  "downside_volatility": 0.015,
  "risk_level": "Moderate"
}
```

---

## 5. Test Data Sync

### Sync Real Data to Database
```bash
Invoke-RestMethod -Uri "http://localhost:8000/api/analytics/sync-real-data/RELIANCE" -Method POST
```

**Expected Response:**
```json
{
  "symbol": "RELIANCE",
  "records_synced": 500,
  "message": "Successfully synced 500 records for RELIANCE"
}
```

---

## 6. Frontend Testing

### Test Comprehensive Analytics Tab
1. Open http://localhost:3000
2. Select "RELIANCE" from search
3. Click "Comprehensive Analytics" tab
4. Verify sections load:
   - ✅ Company Information
   - ✅ Financial Ratios
   - ✅ Trend Analysis
   - ✅ Support & Resistance Levels
   - ✅ Risk Metrics

### Test Price Forecast Component
1. Scroll to "Price Forecast" section
2. Select "30 Days" from dropdown
3. Click "Generate Forecast"
4. Verify 4 forecast cards appear:
   - ✅ Simple Moving Average
   - ✅ Linear Regression
   - ✅ Exponential Moving Average
   - ✅ Prophet AI Model

### Test Multiple Stocks
Test with different NSE stocks:
- ✅ RELIANCE (Reliance Industries)
- ✅ TCS (Tata Consultancy Services)
- ✅ INFY (Infosys)
- ✅ HDFC (HDFC Bank)
- ✅ ICICIBANK (ICICI Bank)

---

## 7. Advanced Analytics Testing

### Test Heatmaps (Already Working)
1. Go to "Advanced Analytics" tab
2. Click through all 3 heatmap types:
   - ✅ Correlation Matrix
   - ✅ Price Metrics Heatmap
   - ✅ Trading Indicators Heatmap

### Test ML Models (Already Working)
1. In "Advanced Analytics" tab
2. Click "Train All Models"
3. Wait 30-45 seconds
4. Verify all 9 models trained:
   - ✅ Random Forest
   - ✅ Gradient Boosting
   - ✅ Logistic Regression
   - ✅ SVM
   - ✅ K-Nearest Neighbors
   - ✅ Decision Tree
   - ✅ Naive Bayes
   - ✅ AdaBoost
   - ✅ Neural Network (MLP)

---

## 8. Error Handling Tests

### Test Invalid Symbol
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/stock-info/INVALID" -ErrorAction Continue
```
**Expected**: 404 or 500 with error message

### Test Insufficient Data
```bash
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/forecast/NEWSTOCK?days=90" -ErrorAction Continue
```
**Expected**: 400 "Insufficient data for forecasting"

---

## 9. Performance Tests

### Measure API Response Times
```powershell
# Test forecast speed
$start = Get-Date
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/forecast/RELIANCE?days=30"
$end = Get-Date
$elapsed = $end - $start
Write-Host "Forecast took: $($elapsed.TotalSeconds) seconds"
```

**Expected Times:**
- Stock Info: < 2 seconds
- Trend Analysis: < 1 second
- Risk Metrics: < 1 second
- Forecast (with Prophet): 2-5 seconds

---

## 10. Integration Tests

### Full Workflow Test
```bash
# 1. Sync real data
Invoke-RestMethod -Uri "http://localhost:8000/api/analytics/sync-real-data/RELIANCE" -Method POST

# 2. Get stock info
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/stock-info/RELIANCE"

# 3. Analyze trend
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/trend-analysis/RELIANCE"

# 4. Get support/resistance
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/support-resistance/RELIANCE"

# 5. Calculate risk
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/risk-metrics/RELIANCE"

# 6. Generate forecast
Invoke-WebRequest -Uri "http://localhost:8000/api/analytics/forecast/RELIANCE?days=30"
```

---

## 📊 Test Results Template

Create a test report:

```markdown
# Test Results - [Date]

## API Endpoints
- [ ] Stock Info API: PASS/FAIL
- [ ] Financial Ratios API: PASS/FAIL
- [ ] Trend Analysis API: PASS/FAIL
- [ ] Support/Resistance API: PASS/FAIL
- [ ] Risk Metrics API: PASS/FAIL
- [ ] Forecast API: PASS/FAIL
- [ ] Data Sync API: PASS/FAIL

## Frontend Components
- [ ] Comprehensive Analytics Tab: PASS/FAIL
- [ ] Price Forecast Component: PASS/FAIL
- [ ] Risk Metrics Display: PASS/FAIL
- [ ] Support/Resistance Display: PASS/FAIL

## Performance
- Stock Info API: ___ seconds
- Forecast API: ___ seconds
- Risk Metrics API: ___ seconds

## Issues Found
1. [Issue description]
2. [Issue description]

## Notes
[Any additional observations]
```

---

## 🐛 Common Issues & Solutions

### Issue: "yfinance module not found"
**Solution:**
```bash
cd backend
.\venv\Scripts\Activate.ps1
pip install yfinance
```

### Issue: "Prophet not installed"
**Solution:**
```bash
pip install prophet
# If fails, try: pip install pystan prophet
```

### Issue: "Stock data not found"
**Cause**: Invalid NSE symbol or network issue
**Solution**: 
- Verify symbol exists on NSE
- Check internet connection
- Try syncing data first

### Issue: "Insufficient data for forecasting"
**Cause**: Not enough historical data in database
**Solution**:
```bash
# Sync 2 years of data
Invoke-RestMethod -Uri "http://localhost:8000/api/analytics/sync-real-data/RELIANCE" -Method POST
```

### Issue: Frontend shows "Failed to load"
**Cause**: Backend not running or CORS issue
**Solution**:
- Verify backend is running on port 8000
- Check browser console for errors
- Restart both backend and frontend

---

## ✅ Success Criteria

Your project is working correctly if:

1. ✅ All API endpoints return 200 status
2. ✅ Real data loads from Yahoo Finance
3. ✅ Forecasts generate in < 10 seconds
4. ✅ Risk metrics calculate correctly
5. ✅ Frontend displays all sections
6. ✅ No console errors in browser
7. ✅ Charts and heatmaps render
8. ✅ Multiple stocks work (RELIANCE, TCS, INFY)

---

## 📸 Screenshot Checklist

For your project report, capture:

1. ✅ Comprehensive Analytics dashboard (full view)
2. ✅ Price Forecast with all 4 models
3. ✅ Risk Metrics section
4. ✅ Support/Resistance levels
5. ✅ Trend Analysis with BUY/SELL signal
6. ✅ API documentation (http://localhost:8000/docs)
7. ✅ ML Models comparison (Advanced Analytics tab)
8. ✅ Correlation Heatmap

---

## 🎥 Demo Flow for Presentation

**5-Minute Demo Script:**

1. **[0:00-0:30]** Open dashboard, show overview
2. **[0:30-1:00]** Search for "RELIANCE", show real-time data
3. **[1:00-2:00]** Navigate to Comprehensive Analytics
   - Point out market cap, P/E ratio
   - Show financial ratios (ROE, debt-to-equity)
4. **[2:00-2:30]** Demonstrate trend analysis
   - Highlight BUY/SELL signal
   - Show R² score
5. **[2:30-3:00]** Display support/resistance levels
   - Explain pivot point
   - Show nearest levels
6. **[3:00-3:30]** Show risk metrics
   - VaR, Sortino ratio
   - Risk level classification
7. **[3:30-4:30]** Generate 30-day forecast
   - Compare 4 models
   - Show average consensus
8. **[4:30-5:00]** Quick tour of Advanced Analytics
   - Heatmaps
   - 9 ML models

---

## 🚀 Ready for Production?

Before deploying or submitting:

- [ ] All tests passing
- [ ] Documentation complete
- [ ] README.md updated
- [ ] Requirements.txt current
- [ ] No console errors
- [ ] API docs accessible
- [ ] Screenshots captured
- [ ] Demo script prepared
- [ ] GitHub repo clean
- [ ] Code commented

**You're ready! 🎉**
