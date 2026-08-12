import random


def get_recommendations(user_id: str, category: str = None, limit: int = 6):
    products = [
        {"id": "prod-iphone15", "name": "iPhone 15 Pro Max", "price": 139900, "image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400", "rating": 4.8, "reason": "Based on your browsing history"},
        {"id": "prod-macbookpro", "name": "MacBook Pro M3 Max 16", "price": 349900, "image": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400", "rating": 4.9, "reason": "Top picks for professionals"},
        {"id": "prod-sonych720n", "name": "Sony WH-CH720N", "price": 9990, "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400", "rating": 4.3, "reason": "Customers who viewed this also bought"},
        {"id": "prod-airpods-pro2", "name": "Apple AirPods Pro 2", "price": 24900, "image": "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400", "rating": 4.9, "reason": "Frequently bought together"},
        {"id": "prod-samsung-gw6", "name": "Samsung Galaxy Watch 6", "price": 36999, "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400", "rating": 4.5, "reason": "Trending in Wearables"},
        {"id": "prod-dji-mini4pro", "name": "DJI Mini 4 Pro Drone", "price": 89900, "image": "https://images.unsplash.com/photo-1508444845599-5c89863b1c44?w=400", "rating": 4.7, "reason": "Recommended for you"},
    ]
    if category:
        products = [p for p in products if category.lower() in p["name"].lower()]
    return products[:limit]


def get_trending_products(limit: int = 10):
    trending = [
        {"id": "prod-iphone15", "name": "iPhone 15 Pro Max", "trend_score": 98, "growth": "+45%"},
        {"id": "prod-airpods-pro2", "name": "Apple AirPods Pro 2", "trend_score": 92, "growth": "+38%"},
        {"id": "prod-macbookpro", "name": "MacBook Pro M3 Max", "trend_score": 87, "growth": "+32%"},
        {"id": "prod-samsung-gw6", "name": "Samsung Galaxy Watch 6", "trend_score": 85, "growth": "+29%"},
        {"id": "prod-rogally", "name": "ASUS ROG Ally", "trend_score": 82, "growth": "+25%"},
    ]
    return trending[:limit]


def get_personalized_homepage(user_id: str):
    return {
        "banners": [
            {"id": "b1", "title": "iPhone 15 Pro Max", "subtitle": "From ₹1,39,900*", "image": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200", "cta": "Shop Now"},
            {"id": "b2", "title": "MacBook Pro M3 Max", "subtitle": "Supercharged by M3 Max", "image": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200", "cta": "Buy Now"},
            {"id": "b3", "title": "Sony WH-CH720N", "subtitle": "Up to 50% off", "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200", "cta": "Explore"},
        ],
        "featured_categories": [
            {"name": "Smartphones", "slug": "smartphones", "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200"},
            {"name": "Laptops", "slug": "laptops", "image": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200"},
            {"name": "Audio", "slug": "audio", "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200"},
            {"name": "Wearables", "slug": "wearables", "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"},
            {"name": "Gaming", "slug": "gaming", "image": "https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=200"},
            {"name": "Cameras", "slug": "cameras", "image": "https://images.unsplash.com/photo-1508444845599-5c89863b1c44?w=200"},
        ],
        "deals": [
            {"id": "prod-iphone15", "name": "iPhone 15 Pro Max", "price": 139900, "original_price": 159900, "discount": "-13%"},
            {"id": "prod-sonych720n", "name": "Sony WH-CH720N", "price": 9990, "original_price": 14990, "discount": "-33%"},
            {"id": "prod-rogally", "name": "ASUS ROG Ally", "price": 59990, "original_price": 79990, "discount": "-25%"},
            {"id": "prod-airpods-pro2", "name": "AirPods Pro 2", "price": 24900, "original_price": 26900, "discount": "-7%"},
        ],
        "recommended": get_recommendations(user_id),
        "trending": get_trending_products(5),
    }
