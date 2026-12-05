
from pydantic import BaseModel
from typing import Optional, List


class EligibilityCriteria(BaseModel):
    criteria: str
    condition: str


class Scheme(BaseModel):
    name: str
    category: str
    description: str
    benefit: str
    deliveredBy: str

    eligibility: List[EligibilityCriteria] = []
    documents: List[str] = []
    ineligibility: List[str] = []
    steps: List[str] = []

    officialLink: str
    maxIncome: Optional[float] = None
    categories: List[str] = []
