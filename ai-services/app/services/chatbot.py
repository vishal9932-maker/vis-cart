import random
import re


PRODUCT_CATALOG = {
    "iphone": {"name": "iPhone 15 Pro Max", "price": "₹1,39,900", "features": "A17 Pro chip, Titanium design, 48MP camera"},
    "macbook": {"name": "MacBook Pro M3 Max", "price": "₹3,49,900", "features": "M3 Max chip, 16-core CPU, 40-core GPU"},
    "sony": {"name": "Sony WH-CH720N", "price": "₹9,990", "features": "Noise cancellation, 35hr battery, lightweight"},
    "airpods": {"name": "Apple AirPods Pro 2", "price": "₹24,900", "features": "Active Noise Cancellation, Spatial Audio"},
    "samsung watch": {"name": "Samsung Galaxy Watch 6", "price": "₹36,999", "features": "Rotating bezel, LTE, health tracking"},
    "asus": {"name": "ASUS ROG Ally", "price": "₹59,990", "features": "AMD Z1 Extreme, 120Hz, Windows 11"},
    "dji": {"name": "DJI Mini 4 Pro", "price": "₹89,900", "features": "Under 249g, 4K/60fps, 34min flight"},
}


def get_response(message: str, user_id: str = None) -> dict:
    msg = message.lower().strip()

    for keyword, product in PRODUCT_CATALOG.items():
        if keyword in msg:
            return {
                "response": f"**{product['name']}** — {product['price']}\n\n{product['features']}\n\nWould you like to know more or check out similar products?",
                "suggestions": ["Show me more details", "Compare with similar", "Add to cart", "Check EMI options"],
                "product": product,
            }

    if any(w in msg for w in ["hello", "hi", "hey", "good"]):
        return {
            "response": "Hello! 👋 I'm your NovaCart AI Shopping Assistant. I can help you find products, compare prices, check deals, and more. What are you looking for today?",
            "suggestions": ["Find me a laptop under ₹1 lakh", "Best wireless headphones", "Latest smartphones", "Today's deals"],
        }

    if any(w in msg for w in ["deal", "offer", "discount", "sale"]):
        return {
            "response": "Here are today's hot deals! 🔥\n\n1. **iPhone 15 Pro Max** — ₹1,39,900 (was ₹1,59,900) Save ₹20,000!\n2. **Sony WH-CH720N** — ₹9,990 (was ₹14,990) Save ₹5,000!\n3. **ASUS ROG Ally** — ₹59,990 (was ₹79,990) Save ₹20,000!",
            "suggestions": ["Show me more deals", "Best value laptops", "Gaming accessories"],
        }

    if any(w in msg for w in ["order", "track", "delivery", "shipping"]):
        return {
            "response": "To track your order, please go to **My Orders** in your account or provide your order number and I'll look it up for you.",
            "suggestions": ["Go to My Orders", "Track latest order", "Return policy"],
        }

    if any(w in msg for w in ["return", "refund", "cancel"]):
        return {
            "response": "You can return most items within **7 days** of delivery. Refunds are processed within **3-5 business days** after the item is received. Check your order status in **My Orders**.",
            "suggestions": ["Initiate return", "Check refund status", "Talk to support"],
        }

    if any(w in msg for w in ["emi", "installment", "finance"]):
        return {
            "response": "We offer **No Cost EMI** on select banks:\n• HDFC Bank — 3, 6, 9, 12 months\n• ICICI Bank — 3, 6, 9 months\n• SBI — 3, 6 months\n• Axis Bank — 3, 6, 9 months\n\nMinimum order value: ₹3,000",
            "suggestions": ["Check EMI on iPhone", "Calculate monthly payment", "Credit card offers"],
        }

    if any(w in msg for w in ["thank", "thanks"]):
        return {"response": "You're welcome! 😊 Is there anything else I can help you with?", "suggestions": ["Show deals", "Find products", "Track order"]}

    return {
        "response": "I'm here to help you shop smarter! 🛍️ You can ask me about:\n\n• **Products** — \"Show me the latest iPhone\"\n• **Deals** — \"What are today's best offers?\"\n• **Orders** — \"Track my order\"\n• **Returns** — \"How do I return an item?\"\n• **EMI** — \"EMI options available\"",
        "suggestions": ["Latest smartphones under ₹50,000", "Best selling laptops", "Today's deals", "Check order status"],
    }
