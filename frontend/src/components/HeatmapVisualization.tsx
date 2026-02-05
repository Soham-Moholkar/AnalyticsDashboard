'use client';

import { useState, useEffect } from 'react';
import { Activity, Loader2, Download } from 'lucide-react';

interface HeatmapVisualizationProps {
  symbol: string;
}

interface HeatmapData {
  image: string;
  type: string;
  description: string;
}

export default function HeatmapVisualization({ symbol }: HeatmapVisualizationProps) {
  const [activeHeatmap, setActiveHeatmap] = useState<'correlation' | 'price' | 'trading'>('price');
  const [loading, setLoading] = useState(false);
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHeatmap();
  }, [symbol, activeHeatmap]);

  const loadHeatmap = async () => {
    setLoading(true);
    setError(null);

    try {
      const endpoints = {
        correlation: 'correlation-matrix',
        price: 'price-metrics-heatmap',
        trading: 'trading-metrics-heatmap'
      };

      const response = await fetch(
        `http://localhost:8000/api/advanced-ml/${endpoints[activeHeatmap]}/${symbol}`
      );

      if (!response.ok) throw new Error('Failed to load heatmap');

      const data = await response.json();
      setHeatmapData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!heatmapData) return;

    const link = document.createElement('a');
    link.href = `data:image/png;base64,${heatmapData.image}`;
    link.download = `${symbol}_${activeHeatmap}_heatmap.png`;
    link.click();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Activity className="h-6 w-6 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">Advanced Heatmaps</h3>
        </div>
        {heatmapData && (
          <button
            onClick={downloadImage}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 flex items-center space-x-1"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => setActiveHeatmap('price')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeHeatmap === 'price'
              ? 'bg-orange-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Price Metrics
        </button>
        <button
          onClick={() => setActiveHeatmap('trading')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeHeatmap === 'trading'
              ? 'bg-orange-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Trading Indicators
        </button>
        <button
          onClick={() => setActiveHeatmap('correlation')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeHeatmap === 'correlation'
              ? 'bg-orange-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Correlation Matrix
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 text-orange-600 animate-spin mb-4" />
          <p className="text-gray-600">Generating heatmap...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
          <button
            onClick={loadHeatmap}
            className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
          >
            Try again
          </button>
        </div>
      ) : heatmapData ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            {heatmapData.description}
          </p>
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
            <img
              src={`data:image/png;base64,${heatmapData.image}`}
              alt={heatmapData.description}
              className="w-full h-auto"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
