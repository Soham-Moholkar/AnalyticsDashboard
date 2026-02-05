'use client';

import { useState, useEffect } from 'react';
import { Brain, TrendingUp, Loader2 } from 'lucide-react';

interface AdvancedMLPanelProps {
  symbol: string;
}

interface ModelResult {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  cv_mean: number;
  cv_std: number;
}

export default function AdvancedMLPanel({ symbol }: AdvancedMLPanelProps) {
  const [training, setTraining] = useState(false);
  const [results, setResults] = useState<Record<string, ModelResult> | null>(null);
  const [bestModel, setBestModel] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const trainModels = async () => {
    setTraining(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:8000/api/advanced-ml/train-multiple/${symbol}`, {
        method: 'POST'
      });

      if (!response.ok) throw new Error('Training failed');

      const data = await response.json();
      setResults(data.results);
      setBestModel(data.best_model);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTraining(false);
    }
  };

  if (!results) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Brain className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Advanced ML Models</h3>
        </div>

        <p className="text-gray-600 mb-4">
          Train 9 different machine learning models and compare their performance
        </p>

        <button
          onClick={trainModels}
          disabled={training}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
        >
          {training ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Training Models... (This may take 1-2 minutes)</span>
            </>
          ) : (
            <>
              <Brain className="h-5 w-5" />
              <span>Train All Models</span>
            </>
          )}
        </button>

        {error && (
          <p className="mt-4 text-red-600 text-sm">{error}</p>
        )}
      </div>
    );
  }

  const sortedModels = Object.entries(results).sort((a, b) => b[1].accuracy - a[1].accuracy);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Advanced ML Models</h3>
        </div>
        <button
          onClick={trainModels}
          disabled={training}
          className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 disabled:opacity-50"
        >
          Retrain
        </button>
      </div>

      <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5 text-green-600" />
          <span className="font-semibold text-green-900">
            Best Model: {bestModel.replace(/_/g, ' ').toUpperCase()}
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {sortedModels.map(([modelName, metrics], idx) => (
          <div
            key={modelName}
            className={`p-4 rounded-lg border-2 ${
              modelName === bestModel
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 bg-gray-50'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-900">
                {idx + 1}. {modelName.replace(/_/g, ' ').toUpperCase()}
              </span>
              {modelName === bestModel && (
                <span className="px-2 py-1 bg-green-200 text-green-800 text-xs font-bold rounded">
                  BEST
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-600">Accuracy:</span>
                <span className="ml-2 font-bold text-blue-600">
                  {(metrics.accuracy * 100).toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="text-gray-600">Precision:</span>
                <span className="ml-2 font-bold text-purple-600">
                  {(metrics.precision * 100).toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="text-gray-600">Recall:</span>
                <span className="ml-2 font-bold text-orange-600">
                  {(metrics.recall * 100).toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="text-gray-600">F1 Score:</span>
                <span className="ml-2 font-bold text-green-600">
                  {(metrics.f1_score * 100).toFixed(2)}%
                </span>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-gray-300">
              <span className="text-xs text-gray-600">
                Cross-Validation: {(metrics.cv_mean * 100).toFixed(2)}% (±{(metrics.cv_std * 100).toFixed(2)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
