from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.routes_documents import router as documents_router
from app.core.config import BASE_DIR, SAMPLE_DIR, settings
from app.db.database import Base, SessionLocal, engine
from app.db.models import Document
from app.schemas.documents import HealthOut
from app.services.document_pipeline import seed_sample_documents


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    if settings.AUTO_SEED_SAMPLES:
        db = SessionLocal()
        try:
            if db.query(Document).count() == 0:
                seed_sample_documents(db, SAMPLE_DIR)
        finally:
            db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="FinSage AI — Autonomous Multi-Agent Financial Intelligence and Risk Analysis Platform (Phase 1: Document Intelligence)",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents_router, prefix=settings.API_PREFIX)


@app.get("/health", response_model=HealthOut, tags=["System"])
def health_check():
    return HealthOut(
        status="ok",
        app_name=settings.APP_NAME,
        version=settings.APP_VERSION,
        phase=settings.APP_PHASE,
        database="sqlite",
    )


FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="frontend-assets")

    @app.get("/", include_in_schema=False)
    def serve_spa_root():
        return FileResponse(str(FRONTEND_DIST / "index.html"))

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa_fallback(full_path: str):
        candidate = FRONTEND_DIST / full_path
        if candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
