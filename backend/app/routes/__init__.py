from app.routes.health import router as health_router
from app.routes.ai import router as ai_router
from app.routes.resume import router as resume_router
from app.routes.ats import router as ats_router
from app.routes.portfolio import router as portfolio_router

__all__ = ["health_router", "ai_router", "resume_router", "ats_router", "portfolio_router"]
