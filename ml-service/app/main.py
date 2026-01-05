"""
FastAPI main application entry point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import analyze


# Create FastAPI app
app = FastAPI(
    title="CyberSafe Bridge ML Service",
    description="Assistive AI service for cybercrime category classification and entity extraction",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS for Node.js backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router, prefix="/analyze")


@app.get("/")
async def root():
    """Root endpoint - health check"""
    return {
        "service": "CyberSafe Bridge ML Service",
        "status": "operational",
        "version": "1.0.0",
        "description": "Stateless rule-based classification and entity extraction service"
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}

