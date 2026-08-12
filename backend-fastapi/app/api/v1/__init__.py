from fastapi import APIRouter
from app.api.v1 import auth, products, orders, cart, wishlist, users, search, notifications, payments, admin, seller

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
router.include_router(products.router, prefix="/products", tags=["Products"])
router.include_router(orders.router, prefix="/orders", tags=["Orders"])
router.include_router(cart.router, prefix="/cart", tags=["Cart"])
router.include_router(wishlist.router, prefix="/wishlist", tags=["Wishlist"])
router.include_router(users.router, prefix="/users", tags=["Users"])
router.include_router(search.router, prefix="/search", tags=["Search"])
router.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
router.include_router(payments.router, prefix="/payments", tags=["Payments"])
router.include_router(admin.router, prefix="/admin", tags=["Admin"])
router.include_router(seller.router, prefix="/seller", tags=["Seller"])
