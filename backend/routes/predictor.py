"""
Predictor routes: Handle rank prediction requests.
"""

from fastapi import APIRouter, Query, HTTPException

from services import predictor_service

from typing import Optional

router = APIRouter(prefix="/api", tags=["predictor"])


@router.get("/predict")
def predict(
    rank: int = Query(..., ge=1, description="User's TGEAPCET rank"),
    category: str = Query(..., description="Category (OC, BC_A, BC_B, etc.)"),
    gender: str = Query(..., description="Gender (BOYS or GIRLS)"),
    branch_family: Optional[str] = Query(None, description="Branch family (TECH, CORE, PHARMA_LIFE_SCIENCES, OTHER)"),
):
    """
    Predict eligible colleges based on rank, category, gender, and optional branch family.
    All filtering is performed using Pandas.
    """
    # Validate category
    valid_categories = [
        "OC", "BC_A", "BC_B", "BC_C", "BC_D", "BC_E",
        "SC_I", "SC_II", "SC_III", "ST", "EWS"
    ]
    if category.upper() not in valid_categories:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid category: {category}. Valid: {valid_categories}"
        )

    # Validate gender
    valid_genders = ["BOYS", "GIRLS", "ALL"]
    if gender.upper() not in valid_genders:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid gender: {gender}. Valid: {valid_genders}"
        )

    result = predictor_service.predict_colleges_summary(
        rank=rank,
        category=category,
        gender=gender,
        branch_family=branch_family,
    )

    return result
