'use client'

import React, { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Activity, AlertTriangle, Target } from 'lucide-react'

interface StockInfo {
  symbol: string
  company_name: string
  sector: string
  industry: string
  market_cap: number
  pe_ratio: number
  dividend_yield: number
  beta: number
  '52w_high'?: number
  '52w_low'?: number
}

interface FinancialRatios {
  pe_ratio: number
  pb_ratio: number
  debt_to_equity: number
  current_ratio: number
  roe: number
  roa: number
}

interface TrendAnalysis {
  trend: string
  slope: number
  r_squared: number
  trend_strength: string
  signal: string
  price_vs_sma20: number
  price_vs_sma50: number
}

interface SupportResistance {
  current_price: number
  pivot_point: number
  resistance_levels: { R1: number; R2: number; R3: number }
  support_levels: { S1: number; S2: number; S3: number }
  nearest_resistance: number
  nearest_support: number
}

interface RiskMetrics {
  var_95: number
  cvar_95: number
  max_drawdown: number
  sortino_ratio: number
  downside_volatility: number
  risk_level: string
}

interface ComprehensiveAnalyticsProps {
  symbol: string
}

export default function ComprehensiveAnalytics({ symbol }: ComprehensiveAnalyticsProps) {
  const [loading, setLoading] = useState(true)
  const [stockInfo, setStockInfo] = useState<StockInfo | null>(null)
  const [ratios, setRatios] = useState<FinancialRatios | null>(null)
  const [trend, setTrend] = useState<TrendAnalysis | null>(null)
  const [levels, setLevels] = useState<SupportResistance | null>(null)
  const [risk, setRisk] = useState<RiskMetrics | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)

  useEffect(() => {
    loadAllAnalytics()
  }, [symbol])

  const loadAllAnalytics = async () => {
    setLoading(true)
    setError(null)
    setWarning(null)

    try {
      const [infoRes, ratiosRes, trendRes, levelsRes, riskRes] = await Promise.allSettled([
        fetch(`http://localhost:8000/api/analytics/stock-info/${symbol}`),
        fetch(`http://localhost:8000/api/analytics/financial-ratios/${symbol}`),
        fetch(`http://localhost:8000/api/analytics/trend-analysis/${symbol}`),
        fetch(`http://localhost:8000/api/analytics/support-resistance/${symbol}`),
        fetch(`http://localhost:8000/api/analytics/risk-metrics/${symbol}`)
      ])

      let didLoad = false
      let didFail = false

      if (infoRes.status === 'fulfilled' && infoRes.value.ok) {
        setStockInfo(await infoRes.value.json())
        didLoad = true
      } else {
        didFail = true
      }

      if (ratiosRes.status === 'fulfilled' && ratiosRes.value.ok) {
        setRatios(await ratiosRes.value.json())
        didLoad = true
      } else {
        didFail = true
      }

      if (trendRes.status === 'fulfilled' && trendRes.value.ok) {
        setTrend(await trendRes.value.json())
        didLoad = true
      } else {
        didFail = true
      }

      if (levelsRes.status === 'fulfilled' && levelsRes.value.ok) {
        setLevels(await levelsRes.value.json())
        didLoad = true
      } else {
        didFail = true
      }

      if (riskRes.status === 'fulfilled' && riskRes.value.ok) {
        setRisk(await riskRes.value.json())
        didLoad = true
      } else {
        didFail = true
      }

      if (!didLoad && didFail) {
        setError('Failed to load analytics data')
      } else if (didFail) {
        setWarning('Some analytics data could not be loaded.')
      }
    } catch (err) {
      setError('Failed to load analytics data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (value: number | undefined, decimals = 2) => {
    if (value === undefined || value === null) return 'N/A'
    return value.toFixed(decimals)
  }

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined || value === null) return 'N/A'
    if (value >= 1e9) return `₹${(value / 1e9).toFixed(2)}B`
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)}Cr`
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)}L`
    return `₹${value.toFixed(2)}`
  }

  const getTrendColor = (trend: string) => {
    switch (trend?.toLowerCase()) {
      case 'strong uptrend': return 'text-green-600'
      case 'uptrend': return 'text-green-500'
      case 'strong downtrend': return 'text-red-600'
      case 'downtrend': return 'text-red-500'
      default: return 'text-gray-600'
    }
  }

  const getRiskColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'text-green-600'
      case 'moderate': return 'text-yellow-600'
      case 'high': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {warning && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">{warning}</p>
        </div>
      )}
      {/* Stock Info Section */}
      {stockInfo && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <DollarSign className="w-6 h-6 mr-2 text-blue-600" />
            Company Information
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-gray-600 text-sm">Company</p>
              <p className="font-semibold">{stockInfo.company_name}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Sector</p>
              <p className="font-semibold">{stockInfo.sector}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Industry</p>
              <p className="font-semibold">{stockInfo.industry}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Market Cap</p>
              <p className="font-semibold">{formatCurrency(stockInfo.market_cap)}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">P/E Ratio</p>
              <p className="font-semibold">{formatNumber(stockInfo.pe_ratio)}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Beta</p>
              <p className="font-semibold">{formatNumber(stockInfo.beta)}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">52W High</p>
              <p className="font-semibold">{formatCurrency(stockInfo['52w_high'])}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">52W Low</p>
              <p className="font-semibold">{formatCurrency(stockInfo['52w_low'])}</p>
            </div>
          </div>
        </div>
      )}

      {/* Financial Ratios Section */}
      {ratios && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <Activity className="w-6 h-6 mr-2 text-purple-600" />
            Financial Ratios
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">P/E Ratio</p>
              <p className="text-2xl font-bold text-purple-600">{formatNumber(ratios.pe_ratio)}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">P/B Ratio</p>
              <p className="text-2xl font-bold text-blue-600">{formatNumber(ratios.pb_ratio)}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">ROE</p>
              <p className="text-2xl font-bold text-green-600">{formatNumber(ratios.roe * 100)}%</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">ROA</p>
              <p className="text-2xl font-bold text-yellow-600">{formatNumber(ratios.roa * 100)}%</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Debt to Equity</p>
              <p className="text-2xl font-bold text-red-600">{formatNumber(ratios.debt_to_equity)}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Current Ratio</p>
              <p className="text-2xl font-bold text-indigo-600">{formatNumber(ratios.current_ratio)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Trend Analysis Section */}
      {trend && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-green-600" />
            Trend Analysis
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <p className="text-gray-600 text-sm">Current Trend</p>
                <p className={`text-2xl font-bold ${getTrendColor(trend.trend)}`}>
                  {trend.trend}
                </p>
              </div>
              <div className="mb-4">
                <p className="text-gray-600 text-sm">Trend Strength</p>
                <p className="text-lg font-semibold">{trend.trend_strength}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Signal</p>
                <p className={`text-lg font-semibold ${
                  trend.signal === 'BUY' ? 'text-green-600' : 
                  trend.signal === 'SELL' ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {trend.signal}
                </p>
              </div>
            </div>
            <div>
              <div className="mb-4">
                <p className="text-gray-600 text-sm">Slope</p>
                <p className="font-semibold">{formatNumber(trend.slope, 4)}</p>
              </div>
              <div className="mb-4">
                <p className="text-gray-600 text-sm">R² Score</p>
                <p className="font-semibold">{formatNumber(trend.r_squared, 4)}</p>
              </div>
              <div className="mb-4">
                <p className="text-gray-600 text-sm">Price vs SMA(20)</p>
                <p className={`font-semibold ${trend.price_vs_sma20 > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatNumber(trend.price_vs_sma20)}%
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Price vs SMA(50)</p>
                <p className={`font-semibold ${trend.price_vs_sma50 > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatNumber(trend.price_vs_sma50)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Support & Resistance Section */}
      {levels && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <Target className="w-6 h-6 mr-2 text-blue-600" />
            Support & Resistance Levels
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-600 text-sm mb-2">Current Price</p>
              <p className="text-3xl font-bold text-blue-600 mb-4">
                {formatCurrency(levels.current_price)}
              </p>
              <p className="text-gray-600 text-sm mb-2">Pivot Point</p>
              <p className="text-xl font-semibold mb-4">
                {formatCurrency(levels.pivot_point)}
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Resistance Levels</p>
                <div className="space-y-1">
                  <div className="flex justify-between items-center bg-red-50 p-2 rounded">
                    <span className="text-sm font-medium">R3</span>
                    <span className="font-semibold text-red-600">
                      {formatCurrency(levels.resistance_levels.R3)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-red-50 p-2 rounded">
                    <span className="text-sm font-medium">R2</span>
                    <span className="font-semibold text-red-600">
                      {formatCurrency(levels.resistance_levels.R2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-red-50 p-2 rounded">
                    <span className="text-sm font-medium">R1</span>
                    <span className="font-semibold text-red-600">
                      {formatCurrency(levels.resistance_levels.R1)}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Support Levels</p>
                <div className="space-y-1">
                  <div className="flex justify-between items-center bg-green-50 p-2 rounded">
                    <span className="text-sm font-medium">S1</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(levels.support_levels.S1)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-green-50 p-2 rounded">
                    <span className="text-sm font-medium">S2</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(levels.support_levels.S2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-green-50 p-2 rounded">
                    <span className="text-sm font-medium">S3</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(levels.support_levels.S3)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Risk Metrics Section */}
      {risk && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-orange-600" />
            Risk Metrics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-red-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Value at Risk (95%)</p>
              <p className="text-2xl font-bold text-red-600">{formatNumber(risk.var_95 * 100)}%</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">CVaR (95%)</p>
              <p className="text-2xl font-bold text-orange-600">{formatNumber(risk.cvar_95 * 100)}%</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Max Drawdown</p>
              <p className="text-2xl font-bold text-yellow-600">{formatNumber(risk.max_drawdown * 100)}%</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Sortino Ratio</p>
              <p className="text-2xl font-bold text-blue-600">{formatNumber(risk.sortino_ratio)}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Downside Volatility</p>
              <p className="text-2xl font-bold text-purple-600">{formatNumber(risk.downside_volatility * 100)}%</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-600 text-sm">Risk Level</p>
              <p className={`text-2xl font-bold ${getRiskColor(risk.risk_level)}`}>
                {risk.risk_level}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
