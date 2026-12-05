
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
import database

router = APIRouter(
    prefix="/api",
    tags=["Eligibility Checker"]
)


# Citizen details received from the frontend
class EligibilityRequest(BaseModel):
    income: Optional[float] = Field(default=None, ge=0)
    category: Optional[str] = None


@router.post("/eligibility")
async def check_eligibility(request: EligibilityRequest):

    try:
        if database.db is None:
            raise HTTPException(
                status_code=503,
                detail="Database is not connected"
            )

        schemes = await database.db.schemes.find({}).to_list(length=500)

        results = []

        for scheme in schemes:

            reasons = []
            failed = False
            needs_verification = False

            # Check annual income if a maximum income is specified
            max_income = scheme.get("maxIncome")

            if max_income is not None:
                if request.income is None:
                    needs_verification = True
                    reasons.append(
                        "Annual income is required to check this scheme."
                    )
                elif request.income > max_income:
                    failed = True
                    reasons.append(
                        f"Income exceeds the scheme limit of {max_income}."
                    )
                else:
                    reasons.append("Income is within the specified limit.")
            else:
                needs_verification = True
                reasons.append(
                    "The scheme's maximum income limit is not available."
                )

            # Check applicant category if categories are specified
            allowed_categories = scheme.get("categories", [])

            if allowed_categories:
                if not request.category:
                    needs_verification = True
                    reasons.append(
                        "Applicant category is required for verification."
                    )
                elif request.category.casefold() not in [
                    item.casefold() for item in allowed_categories
                ]:
                    failed = True
                    reasons.append(
                        "Applicant category does not match the listed categories."
                    )
                else:
                    reasons.append("Applicant category matches the listed categories.")
            else:
                needs_verification = True
                reasons.append(
                    "Structured category requirements are not available."
                )

            # Free-text eligibility rules need further verification.
            if scheme.get("eligibility"):
                needs_verification = True
                reasons.append(
                    "Additional eligibility conditions require manual verification."
                )

            # Determine the preliminary result
            if failed:
                status = "not_eligible"
                eligible = False
            elif needs_verification:
                status = "needs_verification"
                eligible = None
            else:
                status = "potentially_eligible"
                eligible = True

            results.append({
                "schemeId": str(scheme.get("id", scheme.get("_id", ""))),
                "schemeName": scheme.get("name", "Unnamed scheme"),
                "status": status,
                "eligible": eligible,
                "reasons": reasons,
                "officialLink": scheme.get("officialLink", "")
            })

        return {
            "success": True,
            "message": "Preliminary eligibility check completed.",
            "totalSchemesChecked": len(results),
            "results": results
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Eligibility check failed: {str(error)}"
        )
