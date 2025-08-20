from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import Base, engine, SessionLocal

# Import routers
from app.hrms.api import router as hrms_router
from app.finance.api import router as finance_router
from app.projects.api import router as projects_router
from app.travel.api import router as travel_router
from app.sales.api import router as sales_router
from app.common.api import router as common_router
from app.core.auth import router as auth_router
from app.common import models as common_models

# Create database tables
Base.metadata.create_all(bind=engine)

# Seed default roles if none exist
def _seed_default_roles():
    db = SessionLocal()
    try:
        # Only seed if no roles yet
        count = db.query(common_models.Role).count()
        if count == 0:
            defaults = [
                ("admin", ["*"]),
                ("manager", ["sales:read", "sales:write", "sales:import", "sales:export"]),
                ("user", ["sales:read"]),
            ]
            for name, perms in defaults:
                role = common_models.Role(name=name, permissions=",".join(perms))
                db.add(role)
            db.commit()
    finally:
        db.close()

_seed_default_roles()

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="A comprehensive management system for HRMS, Finance, Projects, and Travel & Expenses",
    version="1.0.0",
    debug=settings.DEBUG
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(hrms_router, prefix=f"{settings.API_V1_STR}/hrms", tags=["HRMS"])
app.include_router(finance_router, prefix=f"{settings.API_V1_STR}/finance", tags=["Finance"])
app.include_router(projects_router, prefix=f"{settings.API_V1_STR}/projects", tags=["Projects"])
app.include_router(travel_router, prefix=f"{settings.API_V1_STR}/travel", tags=["Travel & Expense"])
app.include_router(sales_router, prefix=f"{settings.API_V1_STR}/sales", tags=["Sales & Marketing"])
app.include_router(common_router, prefix=f"{settings.API_V1_STR}/sales", tags=["Admin & Common"])
app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["Auth"])

@app.get("/")
async def root():
    return {"message": "Welcome to AdvinoManager API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}