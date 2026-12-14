"""
PredictorService: Predicts eligible colleges based on user's rank, category, and gender.

All prediction logic uses Pandas filtering — no logic in React.
"""

import pandas as pd
from services.data_loader import data_loader
from services.filter_service import sort_dataframe


from typing import Optional

def predict_colleges(
    rank: int,
    category: str,
    gender: str,
    branch_family: Optional[str] = None,
) -> list[dict]:
    """
    Predict eligible colleges for the given rank, category, gender, and optional branch family.
    """
    df = data_loader.long_df

    # Filter by category
    category_upper = category.upper()
    df = df[df["CATEGORY"] == category_upper]

    # Filter by gender
    gender_upper = gender.upper()
    if gender_upper != 'ALL':
        df = df[df["GENDER"] == gender_upper]

    # Filter by branch family
    if branch_family:
        from services.filter_service import filter_by_branch_family
        df = filter_by_branch_family(df, branch_family)

    # Filter: user's rank should be <= closing rank (eligible)
    df = df[df["CLOSING_RANK"] >= rank]

    # Sort by closing rank ascending (most competitive options first)
    df = df.sort_values(by="CLOSING_RANK", ascending=True)

    # Prepare results
    results = []
    for _, row in df.iterrows():
        result = {
            "inst_code": row["INST CODE"],
            "institute_name": row["INSTITUTE NAME"],
            "place": row["PLACE"],
            "dist_code": row["DIST CODE"],
            "coed": row["COED"],
            "college_type": row["COLLEGE TYPE"],
            "branch_code": row["BRANCH CODE"],
            "branch_name": row["BRANCH NAME"],
            "category": row["CATEGORY"],
            "gender": row["GENDER"],
            "closing_rank": int(row["CLOSING_RANK"]),
        }
        if "AFFILIATED TO" in row.index and pd.notna(row.get("AFFILIATED TO")):
            result["affiliated_to"] = row["AFFILIATED TO"]
        results.append(result)

    return results


def predict_colleges_summary(
    rank: int,
    category: str,
    gender: str,
    branch_family: Optional[str] = None,
) -> dict:
    """
    Get a summary of prediction results.
    Returns prediction results along with summary statistics.
    """
    results = predict_colleges(rank, category, gender, branch_family=branch_family)

    # Summary stats using Pandas
    if results:
        df_results = pd.DataFrame(results)
        summary = {
            "total_options": len(results),
            "unique_colleges": df_results["inst_code"].nunique(),
            "unique_branches": df_results["branch_code"].nunique(),
            "rank_range": {
                "min": int(df_results["closing_rank"].min()),
                "max": int(df_results["closing_rank"].max()),
            },
            "college_type_distribution": (
                df_results["college_type"]
                .value_counts()
                .to_dict()
            ),
            "top_branches": (
                df_results["branch_name"]
                .value_counts()
                .head(10)
                .to_dict()
            ),
        }
    else:
        summary = {
            "total_options": 0,
            "unique_colleges": 0,
            "unique_branches": 0,
            "rank_range": {"min": 0, "max": 0},
            "college_type_distribution": {},
            "top_branches": {},
        }

    return {
        "results": results,
        "summary": summary,
        "rank": rank,
        "category": category.upper(),
        "gender": gender.upper(),
    }
