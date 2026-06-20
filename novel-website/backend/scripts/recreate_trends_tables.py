import asyncio
import sys
from sqlalchemy import text

sys.path.append(r"c:\Users\xiong\AIcode\yinghuo\hongwen\novel-website\backend")

from app.database import engine, init_db
import app.models


async def recreate():
    print("Dropping trend tables...")
    async with engine.begin() as conn:
        for table in ["trending_books", "trending_tags", "trending_inspirations", "trending_hot_keywords", "trend_refresh_state"]:
            try:
                await conn.execute(text(f"DROP TABLE IF EXISTS {table}"))
                print(f"Dropped {table} successfully.")
            except Exception as e:
                print(f"Error dropping {table}: {e}")
    
    print("Recreating database tables...")
    await init_db()
    print("Database tables recreated successfully!")

if __name__ == "__main__":
    asyncio.run(recreate())
