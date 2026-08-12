import random


def analyze_order(order_data: dict) -> dict:
    risk_score = random.uniform(0, 100)
    flags = []
    if order_data.get("amount", 0) > 100000:
        flags.append("HIGH_VALUE_TRANSACTION")
        risk_score += 15
    if order_data.get("new_user", False):
        flags.append("NEW_ACCOUNT")
        risk_score += 10
    if order_data.get("shipping_address") == order_data.get("billing_address"):
        risk_score -= 5
    if order_data.get("payment_method") == "COD":
        flags.append("COD_PAYMENT")
        risk_score += 5
    risk_score = min(100, max(0, risk_score))
    return {
        "risk_score": round(risk_score, 2),
        "risk_level": "LOW" if risk_score < 30 else "MEDIUM" if risk_score < 60 else "HIGH",
        "flags": flags,
        "recommendation": "APPROVE" if risk_score < 50 else "REVIEW" if risk_score < 80 else "BLOCK",
    }


def analyze_review(review_text: str) -> dict:
    return {
        "is_authentic": random.random() > 0.3,
        "sentiment": random.choice(["POSITIVE", "NEGATIVE", "NEUTRAL"]),
        "spam_probability": round(random.random(), 2),
    }
