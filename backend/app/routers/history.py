from fastapi import APIRouter, Depends, Query
from app.dependencies import get_current_user
from app import supabase

router = APIRouter()

@router.get("/")
async def get_history(
    tool_type: str = Query(None, description="email/minutes/faq/sns"),
    limit: int = Query(20, le=100),
    user: dict = Depends(get_current_user),
):
    """生成履歴を新しい順に取得"""
    query = supabase.table("generations") \
        .select("id,tool_type,input_text,output_text,created_at") \
        .eq("user_id", user["id"]) \
        .order("created_at", desc=True) \
        .limit(limit)

    if tool_type:
        query = query.eq("tool_type", tool_type)

    res = query.execute()
    return {"history": res.data}
