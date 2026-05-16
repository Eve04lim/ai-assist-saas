from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from app import supabase
from app.dependencies import get_current_user
from app.services.usage_service import get_monthly_usage

router = APIRouter()
bearer = HTTPBearer()
PLAN_LIMITS = {"free": 30, "standard": 200, "pro": 1000}

@router.get("/me")
async def me(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    """ログイン中のユーザー情報＋今月の使用量を返す。プロフィール未作成なら自動作成する。"""
    token = credentials.credentials
    try:
        auth_res = supabase.auth.get_user(token)
        user_id = auth_res.user.id
        email = auth_res.user.email
    except Exception:
        raise HTTPException(status_code=401, detail="認証に失敗しました")

    res = supabase.table("profiles").select("*").eq("id", user_id).execute()
    if not res.data:
        supabase.table("profiles").upsert({"id": user_id, "email": email}).execute()
        res = supabase.table("profiles").select("*").eq("id", user_id).execute()

    user = res.data[0]
    usage = await get_monthly_usage(user["id"])
    limit = PLAN_LIMITS.get(user["plan"], 30)
    return {
        "user": user,
        "usage": usage,
        "limit": limit,
        "remaining": max(0, limit - usage.get("total_count", 0)),
    }

class UpdateProfileRequest(BaseModel):
    company_name: str = None
    industry: str = None

@router.patch("/profile")
async def update_profile(req: UpdateProfileRequest,
                         user: dict = Depends(get_current_user)):
    """業種・会社名を更新"""
    updates = {k: v for k, v in req.model_dump().items() if v is not None}
    supabase.table("profiles").update(updates).eq("id", user["id"]).execute()
    return {"status": "updated"}
