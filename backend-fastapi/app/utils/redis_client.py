import json
from typing import Optional, Any
import redis.asyncio as aioredis
from app.core.config import settings

redis_client: Optional[aioredis.Redis] = None


async def init_redis():
    global redis_client
    redis_client = await aioredis.from_url(
        settings.REDIS_URL,
        encoding="utf-8",
        decode_responses=True,
    )


async def close_redis():
    global redis_client
    if redis_client:
        await redis_client.close()


async def cache_get(key: str) -> Optional[str]:
    if redis_client:
        return await redis_client.get(key)
    return None


async def cache_set(key: str, value: str, expire: int = 300):
    if redis_client:
        await redis_client.set(key, value, ex=expire)


async def cache_delete(key: str):
    if redis_client:
        await redis_client.delete(key)


async def cache_delete_pattern(pattern: str):
    if redis_client:
        keys = await redis_client.keys(pattern)
        if keys:
            await redis_client.delete(*keys)
