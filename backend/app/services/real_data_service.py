"""
Real-time data fetching service integrating multiple APIs
"""
import requests
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import yfinance as yf
from bs4 import BeautifulSoup
import json

class RealDataService:
    """Fetch real data from multiple sources"""
    
    def __init__(self):
        self.nse_base_url = "https://www.nseindia.com"
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
            'Accept-Language': 'en-US,en;q=0.9',
        }
        self.session = requests.Session()
        self.session.headers.update(self.headers)
    
    def fetch_from_yfinance(self, symbol: str, period: str = "1y") -> pd.DataFrame:
        """Fetch data using Yahoo Finance (more reliable)"""
        try:
            # NSE symbols need .NS suffix for Yahoo Finance
            ticker = f"{symbol}.NS"
            stock = yf.Ticker(ticker)
            
            # Get historical data
            df = stock.history(period=period)
            
            if df.empty:
                return None
            
            # Rename columns to match our schema
            df = df.reset_index()
            df = df.rename(columns={
                'Date': 'date',
                'Open': 'open',
                'High': 'high',
                'Low': 'low',
                'Close': 'close',
                'Volume': 'volume'
            })
            
            # Select only required columns
            df = df[['date', 'open', 'high', 'low', 'close', 'volume']]
            
            return df
            
        except Exception as e:
            print(f"YFinance error for {symbol}: {e}")
            return None
    
    def get_stock_info(self, symbol: str) -> Dict:
        """Get detailed stock information"""
        try:
            ticker = f"{symbol}.NS"
            stock = yf.Ticker(ticker)
            info = stock.info
            
            return {
                'symbol': symbol,
                'company_name': info.get('longName', symbol),
                'sector': info.get('sector', 'Unknown'),
                'industry': info.get('industry', 'Unknown'),
                'market_cap': info.get('marketCap', 0),
                'pe_ratio': info.get('trailingPE', 0),
                'dividend_yield': info.get('dividendYield', 0),
                'beta': info.get('beta', 0),
                '52w_high': info.get('fiftyTwoWeekHigh', 0),
                '52w_low': info.get('fiftyTwoWeekLow', 0),
                'avg_volume': info.get('averageVolume', 0),
                'profit_margin': info.get('profitMargins', 0),
                'book_value': info.get('bookValue', 0),
                'price_to_book': info.get('priceToBook', 0)
            }
        except Exception as e:
            print(f"Error fetching info for {symbol}: {e}")
            return None
    
    def get_financial_ratios(self, symbol: str) -> Dict:
        """Calculate and fetch financial ratios"""
        try:
            ticker = f"{symbol}.NS"
            stock = yf.Ticker(ticker)
            info = stock.info
            
            # Calculate additional ratios
            pe_ratio = info.get('trailingPE', 0)
            pb_ratio = info.get('priceToBook', 0)
            debt_to_equity = info.get('debtToEquity', 0)
            current_ratio = info.get('currentRatio', 0)
            roe = info.get('returnOnEquity', 0)
            roa = info.get('returnOnAssets', 0)
            
            return {
                'pe_ratio': pe_ratio,
                'pb_ratio': pb_ratio,
                'debt_to_equity': debt_to_equity,
                'current_ratio': current_ratio,
                'roe': roe,
                'roa': roa,
                'ev_to_ebitda': info.get('enterpriseToEbitda', 0),
                'peg_ratio': info.get('pegRatio', 0),
                'dividend_payout': info.get('payoutRatio', 0)
            }
        except Exception as e:
            print(f"Error fetching ratios for {symbol}: {e}")
            return None
    
    def get_analyst_recommendations(self, symbol: str) -> Dict:
        """Get analyst recommendations"""
        try:
            ticker = f"{symbol}.NS"
            stock = yf.Ticker(ticker)
            
            recommendations = stock.recommendations
            if recommendations is not None and not recommendations.empty:
                latest = recommendations.tail(5)
                
                return {
                    'recommendations': latest.to_dict('records'),
                    'target_price': stock.info.get('targetMeanPrice', 0),
                    'target_high': stock.info.get('targetHighPrice', 0),
                    'target_low': stock.info.get('targetLowPrice', 0),
                    'recommendation': stock.info.get('recommendationKey', 'hold')
                }
            
            return None
        except Exception as e:
            print(f"Error fetching recommendations for {symbol}: {e}")
            return None
    
    def get_news_sentiment(self, symbol: str) -> List[Dict]:
        """Get recent news (placeholder for news API integration)"""
        try:
            ticker = f"{symbol}.NS"
            stock = yf.Ticker(ticker)
            news = stock.news
            
            if news:
                return [{
                    'title': item.get('title', ''),
                    'publisher': item.get('publisher', ''),
                    'link': item.get('link', ''),
                    'published': datetime.fromtimestamp(item.get('providerPublishTime', 0))
                } for item in news[:10]]
            
            return []
        except Exception as e:
            print(f"Error fetching news for {symbol}: {e}")
            return []
    
    def compare_with_index(self, symbol: str, index_symbol: str = "^NSEI") -> Dict:
        """Compare stock performance with index (Nifty 50)"""
        try:
            # Fetch stock data
            stock_ticker = f"{symbol}.NS"
            stock = yf.Ticker(stock_ticker)
            stock_hist = stock.history(period="1y")
            
            # Fetch index data
            index = yf.Ticker(index_symbol)
            index_hist = index.history(period="1y")
            
            if stock_hist.empty or index_hist.empty:
                return None
            
            # Calculate returns
            stock_return = ((stock_hist['Close'][-1] - stock_hist['Close'][0]) / stock_hist['Close'][0]) * 100
            index_return = ((index_hist['Close'][-1] - index_hist['Close'][0]) / index_hist['Close'][0]) * 100
            
            # Calculate beta (stock volatility relative to market)
            stock_returns = stock_hist['Close'].pct_change().dropna()
            index_returns = index_hist['Close'].pct_change().dropna()
            
            covariance = stock_returns.cov(index_returns)
            index_variance = index_returns.var()
            beta = covariance / index_variance if index_variance != 0 else 0
            
            # Alpha (excess return over expected return)
            risk_free_rate = 0.06  # Assume 6% risk-free rate
            expected_return = risk_free_rate + beta * (index_return - risk_free_rate)
            alpha = stock_return - expected_return
            
            return {
                'stock_return_1y': float(stock_return),
                'index_return_1y': float(index_return),
                'beta': float(beta),
                'alpha': float(alpha),
                'outperformance': float(stock_return - index_return),
                'correlation': float(stock_returns.corr(index_returns))
            }
            
        except Exception as e:
            print(f"Error comparing with index: {e}")
            return None

# Singleton instance
real_data_service = RealDataService()
