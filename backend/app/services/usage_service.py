from datetime import datetime
from app import supabase

async def increment_usage(user_id: str, tool_type: str):
    """使用量を1増やす（upsert）"""
    year_month = datetime.now().strftime("%Y-%m")
    col = f"{tool_type}_count"

    existing = supabase.table("usage").select("*") \
        .eq("user_id", user_id).eq("year_month", year_month).execute()

    if existing.data:
        row = existing.data[0]
        supabase.table("usage").update({
            col: row.get(col, 0) + 1,
            "total_count": row.get("total_count", 0) + 1,
        }).eq("id", row["id"]).execute()
    else:
        supabase.table("usage").insert({
            "user_id": user_id,
            "year_month": year_month,
            col: 1,
            "total_count": 1,
        }).execute()

async def save_generation(user_id: str, tool_type: str, input_text: str,
                          output_text: str, tone: str = None, industry: str = None):
    """生成履歴を保存"""
    supabase.table("generations").insert({
        "user_id": user_id,
        "tool_type": tool_type,
        "input_text": input_text,
        "output_text": output_text,
        "tone": tone,
        "industry": industry,
    }).execute()

async def get_monthly_usage(user_id: str) -> dict:
    """今月の使用量を取得"""
    year_month = datetime.now().strftime("%Y-%m")
    res = supabase.table("usage").select("*") \
        .eq("user_id", user_id).eq("year_month", year_month).execute()
    if res.data:
        return res.data[0]
    return {"total_count": 0, "email_count": 0, "minutes_count": 0,
            "faq_count": 0, "sns_count": 0}
