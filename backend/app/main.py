from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from app.config import settings
from app.db import init_db
from app.schemas import HealthCheck
from app.api import symbols, prices, watchlist, ml, advanced_ml, analytics

# Initialize database on startup
init_db()

# Create FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    description=settings.API_DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(symbols.router)
app.include_router(prices.router)
app.include_router(watchlist.router)
app.include_router(ml.router)
app.include_router(advanced_ml.router)
app.include_router(analytics.router)

@app.get("/", tags=["root"])
async def root():
    """Root endpoint"""
    return {
        "message": "NSE Stock Analysis API",
        "version": settings.API_VERSION,
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health", response_model=HealthCheck, tags=["health"])
async def health_check():
    """Health check endpoint"""
    return HealthCheck(
        status="ok",
        timestamp=datetime.now(),
        version=settings.API_VERSION
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
