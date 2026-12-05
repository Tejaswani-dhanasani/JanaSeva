
from fastapi import APIRouter, HTTPException, Query
import database
import re

router = APIRouter(
    prefix="/api/schemes",
    tags=["Government Schemes"]
)


# GET all schemes
@router.get("/")
async def get_schemes(
    search: str = Query(default=""),
    category: str = Query(default="")
):
    try:
        if database.db is None:
            raise HTTPException(
                status_code=503,
                detail="Database is not connected"
            )

        query = {}

        # Search schemes by name or description
        if search:
            search_pattern = re.escape(search)

            query["$or"] = [
                {"name": {"$regex": search_pattern, "$options": "i"}},
                {"description": {"$regex": search_pattern, "$options": "i"}}
            ]

        # Filter by category
        if category:
            query["category"] = {
                "$regex": f"^{re.escape(category)}$",
                "$options": "i"
            }

        schemes = await database.db.schemes.find(
            query
        ).to_list(length=100)

        # Convert MongoDB ObjectId into a string
        for scheme in schemes:
            scheme["id"] = str(scheme.pop("_id"))

        return {
            "success": True,
            "count": len(schemes),
            "schemes": schemes
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve schemes: {str(error)}"
        )


# GET one scheme by ID

@router.get("/{scheme_id}")
async def get_scheme_by_id(scheme_id: str):
    from bson import ObjectId

    try:
        if database.db is None:
            raise HTTPException(
                status_code=503,
                detail="Database is not connected"
            )

        # Support both MongoDB ObjectId and custom scheme IDs
        if ObjectId.is_valid(scheme_id):
            scheme = await database.db.schemes.find_one({
                "$or": [
                    {"_id": ObjectId(scheme_id)},
                    {"id": scheme_id}
                ]
            })
        else:
            scheme = await database.db.schemes.find_one({
                "id": scheme_id
            })

        if not scheme:
            raise HTTPException(
                status_code=404,
                detail="Scheme not found"
            )

        scheme["id"] = str(scheme.pop("_id"))

        return {
            "success": True,
            "scheme": scheme
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve scheme: {str(error)}"
        )
