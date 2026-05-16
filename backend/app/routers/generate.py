from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.dependencies import check_usage_limit
from app.services.ai_service import (
    generate_email, generate_minutes, generate_faq, generate_sns
)
from app.services.usage_service import increment_usage, save_generation

router = APIRouter()

_QUOTA_DETAIL = "AIの利用上限に達しました。しばらく待ってから再試行してください。"
_FAIL_DETAIL  = "生成に失敗しました。しばらく時間をおいて再試行してください。"

def _handle_ai_error(e: Exception) -> HTTPException:
    msg = str(e)
    if "429" in msg or "ResourceExhausted" in type(e).__name__ or "quota" in msg.lower():
        return HTTPException(status_code=429, detail=_QUOTA_DETAIL)
    return HTTPException(status_code=500, detail=_FAIL_DETAIL)

# ---- リクエストスキーマ ----

class EmailRequest(BaseModel):
    situation: str
    tone: str = "polite"   # polite / casual / formal
    industry: str = "general"

class MinutesRequest(BaseModel):
    text: str
    industry: str = "general"

class FaqRequest(BaseModel):
    service_description: str
    industry: str = "general"

class SnsRequest(BaseModel):
    content: str
    platforms: list[str] = ["twitter", "instagram", "line"]
    industry: str = "general"

# ---- エンドポイント ----

@router.post("/email")
async def email(req: EmailRequest, user: dict = Depends(check_usage_limit)):
    try:
        result = await generate_email(req.situation, req.tone, req.industry)
    except Exception as e:
        raise _handle_ai_error(e)
    await increment_usage(user["id"], "email")
    await save_generation(user["id"], "email", req.situation, result,
                          tone=req.tone, industry=req.industry)
    return {"result": result}

@router.post("/minutes")
async def minutes(req: MinutesRequest, user: dict = Depends(check_usage_limit)):
    try:
        result = await generate_minutes(req.text, req.industry)
    except Exception as e:
        raise _handle_ai_error(e)
    await increment_usage(user["id"], "minutes")
    await save_generation(user["id"], "minutes", req.text, result,
                          industry=req.industry)
    return {"result": result}

@router.post("/faq")
async def faq(req: FaqRequest, user: dict = Depends(check_usage_limit)):
    try:
        result = await generate_faq(req.service_description, req.industry)
    except Exception as e:
        raise _handle_ai_error(e)
    await increment_usage(user["id"], "faq")
    await save_generation(user["id"], "faq", req.service_description, result,
                          industry=req.industry)
    return {"result": result}

@router.post("/sns")
async def sns(req: SnsRequest, user: dict = Depends(check_usage_limit)):
    try:
        result = await generate_sns(req.content, req.platforms, req.industry)
    except Exception as e:
        raise _handle_ai_error(e)
    await increment_usage(user["id"], "sns")
    await save_generation(user["id"], "sns", req.content,
                          str(result), industry=req.industry)
    return {"result": result}
