'use client';

import { type MLPrediction } from '@/lib/api';
import { TrendingUp, TrendingDown, Brain, RefreshCw } from 'lucide-react';

interface PredictionCardProps {
  prediction: MLPrediction | null;
  symbol: string;
  onTrain: () => void;
  loading: boolean;
}

export default function PredictionCard({ prediction, symbol, onTrain, loading }: PredictionCardProps) {
  if (!prediction) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Brain className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">ML Prediction</h3>
        </div>
        
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No model trained for {symbol}</p>
          <button
            onClick={onTrain}
            disabled={loading}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 mx-auto"
          >
            <Brain className="h-4 w-4" />
            <span>{loading ? 'Training...' : 'Train Model'}</span>
          </button>
        </div>
      </div>
    );
  }

  const isUp = prediction.prediction === 'UP';
  const Icon = isUp ? TrendingUp : TrendingDown;
  const color = isUp ? 'green' : 'red';

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">ML Prediction</h3>
        </div>
        <button
          onClick={onTrain}
          disabled={loading}
          className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50"
          title="Retrain model"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className={`bg-${color}-50 border-2 border-${color}-200 rounded-lg p-6 mb-4`}>
        <div className="flex items-center justify-center space-x-3 mb-2">
          <Icon className={`h-12 w-12 text-${color}-600`} />
          <div className="text-center">
            <div className={`text-3xl font-bold text-${color}-600`}>
              {prediction.prediction}
            </div>
            <div className="text-sm text-gray-600">Next Day Trend</div>
          </div>
        </div>
        
        <div className="text-center mt-4">
          <div className="text-sm text-gray-600">Confidence</div>
          <div className="text-2xl font-bold text-gray-900">
            {(prediction.confidence * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-sm">
          <span className="text-gray-600">Based on:</span>
          <span className="font-medium text-gray-900"> Technical Indicators</span>
        </div>
        
        {prediction.features && Object.keys(prediction.features).length > 0 && (
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">Top Features:</div>
            <div className="space-y-1">
              {Object.entries(prediction.features).slice(0, 5).map(([feature, value]) => (
                <div key={feature} className="flex justify-between text-xs">
                  <span className="text-gray-600">{feature}</span>
                  <span className="font-medium text-gray-900">{value.toFixed(4)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-gray-200 text-xs text-gray-500">
          Predicted at: {new Date(prediction.predicted_at).toLocaleString()}
        </div>
      </div>
    </div>
  );
}
