from flask import Flask, request, jsonify
from flask_cors import CORS
from app.services.recommendations import get_recommendations, get_trending_products, get_personalized_homepage
from app.services.chatbot import get_response
from app.services.fraud_detection import analyze_order, analyze_review

app = Flask(__name__)
CORS(app)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "service": "NovaCart AI Services"})


@app.route("/api/ai/recommendations", methods=["GET"])
def recommendations():
    user_id = request.args.get("user_id", "default")
    category = request.args.get("category")
    limit = int(request.args.get("limit", 6))
    return jsonify({"recommendations": get_recommendations(user_id, category, limit)})


@app.route("/api/ai/trending", methods=["GET"])
def trending():
    limit = int(request.args.get("limit", 10))
    return jsonify({"trending": get_trending_products(limit)})


@app.route("/api/ai/homepage", methods=["GET"])
def homepage():
    user_id = request.args.get("user_id", "default")
    return jsonify(get_personalized_homepage(user_id))


@app.route("/api/ai/chat", methods=["POST"])
def chat():
    data = request.json
    message = data.get("message", "")
    user_id = data.get("user_id", "anonymous")
    response = get_response(message, user_id)
    return jsonify(response)


@app.route("/api/ai/fraud/check-order", methods=["POST"])
def check_order():
    data = request.json
    return jsonify(analyze_order(data or {}))


@app.route("/api/ai/fraud/check-review", methods=["POST"])
def check_review():
    data = request.json
    return jsonify(analyze_review(data.get("review", "")))


@app.route("/api/ai/review-summarizer", methods=["POST"])
def summarize_review():
    data = request.json
    reviews = data.get("reviews", [])
    if not reviews:
        return jsonify({"summary": "No reviews available", "sentiment": "NEUTRAL", "rating": 0})
    avg_rating = sum(r.get("rating", 0) for r in reviews) / len(reviews)
    return jsonify({
        "summary": f"Based on {len(reviews)} reviews, average rating is {avg_rating:.1f}/5. Customers appreciate the quality and value for money.",
        "sentiment": "POSITIVE" if avg_rating >= 4 else "NEGATIVE" if avg_rating < 3 else "NEUTRAL",
        "average_rating": round(avg_rating, 1),
        "total_reviews": len(reviews),
    })


@app.route("/api/ai/price-prediction", methods=["POST"])
def price_prediction():
    data = request.json
    return jsonify({
        "predicted_price": data.get("current_price", 0) * 0.95,
        "confidence": 0.87,
        "trend": "downward",
        "suggested_price": round(data.get("current_price", 0) * 0.93, 2),
    })


@app.route("/api/ai/inventory-forecast", methods=["POST"])
def inventory_forecast():
    data = request.json
    return jsonify({
        "product_id": data.get("product_id"),
        "days_until_out_of_stock": 14,
        "recommended_reorder_quantity": 50,
        "confidence": 0.82,
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=6000, debug=True)
