from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app import supabase

bearer = HTTPBearer()

PLAN_LIMITS = {"free": 30, "standard": 200, "pro": 1000}

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer)
) -> dict:
    token = credentials.credentials
    try:
        # SupabaseのgetUserでトークンを検証（JWT検証をSupabaseに任せる）
        res = supabase.auth.get_user(token)
        user_id = res.user.id
    except Exception as e:
        raise HTTPException(status_code=401, detail="認証に失敗しました")

    # プロフィール取得（なければ自動作成）
    res = supabase.table("profiles").select("*").eq("id", user_id).execute()
    if not res.data:
        # プロフィールがない場合は作成
        email = supabase.auth.get_user(token).user.email
        supabase.table("profiles").upsert({
            "id": user_id,
            "email": email,
        }).execute()
        res = supabase.table("profiles").select("*").eq("id", user_id).execute()

    return res.data[0]

async def check_usage_limit(user: dict = Depends(get_current_user)) -> dict:
    from datetime import datetime
    year_month = datetime.now().strftime("%Y-%m")

    res = supabase.table("usage").select("*") \
        .eq("user_id", user["id"]) \
        .eq("year_month", year_month) \
        .execute()

    current = res.data[0]["total_count"] if res.data else 0
    limit = PLAN_LIMITS.get(user["plan"], 30)

    if current >= limit:
        raise HTTPException(
            status_code=429,
            detail=f"月の使用上限({limit}回)に達しました。"
        )
    return user