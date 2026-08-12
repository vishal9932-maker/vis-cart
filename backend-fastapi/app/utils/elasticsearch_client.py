from typing import Optional
from elasticsearch import AsyncElasticsearch
from app.core.config import settings

es_client: Optional[AsyncElasticsearch] = None


async def init_elasticsearch():
    global es_client
    es_client = AsyncElasticsearch([settings.ELASTICSEARCH_URL])


async def close_elasticsearch():
    global es_client
    if es_client:
        await es_client.close()


async def search_products(query: str, category: str = None, page: int = 1, size: int = 20):
    if not es_client:
        return None
    must_conditions = [{"match": {"name": {"query": query, "fuzziness": "AUTO"}}}]
    if category:
        must_conditions.append({"term": {"category.slug": category}})
    body = {
        "query": {"bool": {"must": must_conditions}},
        "from": (page - 1) * size,
        "size": size,
        "sort": [{"_score": {"order": "desc"}}],
    }
    result = await es_client.search(index="products", body=body)
    return result


async def index_product(product_data: dict):
    if es_client:
        await es_client.index(index="products", id=product_data["id"], body=product_data, refresh="wait_for")


async def delete_product_index(product_id: str):
    if es_client:
        await es_client.delete(index="products", id=product_id, ignore=[404])
