from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

from app.dependencies import get_correlation_id, make_meta
from app.routers import build_api_router

app = FastAPI(
    title="Subhanu Skill Academy (SSA) LMS API",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    correlation_id = request.headers.get("X-Correlation-ID") or get_correlation_id(None)
    detail = exc.detail if isinstance(exc.detail, dict) else {"code": "HTTP_ERROR", "message": str(exc.detail)}
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "error": detail, "meta": make_meta(correlation_id)},
    )


app.include_router(build_api_router())
