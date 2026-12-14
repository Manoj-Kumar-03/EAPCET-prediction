"""
TGEAPCET 2025 Last Rank Predictor & Analytics Platform — FastAPI Backend

Entry point for the application.
Loads the dataset on startup and serves all API routes.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from services.data_loader import data_loader
from routes import predictor, browse, analytics


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: load data on startup."""
    print("=" * 60)
    print("TGEAPCET 2025 Last Rank Predictor — Starting Up")
    print("=" * 60)

    # Load and clean the dataset ONCE
    data_loader.load()

    print("=" * 60)
    print("Data loaded successfully. API is ready.")
    print("=" * 60)

    yield  # App runs here

    print("Shutting down...")


app = FastAPI(
    title="TGEAPCET 2025 Last Rank Predictor API",
    description=(
        "A comprehensive API for predicting college eligibility, "
        "browsing last rank data, and viewing analytics for TGEAPCET 2025. "
        "All data operations are powered by Python + Pandas."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — accepts any *.vercel.app subdomain + localhost + any explicit ALLOWED_ORIGINS
_explicit_origins = [
    o.strip()
    for o in (os.getenv("ALLOWED_ORIGINS") or "").split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_explicit_origins or ["*"],
    allow_origin_regex=r"https://.*\.vercel\.app|http://localhost:\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(predictor.router)
app.include_router(browse.router)
app.include_router(analytics.router)


@app.get("/")
def root():
    """Health check / root endpoint."""
    return {
        "status": "ok",
        "app": "TGEAPCET 2025 Last Rank Predictor",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    stats = data_loader.get_unique_colleges()
    return {
        "status": "healthy",
        "colleges_loaded": len(stats),
    }
