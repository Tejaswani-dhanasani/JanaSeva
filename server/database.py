
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

client = None
db = None


async def connect_db():
    global client, db

    mongo_uri = os.getenv("MONGO_URI")
    database_name = os.getenv("DATABASE_NAME", "janaseva")

    if not mongo_uri:
        raise ValueError("MONGO_URI is missing in .env")

    try:
        client = AsyncIOMotorClient(
            mongo_uri,
            serverSelectionTimeoutMS=5000
        )

        await client.admin.command("ping")
        db = client[database_name]

        print("MongoDB connected successfully!")
        print(f"Database: {database_name}")

    except Exception as error:
        print("MongoDB connection failed:", error)

        if client:
            client.close()

        client = None
        db = None

        raise


async def close_db():
    global client

    if client:
        client.close()
        print("MongoDB connection closed")
