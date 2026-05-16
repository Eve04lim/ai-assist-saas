import os
import stripe
from fastapi import APIRouter, Request, HTTPException
from app import supabase

router = APIRouter()
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

PRICE_TO_PLAN = {
    # Stripeダッシュボードで作成した価格IDをここに設定
    "price_standard": "standard",
    "price_pro":      "pro",
}

@router.post("/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig, os.getenv("STRIPE_WEBHOOK_SECRET")
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Webhook検証失敗")

    if event["type"] == "customer.subscription.created":
        _handle_subscription(event["data"]["object"], active=True)
    elif event["type"] == "customer.subscription.deleted":
        _handle_subscription(event["data"]["object"], active=False)
    elif event["type"] == "customer.subscription.updated":
        _handle_subscription(event["data"]["object"], active=True)

    return {"status": "ok"}

@router.post("/create-checkout")
async def create_checkout(request: Request):
    """フロントエンドからプラン選択時にStripe Checkoutセッションを作成"""
    body = await request.json()
    price_id = body.get("price_id")
    customer_email = body.get("email")
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        mode="subscription",
        customer_email=customer_email,
        line_items=[{"price": price_id, "quantity": 1}],
        success_url=f"{frontend_url}/dashboard?upgraded=true",
        cancel_url=f"{frontend_url}/pricing",
    )
    return {"checkout_url": session.url}

def _handle_subscription(sub: dict, active: bool):
    customer_id = sub["customer"]
    price_id = sub["items"]["data"][0]["price"]["id"] if active else None
    plan = PRICE_TO_PLAN.get(price_id, "free") if active else "free"

    supabase.table("profiles").update({
        "plan": plan,
        "stripe_subscription_id": sub["id"] if active else None,
    }).eq("stripe_customer_id", customer_id).execute()
