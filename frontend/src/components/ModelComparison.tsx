'use client';

import { useState, useEffect } from 'react';
import { Target, Loader2, Download } from 'lucide-react';

interface ModelComparisonProps {
  symbol: string;
}

interface VisualizationData {
  image: string;
  type: string;
  description: string;
}

export default function ModelComparison({ symbol }: ModelComparisonProps) {
  const [activeView, setActiveView] = useState<'comparison' | 'confusion'>('comparison');
  const [loading, setLoading] = useState(false);
  const [visualizationData, setVisualizationData] = useState<VisualizationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVisualization();
  }, [symbol, activeView]);

  const loadVisualization = async () => {
    setLoading(true);
    setError(null);

    try {
      const endpoints = {
        comparison: 'model-comparison',
        confusion: 'confusion-matrices'
      };

      const response = await fetch(
        `http://localhost:8000/api/advanced-ml/${endpoints[activeView]}/${symbol}`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Please train models first');
        }
        throw new Error('Failed to load visualization');
      }

      const data = await response.json();
      setVisualizationData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!visualizationData) return;

    const link = document.createElement('a');
    link.href = `data:image/png;base64,${visualizationData.image}`;
    link.download = `${symbol}_${activeView}.png`;
    link.click();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Target className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-gray-900">Model Performance Analysis</h3>
        </div>
        {visualizationData && (
          <button
            onClick={downloadImage}
            className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 flex items-center space-x-1"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => setActiveView('comparison')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeView === 'comparison'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Performance Comparison
        </button>
        <button
          onClick={() => setActiveView('confusion')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeView === 'confusion'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Confusion Matrices
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading visualization...</p>
        </div>
      ) : error ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 font-medium">{error}</p>
          <p className="text-sm text-yellow-700 mt-2">
            Train the advanced ML models first from the "Advanced ML Models" panel
          </p>
        </div>
      ) : visualizationData ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            {visualizationData.description}
          </p>
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
            <img
              src={`data:image/png;base64,${visualizationData.image}`}
              alt={visualizationData.description}
              className="w-full h-auto"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
