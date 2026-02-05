import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Symbol {
  symbol: string;
  company_name: string;
  sector?: string;
}

export interface PriceData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PriceHistory {
  symbol: string;
  data: PriceData[];
  period: string;
}

export interface WatchlistItem {
  id: number;
  symbol: string;
  company_name: string;
  sector?: string;
  notes?: string;
  added_at: string;
  current_price?: number;
  change_percent?: number;
}

export interface MLPrediction {
  symbol: string;
  prediction: string;
  confidence: number;
  predicted_at: string;
  features: Record<string, number>;
}

export interface MLFeatureImportance {
  feature: string;
  importance: number;
}

// Additional types
export interface PopularSymbolsResponse {
  symbols: Symbol[];
  count: number;
}

export interface MLFeatureAnalysis {
  symbol: string;
  features: MLFeatureImportance[];
  latest_features: Record<string, number>;
}

// API functions
export const symbolsAPI = {
  getPopular: () => api.get<PopularSymbolsResponse>('/api/symbols/popular'),
  search: (query: string) => api.get<Symbol[]>(`/api/symbols/search?q=${query}`),
  getDetails: (symbol: string) => api.get(`/api/symbols/${symbol}`),
};

export const pricesAPI = {
  getHistory: (symbol: string, days: number = 365) => 
    api.get<PriceHistory>(`/api/prices/${symbol}?days=${days}`),
  getLatest: (symbol: string) => api.get(`/api/prices/${symbol}/latest`),
};

export const watchlistAPI = {
  getAll: () => api.get<WatchlistItem[]>('/api/watchlist'),
  add: (symbol: string, notes?: string) => 
    api.post('/api/watchlist', { symbol, notes }),
  remove: (symbol: string) => api.delete(`/api/watchlist/${symbol}`),
};

export const mlAPI = {
  predict: (symbol: string) => api.get<MLPrediction>(`/api/ml/predict/${symbol}`),
  train: (symbol: string, forceRetrain: boolean = false) => 
    api.post(`/api/ml/train/${symbol}`, { force_retrain: forceRetrain }),
  getFeatures: (symbol: string) => api.get<MLFeatureAnalysis>(`/api/ml/features/${symbol}`),
};
