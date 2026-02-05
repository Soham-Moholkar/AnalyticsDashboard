'use client'

import React, { useState, useEffect } from 'react'
import { LineChart, Calendar, TrendingUp } from 'lucide-react'

interface ForecastData {
  forecasts: {
    sma_forecast: number
    linear_regression_forecast: number
    ema_forecast: number
    prophet_forecast?: number
  }
}

interface PriceForecastProps {
  symbol: string
}

export default function PriceForecast({ symbol }: PriceForecastProps) {
  const [loading, setLoading] = useState(false)
  const [forecast, setForecast] = useState<ForecastData | null>(null)
  const [days, setDays] = useState(30)
  const [error, setError] = useState<string | null>(null)

  const loadForecast = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`http://localhost:8000/api/analytics/forecast/${symbol}?days=${days}`)
      if (!response.ok) throw new Error('Failed to load forecast')
      
      const data = await response.json()
      setForecast(data)
    } catch (err) {
      setError('Failed to load forecast data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (value: number | undefined) => {
    if (value === undefined || value === null) return 'N/A'
    return `₹${value.toFixed(2)}`
  }

  const getChangeColor = (value: number) => {
    if (value > 0) return 'text-green-600'
    if (value < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold mb-4 flex items-center">
        <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
        Price Forecast
      </h3>

      {/* Controls */}
      <div className="mb-6 flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-gray-600" />
          <label htmlFor="forecast-days" className="text-sm font-medium text-gray-700">Forecast Days:</label>
          <select
            id="forecast-days"
            title="Select forecast period"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={7}>7 Days</option>
            <option value={15}>15 Days</option>
            <option value={30}>30 Days</option>
            <option value={60}>60 Days</option>
            <option value={90}>90 Days</option>
          </select>
        </div>
        <button
          onClick={loadForecast}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center space-x-2"
        >
          <LineChart className="w-4 h-4" />
          <span>{loading ? 'Generating...' : 'Generate Forecast'}</span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Forecast Results */}
      {forecast && !loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* SMA Forecast */}
            <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
              <h4 className="font-semibold text-blue-800 mb-2">Simple Moving Average</h4>
              <p className="text-3xl font-bold text-blue-600">
                {formatNumber(forecast.forecasts.sma_forecast)}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Based on historical moving averages
              </p>
            </div>

            {/* Linear Regression Forecast */}
            <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-600">
              <h4 className="font-semibold text-purple-800 mb-2">Linear Regression</h4>
              <p className="text-3xl font-bold text-purple-600">
                {formatNumber(forecast.forecasts.linear_regression_forecast)}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Based on statistical trend analysis
              </p>
            </div>

            {/* EMA Forecast */}
            <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-600">
              <h4 className="font-semibold text-green-800 mb-2">Exponential Moving Average</h4>
              <p className="text-3xl font-bold text-green-600">
                {formatNumber(forecast.forecasts.ema_forecast)}
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Weighted recent prices more heavily
              </p>
            </div>

            {/* Prophet Forecast */}
            {forecast.forecasts.prophet_forecast && (
              <div className="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-600">
                <h4 className="font-semibold text-orange-800 mb-2">Prophet AI Model</h4>
                <p className="text-3xl font-bold text-orange-600">
                  {formatNumber(forecast.forecasts.prophet_forecast)}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Advanced time series forecasting
                </p>
              </div>
            )}
          </div>

          {/* Forecast Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mt-6">
            <h4 className="font-semibold text-gray-800 mb-3">Forecast Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Average Forecast:</span>
                <span className="font-semibold">
                  {formatNumber(
                    (forecast.forecasts.sma_forecast +
                      forecast.forecasts.linear_regression_forecast +
                      forecast.forecasts.ema_forecast +
                      (forecast.forecasts.prophet_forecast || 0)) /
                      (forecast.forecasts.prophet_forecast ? 4 : 3)
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Forecast Period:</span>
                <span className="font-semibold">{days} days ahead</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Models Used:</span>
                <span className="font-semibold">
                  {forecast.forecasts.prophet_forecast ? '4' : '3'} models
                </span>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
            <p className="text-sm text-yellow-800">
              <strong>Disclaimer:</strong> These forecasts are based on historical data and statistical models. 
              They should not be considered as financial advice. Always conduct your own research and consult 
              with financial advisors before making investment decisions.
            </p>
          </div>
        </div>
      )}

      {/* Initial State */}
      {!forecast && !loading && !error && (
        <div className="text-center py-12 text-gray-500">
          <LineChart className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p>Click "Generate Forecast" to see price predictions</p>
        </div>
      )}
    </div>
  )
}
