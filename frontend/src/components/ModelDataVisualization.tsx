'use client'

import React, { useState } from 'react'
import { BarChart, Brain, Database, TrendingUp, Info } from 'lucide-react'

interface ModelInfo {
  name: string
  dataUsed: string[]
  howItWorks: string
  strengths: string[]
  weaknesses: string[]
  features: string[]
  icon: string
}

const MODEL_INFORMATION: ModelInfo[] = [
  {
    name: "Random Forest",
    icon: "🌲",
    dataUsed: [
      "Historical price data",
      "40+ Technical indicators (RSI, MACD, Bollinger Bands, etc.)",
      "Volume data",
      "Market trends"
    ],
    features: [
      "Price momentum indicators",
      "Volume-based features",
      "Volatility measures",
      "Trend-following indicators",
      "Oscillators (RSI, Stochastic)",
      "Moving average combinations"
    ],
    howItWorks: "Creates multiple decision trees (a forest!) where each tree votes on the prediction. Uses bagging (bootstrap aggregating) to train each tree on different random subsets of data. Final prediction is the majority vote. Reduces overfitting by averaging multiple trees.",
    strengths: [
      "Handles non-linear patterns well",
      "Resistant to overfitting",
      "Works with missing data",
      "Provides feature importance rankings",
      "Robust to outliers"
    ],
    weaknesses: [
      "Can be slow with many trees",
      "Less interpretable than single trees",
      "Memory intensive",
      "Not great for extrapolation beyond training range"
    ]
  },
  {
    name: "Logistic Regression",
    icon: "📊",
    dataUsed: [
      "Technical indicators",
      "Price momentum",
      "Volume changes",
      "Statistical features"
    ],
    features: [
      "Linear combinations of indicators",
      "Statistical features",
      "Percentage changes",
      "Price momentum",
      "Volume momentum",
      "Trend indicators",
      "Volatility measures"
    ],
    howItWorks: "Uses a sigmoid function to map a linear combination of features to a probability between 0 and 1. Predicts 'UP' if probability > 0.5, otherwise 'DOWN'. Simple but effective baseline model that assumes features have a linear relationship with the outcome.",
    strengths: [
      "Fast training and prediction",
      "Highly interpretable coefficients",
      "Good for linear relationships",
      "Provides probability estimates",
      "Less prone to overfitting"
    ],
    weaknesses: [
      "Assumes linear relationships",
      "Cannot capture complex patterns",
      "Sensitive to feature scaling",
      "Limited by linear decision boundaries",
      "Poor with non-linear patterns",
      "Sensitive to outliers",
      "Cannot model complex behaviors"
    ]
  },
  {
    name: "K-Nearest Neighbors (KNN)",
    icon: "👥",
    dataUsed: [
      "All historical patterns",
      "Distance metrics",
      "Similar market conditions",
      "Neighbor voting",
      "Historical market states",
      "Similar pattern instances",
      "Nearest neighbor distances",
      "Weighted by proximity"
    ],
    features: [
      "All technical indicators",
      "Price patterns",
      "Volume patterns",
      "Market similarity metrics",
      "Historical price patterns",
      "Pattern similarity metrics"
    ],
    howItWorks: "Stores all training data and finds the K most similar historical patterns to the current situation. Predicts based on majority vote of these K neighbors. It's like asking: 'What happened the last 5 times the market looked like this?' Non-parametric and instance-based learning.",
    strengths: [
      "Simple and intuitive",
      "No training phase needed",
      "Adapts to new patterns",
      "Works well locally",
      "Effective for local patterns"
    ],
    weaknesses: [
      "Slow predictions on large data",
      "Sensitive to irrelevant features",
      "Requires feature scaling",
      "Memory intensive",
      "Choice of K is critical"
    ]
  },
  {
    name: "Linear Regression",
    icon: "📈",
    dataUsed: [
      "Historical prices",
      "Technical indicators",
      "Volume data",
      "Time series features"
    ],
    features: [
      "Price momentum",
      "Moving averages",
      "Volume trends",
      "Volatility indicators",
      "Linear combinations of indicators"
    ],
    howItWorks: "Fits a straight line (or hyperplane in multiple dimensions) to predict future prices based on historical patterns. Assumes a linear relationship between input features and output. Predicts UP if predicted price > current price, DOWN otherwise.",
    strengths: [
      "Very fast and simple",
      "Highly interpretable",
      "Good baseline model",
      "Works well for trending markets",
      "Low computational cost"
    ],
    weaknesses: [
      "Assumes linear relationships",
      "Poor with non-linear patterns",
      "Sensitive to outliers",
      "Cannot model complex behaviors"
    ]
  }
]

