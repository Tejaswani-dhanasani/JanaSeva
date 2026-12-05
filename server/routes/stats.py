
from fastapi import APIRouter, HTTPException
import database

router = APIRouter(
    prefix="/api",
    tags=["Dashboard Statistics"]
)


@router.get("/stats")
async def get_stats():

    try:
        if database.db is None:
            raise HTTPException(
                status_code=503,
                detail="Database is not connected"
            )

        # Count total government schemes
        total_schemes = await database.db.schemes.count_documents({})

        # Count unique scheme categories
        categories = await database.db.schemes.distinct("category")
        total_categories = len([
            category for category in categories if category
        ])

        # Count chatbot questions answered
        questions_answered = await database.db.chat_history.count_documents({
            "answered": True
        })

        return {
            "success": True,
            "totalSchemes": total_schemes,
            "totalCategories": total_categories,
            "questionsAnswered": questions_answered
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve dashboard statistics: {str(error)}"
        )
