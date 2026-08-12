import uuid
import random
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role, get_optional_user
from app.models.product import Product, Category, Brand, ProductVariant, ProductImage, Store
from app.models.user import User, Role
from app.utils.redis_client import cache_get, cache_set

router = APIRouter()


@router.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):
    cached = await cache_get("categories")
    if cached:
        import json
        return {"categories": json.loads(cached)}
    result = await db.execute(select(Category).order_by(Category.name))
    categories = result.scalars().all()
    import json
    cat_data = [{"id": c.id, "name": c.name, "slug": c.slug, "description": c.description, "image": c.image} for c in categories]
    await cache_set("categories", json.dumps(cat_data), 3600)
    return {"categories": cat_data}


@router.get("")
async def get_products(
    category: str = None,
    brand: str = None,
    search: str = None,
    sort: str = None,
    min_price: float = None,
    max_price: float = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    query = select(Product).options(
        selectinload(Product.images),
        selectinload(Product.variants),
        selectinload(Product.category),
        selectinload(Product.brand),
        selectinload(Product.store),
    ).where(Product.is_active == True, Product.is_approved == True, Product.stock > 0)

    if category:
        query = query.join(Product.category).where(
            or_(Category.slug == category, Category.name.ilike(category))
        )
    if brand:
        query = query.join(Product.brand).where(Brand.slug == brand)
    if search:
        query = query.where(
            or_(Product.name.ilike(f"%{search}%"), Product.description.ilike(f"%{search}%"))
        )
    if min_price is not None:
        query = query.where(Product.price >= min_price)
    if max_price is not None:
        query = query.where(Product.price <= max_price)

    if sort == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort == "newest":
        query = query.order_by(Product.created_at.desc())
    else:
        query = query.order_by(Product.created_at.desc())

    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    products = result.scalars().all()

    product_list = []
    for p in products:
        product_list.append({
            "id": p.id,
            "name": p.name,
            "slug": p.slug,
            "description": p.description[:200] + "..." if len(p.description) > 200 else p.description,
            "price": p.price,
            "compare_at_price": p.compare_at_price,
            "stock": p.stock,
            "images": [{"url": img.url, "order": img.order} for img in p.images] if p.images else [],
            "variants": [{"id": v.id, "name": v.name, "price": v.price, "stock": v.stock, "options": v.options} for v in p.variants] if p.variants else [],
            "category": {"name": p.category.name, "slug": p.category.slug} if p.category else None,
            "brand": {"name": p.brand.name, "slug": p.brand.slug} if p.brand else None,
            "store": {"name": p.store.name, "slug": p.store.slug} if p.store else None,
            "rating": random.uniform(3.5, 5.0),
            "reviews_count": random.randint(10, 500),
            "created_at": str(p.created_at),
        })

    return {"products": product_list, "total": len(product_list), "page": page, "limit": limit}


@router.get("/{slug}")
async def get_product_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Product).options(
            selectinload(Product.images),
            selectinload(Product.variants),
            selectinload(Product.category),
            selectinload(Product.brand),
            selectinload(Product.store),
        ).where(Product.slug == slug)
    )
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return {
        "product": {
            "id": product.id,
            "name": product.name,
            "slug": product.slug,
            "description": product.description,
            "price": product.price,
            "compare_at_price": product.compare_at_price,
            "sku": product.sku,
            "stock": product.stock,
            "images": [{"id": img.id, "url": img.url, "order": img.order} for img in product.images],
            "variants": [{"id": v.id, "name": v.name, "price": v.price, "stock": v.stock, "options": v.options} for v in product.variants],
            "category": {"id": product.category.id, "name": product.category.name, "slug": product.category.slug} if product.category else None,
            "brand": {"id": product.brand.id, "name": product.brand.name, "slug": product.brand.slug} if product.brand else None,
            "store": {"id": product.store.id, "name": product.store.name, "slug": product.store.slug} if product.store else None,
        }
    }


@router.post("")
async def create_product(
    product_data: dict,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role(Role.SELLER, Role.ADMIN, Role.SUPERADMIN)),
):
    store_result = await db.execute(select(Store).where(Store.owner_id == current_user.id))
    store = store_result.scalar_one_or_none()
    if not store and current_user.role not in [Role.ADMIN, Role.SUPERADMIN]:
        raise HTTPException(status_code=400, detail="You must have a store to create products")
    store_id = store.id if store else product_data.get("store_id")
    product = Product(
        id=str(uuid.uuid4()),
        name=product_data["name"],
        slug=product_data["name"].lower().replace(" ", "-") + "-" + str(uuid.uuid4())[:8],
        description=product_data.get("description", ""),
        price=product_data["price"],
        compare_at_price=product_data.get("compare_at_price"),
        sku=product_data.get("sku", f"SKU-{uuid.uuid4().hex[:8].upper()}"),
        stock=product_data.get("stock", 0),
        store_id=store_id,
        category_id=product_data["category_id"],
        brand_id=product_data.get("brand_id"),
    )
    db.add(product)
    if product_data.get("images"):
        for i, url in enumerate(product_data["images"]):
            db.add(ProductImage(id=str(uuid.uuid4()), product_id=product.id, url=url, order=i))
    await db.commit()
    return {"status": "success", "product_id": product.id}
