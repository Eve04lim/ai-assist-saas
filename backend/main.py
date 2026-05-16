from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from app.routers import generate, auth, stripe_webhook, history

load_dotenv()

app = FastAPI(title="AI業務アシスタント API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,            prefix="/api/auth",    tags=["auth"])
app.include_router(generate.router,        prefix="/api/generate", tags=["generate"])
app.include_router(history.router,         prefix="/api/history",  tags=["history"])
app.include_router(stripe_webhook.router,  prefix="/api/stripe",   tags=["stripe"])

@app.get("/")
def health():
    return {"status": "ok", "service": "AI業務アシスタント"}

@app.get("/warmup")
def warmup():
    """Renderのスリープ対策用ウォームアップエンドポイント"""
    return {"status": "awake"}
