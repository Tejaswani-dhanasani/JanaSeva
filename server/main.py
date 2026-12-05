
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import connect_db, close_db
from routes.schemes import router as schemes_router
from routes.stats import router as stats_router
from routes.eligibility import router as eligibility_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("starting database connection...")
    await connect_db()
    yield
    await close_db()

app = FastAPI(
    title="JanaSeva AI",
    description="Andhra Pradesh Government Schemes Portal",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

#router registrations
app.include_router(schemes_router)
app.include_router(stats_router)
app.include_router(eligibility_router)

@app.get("/")
async def home():
    return {
        "message": "Welcome to JanaSeva AI Backend",
        "status": "Running"
    }


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "application": "JanaSeva AI"
    }
