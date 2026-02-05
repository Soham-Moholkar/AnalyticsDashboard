'use client';

import { useState, useEffect } from 'react';
import { symbolsAPI, pricesAPI, mlAPI, type Symbol, type PriceHistory, type MLPrediction } from '@/lib/api';
import StockChart from '@/components/StockChart';
import PredictionCard from '@/components/PredictionCard';
import StockSearch from '@/components/StockSearch';
import Watchlist from '@/components/Watchlist';
import MarketHeatmap from '@/components/MarketHeatmap';
import MLVisualization from '@/components/MLVisualization';
import TechnicalIndicators from '@/components/TechnicalIndicators';
import CandlestickChart from '@/components/CandlestickChart';
import AdvancedMLPanel from '@/components/AdvancedMLPanel';
import HeatmapVisualization from '@/components/HeatmapVisualization';
import ModelComparison from '@/components/ModelComparison';
import ComprehensiveAnalytics from '@/components/ComprehensiveAnalytics';
import PriceForecast from '@/components/PriceForecast';
import ModelDataVisualization from '@/components/ModelDataVisualization';
import { TrendingUp, BarChart3, AlertCircle, Activity, Zap, LineChart } from 'lucide-react';

export default function Home() {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');
  const [priceData, setPriceData] = useState<PriceHistory | null>(null);
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'ml' | 'advanced' | 'analytics'>('overview');

  useEffect(() => {
    if (selectedSymbol) {
      loadStockData(selectedSymbol);
    }
  }, [selectedSymbol]);

  const loadStockData = async (symbol: string) => {
    setLoading(true);
    setError(null);

    try {
      // Load price data
      const priceResponse = await pricesAPI.getHistory(symbol, 365);
      setPriceData(priceResponse.data);

      // Load ML prediction
      try {
        const predictionResponse = await mlAPI.predict(symbol);
        setPrediction(predictionResponse.data);
      } catch (err) {
        console.log('No prediction available, will auto-train');
        setPrediction(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  };

  const handleTrainModel = async () => {
    if (!selectedSymbol) return;

    setLoading(true);
    try {
      await mlAPI.train(selectedSymbol, true);
      // Reload prediction
      const predictionResponse = await mlAPI.predict(selectedSymbol);
      setPrediction(predictionResponse.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to train model');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">NSE Stock Analysis</h1>
                <p className="text-sm text-gray-600">AI-Powered Indian Stock Market Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-6 w-6 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Live Market Data</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <StockSearch onSelectSymbol={setSelectedSymbol} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading stock data...</p>
          </div>
        )}

        {/* Main Content */}
        {!loading && priceData && (
          <div className="space-y-6">
            {/* Market Heatmap */}
            <MarketHeatmap />

            {/* Tab Navigation */}
            <div className="bg-white rounded-lg shadow-lg p-1">
              <div className="flex space-x-1">
                <TabButton
                  active={activeTab === 'overview'}
                  onClick={() => setActiveTab('overview')}
                  icon={<BarChart3 className="h-4 w-4" />}
                  label="Overview"
                />
                <TabButton
                  active={activeTab === 'technical'}
                  onClick={() => setActiveTab('technical')}
                  icon={<Activity className="h-4 w-4" />}
                  label="Technical Analysis"
                />
                <TabButton
                  active={activeTab === 'ml'}
                  onClick={() => setActiveTab('ml')}
                  icon={<TrendingUp className="h-4 w-4" />}
                  label="ML Insights"
                />
                <TabButton
                  active={activeTab === 'advanced'}
                  onClick={() => setActiveTab('advanced')}
                  icon={<Zap className="h-4 w-4" />}
                  label="Advanced Analytics"
                />
                <TabButton
                  active={activeTab === 'analytics'}
                  onClick={() => setActiveTab('analytics')}
                  icon={<LineChart className="h-4 w-4" />}
                  label="Comprehensive Analytics"
                />
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart Section */}
                <div className="lg:col-span-2 space-y-6">
                  <StockChart 
                    data={priceData}
                    symbol={selectedSymbol}
                  />
                  
                  <CandlestickChart
                    data={priceData}
                    symbol={selectedSymbol}
                  />
                  
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {priceData.data.length > 0 && (
                      <>
                        <StatCard 
                          label="Latest Close"
                          value={`₹${priceData.data[priceData.data.length - 1].close.toFixed(2)}`}
                          color="blue"
                        />
                        <StatCard 
                          label="Day High"
                          value={`₹${priceData.data[priceData.data.length - 1].high.toFixed(2)}`}
                          color="green"
                        />
                        <StatCard 
                          label="Day Low"
                          value={`₹${priceData.data[priceData.data.length - 1].low.toFixed(2)}`}
                          color="red"
                        />
                        <StatCard 
                          label="Volume"
                          value={formatVolume(priceData.data[priceData.data.length - 1].volume)}
                          color="purple"
                        />
                      </>
                    )}
                  </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Prediction Card */}
                  <PredictionCard 
                    prediction={prediction}
                    symbol={selectedSymbol}
                    onTrain={handleTrainModel}
                    loading={loading}
                  />

                  {/* Watchlist */}
                  <Watchlist 
                    currentSymbol={selectedSymbol}
                    onSelectSymbol={setSelectedSymbol}
                  />
                </div>
              </div>
            )}

            {activeTab === 'technical' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <TechnicalIndicators
                    data={priceData}
                    symbol={selectedSymbol}
                  />
                </div>
                <div className="space-y-6">
                  <PredictionCard 
                    prediction={prediction}
                    symbol={selectedSymbol}
                    onTrain={handleTrainModel}
                    loading={loading}
                  />
                  <Watchlist 
                    currentSymbol={selectedSymbol}
                    onSelectSymbol={setSelectedSymbol}
                  />
                </div>
              </div>
            )}

            {activeTab === 'ml' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <MLVisualization
                    symbol={selectedSymbol}
                    prediction={prediction}
                  />
                  <CandlestickChart
                    data={priceData}
                    symbol={selectedSymbol}
                  />
                </div>
                <div className="space-y-6">
                  <PredictionCard 
                    prediction={prediction}
                    symbol={selectedSymbol}
                    onTrain={handleTrainModel}
                    loading={loading}
                  />
                  <Watchlist 
                    currentSymbol={selectedSymbol}
                    onSelectSymbol={setSelectedSymbol}
                  />
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="space-y-6">
                {/* Model Data & How They Work */}
                <ModelDataVisualization />

                {/* Heatmaps Section */}
                <HeatmapVisualization symbol={selectedSymbol} />

                {/* Advanced ML Models */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <AdvancedMLPanel symbol={selectedSymbol} />
                  <div className="space-y-6">
                    <PredictionCard 
                      prediction={prediction}
                      symbol={selectedSymbol}
                      onTrain={handleTrainModel}
                      loading={loading}
                    />
                    <Watchlist 
                      currentSymbol={selectedSymbol}
                      onSelectSymbol={setSelectedSymbol}
                    />
                  </div>
                </div>

                {/* Model Comparison */}
                <ModelComparison symbol={selectedSymbol} />
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                {/* Comprehensive Analytics */}
                <ComprehensiveAnalytics symbol={selectedSymbol} />

                {/* Price Forecast */}
                <PriceForecast symbol={selectedSymbol} />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

// Helper Components
function TabButton({ active, onClick, icon, label }: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
        active
          ? 'bg-blue-600 text-white shadow-lg'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
  }[color];

  return (
    <div className={`p-4 rounded-lg border ${colorClasses}`}>
      <p className="text-xs font-medium opacity-75">{label}</p>
      <p className="text-lg font-bold mt-1">{value}</p>
    </div>
  );
}

function formatVolume(value: number): string {
  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(2)}Cr`;
  } else if (value >= 100000) {
    return `${(value / 100000).toFixed(2)}L`;
  }
  return value.toString();
}