export default function ModelDataVisualization() {
  const [selectedModel, setSelectedModel] = useState<ModelInfo>(MODEL_INFORMATION[0])
  const [activeSection, setActiveSection] = useState<'data' | 'how' | 'comparison'>('data')

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 flex items-center">
        <Brain className="w-7 h-7 mr-2 text-purple-600" />
        Machine Learning Models - How They Work
      </h2>

      {/* Model Selection */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-600 mb-3">SELECT MODEL TO EXPLORE:</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {MODEL_INFORMATION.map((model) => (
            <button
              key={model.name}
              onClick={() => setSelectedModel(model)}
              className={`p-3 rounded-lg border-2 transition-all text-center ${
                selectedModel.name === model.name
                  ? 'border-purple-600 bg-purple-50 shadow-md'
                  : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'
              }`}
            >
              <div className="text-3xl mb-1">{model.icon}</div>
              <div className="text-xs font-semibold text-gray-800">{model.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex border-b border-gray-300 mb-4">
        <button
          onClick={() => setActiveSection('data')}
          className={`px-4 py-2 font-semibold ${
            activeSection === 'data'
              ? 'border-b-2 border-purple-600 text-purple-600'
              : 'text-gray-600 hover:text-purple-600'
          }`}
        >
          <Database className="w-4 h-4 inline mr-1" />
          Data Used
        </button>
        <button
          onClick={() => setActiveSection('how')}
          className={`px-4 py-2 font-semibold ${
            activeSection === 'how'
              ? 'border-b-2 border-purple-600 text-purple-600'
              : 'text-gray-600 hover:text-purple-600'
          }`}
        >
          <Info className="w-4 h-4 inline mr-1" />
          How It Works
        </button>
        <button
          onClick={() => setActiveSection('comparison')}
          className={`px-4 py-2 font-semibold ${
            activeSection === 'comparison'
              ? 'border-b-2 border-purple-600 text-purple-600'
              : 'text-gray-600 hover:text-purple-600'
          }`}
        >
          <BarChart className="w-4 h-4 inline mr-1" />
          Strengths & Weaknesses
        </button>
      </div>

      {/* Content Area */}
      <div className="mt-4">
        {/* Data Used Section */}
        {activeSection === 'data' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
              <h4 className="font-bold text-blue-900 mb-2">📊 Raw Data Sources</h4>
              <ul className="space-y-2">
                {selectedModel.dataUsed.map((data, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-blue-600 mr-2">▸</span>
                    <span className="text-blue-800">{data}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded">
              <h4 className="font-bold text-green-900 mb-2">🎯 Key Features Extracted</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {selectedModel.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center bg-white p-2 rounded shadow-sm">
                    <TrendingUp className="w-4 h-4 text-green-600 mr-2" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-300 p-4 rounded">
              <p className="text-sm text-yellow-800">
                <strong>💡 Note:</strong> All models are trained on the same base data (historical prices + technical indicators) 
                but process and use this data differently based on their algorithms.
              </p>
            </div>
          </div>
        )}

        {/* How It Works Section */}
        {activeSection === 'how' && (
          <div className="space-y-4">
            <div className="bg-purple-50 border-l-4 border-purple-600 p-6 rounded">
              <h4 className="font-bold text-purple-900 mb-3 text-lg">
                {selectedModel.icon} How {selectedModel.name} Works
              </h4>
              <p className="text-purple-900 leading-relaxed">{selectedModel.howItWorks}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded border border-blue-200">
                <h5 className="font-semibold text-blue-900 mb-2">📥 INPUT</h5>
                <p className="text-sm text-blue-800">
                  Historical prices, volume, and 40+ technical indicators
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded border border-purple-200">
                <h5 className="font-semibold text-purple-900 mb-2">⚙️ PROCESSING</h5>
                <p className="text-sm text-purple-800">
                  {selectedModel.name} algorithm analyzes patterns
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded border border-green-200">
                <h5 className="font-semibold text-green-900 mb-2">📤 OUTPUT</h5>
                <p className="text-sm text-green-800">
                  Prediction: UP or DOWN with confidence score
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Comparison Section */}
        {activeSection === 'comparison' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded">
              <h4 className="font-bold text-green-900 mb-3 flex items-center">
                ✅ Strengths
              </h4>
              <ul className="space-y-2">
                {selectedModel.strengths.map((strength, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-green-600 mr-2 font-bold">+</span>
                    <span className="text-green-800">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded">
              <h4 className="font-bold text-red-900 mb-3 flex items-center">
                ⚠️ Weaknesses
              </h4>
              <ul className="space-y-2">
                {selectedModel.weaknesses.map((weakness, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-red-600 mr-2 font-bold">-</span>
                    <span className="text-red-800">{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Summary Card */}
      <div className="mt-6 bg-gradient-to-r from-purple-100 to-blue-100 p-4 rounded-lg border border-purple-200">
        <h4 className="font-bold text-purple-900 mb-2">📚 Quick Summary</h4>
        <p className="text-sm text-purple-800">
          <strong>{selectedModel.name}</strong> uses <strong>{selectedModel.dataUsed.length} types of data sources</strong> and 
          extracts <strong>{selectedModel.features.length}+ key features</strong> to make predictions. 
          {selectedModel.strengths.length > 0 && ` Best for: ${selectedModel.strengths[0]}`}
        </p>
      </div>
    </div>
  )
}
