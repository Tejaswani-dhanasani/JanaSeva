
import asyncio
from database import connect_db, close_db, db
import database


schemes = [
    {
        "id": "scheme_01",
        "name": "NTR Bharosa Pension Scheme",
        "category": "Social Welfare",
        "description": "A social security pension scheme for eligible senior citizens, widows, persons with disabilities and other notified categories in Andhra Pradesh.",
        "benefit": "Monthly pension as per the applicable government category and current rules.",
        "deliveredBy": "Government of Andhra Pradesh",
        "eligibility": [
            {
                "criteria": "Applicant category",
                "condition": "Must belong to an eligible notified category."
            },
            {
                "criteria": "Residence",
                "condition": "Must satisfy the Andhra Pradesh residence requirements."
            }
        ],
        "documents": [
            "Aadhaar card",
            "Residence proof",
            "Bank account details",
            "Relevant category certificate, if applicable"
        ],
        "ineligibility": [
            "Applicants who do not meet the applicable scheme rules."
        ],
        "steps": [
            "Contact the local Gram or Ward Secretariat.",
            "Submit the application and required documents.",
            "Complete the verification process.",
            "Check the application status with the Secretariat."
        ],
        "officialLink": "https://sspensions.ap.gov.in/",
        "maxIncome": None,
        "categories": ["Senior Citizen", "Widow", "Person with Disability"]
    },
    {
        "id": "scheme_02",
        "name": "Deepam 2.0 Scheme",
        "category": "Women Welfare",
        "description": "An Andhra Pradesh government initiative providing eligible women beneficiaries with free LPG cylinder benefits under the applicable scheme guidelines.",
        "benefit": "Eligible beneficiaries can receive LPG cylinder benefits as per current government guidelines.",
        "deliveredBy": "Government of Andhra Pradesh",
        "eligibility": [
            {
                "criteria": "Beneficiary",
                "condition": "Must satisfy the current Deepam scheme eligibility requirements."
            }
        ],
        "documents": [
            "Aadhaar card",
            "Ration card",
            "LPG consumer details",
            "Bank account details"
        ],
        "ineligibility": [
            "Applicants who do not satisfy the current scheme guidelines."
        ],
        "steps": [
            "Check eligibility through the official government channel.",
            "Verify LPG consumer and beneficiary details.",
            "Follow the notified application or benefit claim process."
        ],
        "officialLink": "https://ap.gov.in/",
        "maxIncome": None,
        "categories": ["Women"]
    }
]


async def seed_schemes():
    await connect_db()

    try:
        collection = database.db.schemes

        for scheme in schemes:
            await collection.update_one(
                {"id": scheme["id"]},
                {"$set": scheme},
                upsert=True
            )

        print("Government schemes inserted successfully!")

        total = await collection.count_documents({})
        print(f"Total schemes in database: {total}")

    finally:
        await close_db()


if __name__ == "__main__":
    asyncio.run(seed_schemes())
