"""
FilterService: Reusable Pandas filtering, searching, sorting, and pagination.

All data operations use Pandas — no filtering in JavaScript/React.
"""
import pandas as pd
import numpy as np
from typing import Optional, Literal
def filter_by_college(df: pd.DataFrame, name: str) -> pd.DataFrame:
    """Filter rows where institute name contains the query (case-insensitive)."""
    if not name or not isinstance(name, str):
        return df
    return df[df["INSTITUTE NAME"].str.contains(name.upper(), case=False, na=False)]
def filter_by_college_code(df: pd.DataFrame, code: str) -> pd.DataFrame:
    """Filter rows by exact institute code."""
    if not code or not isinstance(code, str):
        return df
    return df[df["INST CODE"] == code.upper()]
def filter_by_branch(df: pd.DataFrame, name: str) -> pd.DataFrame:
    """Filter rows where branch name contains the query (case-insensitive)."""
    if not name or not isinstance(name, str):
        return df
    return df[df["BRANCH NAME"].str.contains(name.upper(), case=False, na=False)]
def filter_by_branch_code(df: pd.DataFrame, code: str) -> pd.DataFrame:
    """Filter rows by exact branch code."""
    if not code or not isinstance(code, str):
        return df
    return df[df["BRANCH CODE"] == code.upper()]
def filter_by_category(df: pd.DataFrame, category: str) -> pd.DataFrame:
    """Filter rows by category."""
    if not category or not isinstance(category, str):
        return df
    return df[df["CATEGORY"] == category.upper()]
def filter_by_gender(df: pd.DataFrame, gender: str) -> pd.DataFrame:
    """Filter rows by gender."""
    if not gender or not isinstance(gender, str):
        return df
    return df[df["GENDER"] == gender.upper()]
def filter_by_district(df: pd.DataFrame, district: str) -> pd.DataFrame:
    """Filter rows by district code."""
    if not district or not isinstance(district, str):
        return df
    return df[df["DIST CODE"] == district.upper()]
def filter_by_college_type(df: pd.DataFrame, college_type: str) -> pd.DataFrame:
    """Filter rows by college type (PVT, UNIV, GOV)."""
    if not college_type or not isinstance(college_type, str):
        return df
    return df[df["COLLEGE TYPE"] == college_type.upper()]
def filter_by_rank_range(
    df: pd.DataFrame,
    min_rank: Optional[int] = None,
    max_rank: Optional[int] = None
) -> pd.DataFrame:
    """Filter rows where closing rank falls within the specified range."""
    if min_rank is not None:
        df = df[df["CLOSING_RANK"] >= min_rank]
    if max_rank is not None:
        df = df[df["CLOSING_RANK"] <= max_rank]
    return df
def search(df: pd.DataFrame, query: str) -> pd.DataFrame:
    """
    Multi-column search across institute name, branch name, place, and dist code.
    Uses Pandas string operations.
    """
    if not query or not isinstance(query, str):
        return df
    q = query.upper()
    mask = (
        df["INSTITUTE NAME"].str.contains(q, case=False, na=False) |
        df["BRANCH NAME"].str.contains(q, case=False, na=False) |
        df["PLACE"].str.contains(q, case=False, na=False) |
        df["DIST CODE"].str.contains(q, case=False, na=False) |
        df["INST CODE"].str.contains(q, case=False, na=False) |
        df["BRANCH CODE"].str.contains(q, case=False, na=False)
    )
    return df[mask]
def sort_dataframe(
    df: pd.DataFrame,
    sort_by: str = "CLOSING_RANK",
    order: Literal["asc", "desc"] = "asc"
) -> pd.DataFrame:
    """Sort DataFrame by the specified column."""
    valid_sort_columns = {
        "closing_rank": "CLOSING_RANK",
        "institute_name": "INSTITUTE NAME",
        "branch_name": "BRANCH NAME",
        "college_type": "COLLEGE TYPE",
        "dist_code": "DIST CODE",
        "category": "CATEGORY",
        "gender": "GENDER",
    }
    col = valid_sort_columns.get(sort_by.lower(), "CLOSING_RANK") if isinstance(sort_by, str) else "CLOSING_RANK"
    if col not in df.columns:
        return df
    ascending = order.lower() == "asc" if isinstance(order, str) else True
    return df.sort_values(by=col, ascending=ascending, na_position='last')


def build_college_summary_df(long_df: pd.DataFrame) -> pd.DataFrame:
    """
    Group long_df by INST CODE to produce a college-level summary DataFrame.
    Calculates branch-attributed hardest and easiest cutoff ranks via idxmin and idxmax.
    Never calculates unlabeled averages or bare numeric min/max ranges.
    """
    if long_df.empty:
        return pd.DataFrame()

    records = []
    for inst_code, group in long_df.groupby("INST CODE"):
        first = group.iloc[0]

        # Hardest cutoff (lowest rank number = most competitive)
        min_idx = group["CLOSING_RANK"].idxmin()
        hardest_row = group.loc[min_idx]

        # Easiest cutoff (highest rank number = least competitive)
        max_idx = group["CLOSING_RANK"].idxmax()
        easiest_row = group.loc[max_idx]

        unique_branch_codes = sorted(group["BRANCH CODE"].unique().tolist())
        unique_branch_names = sorted(group["BRANCH NAME"].unique().tolist())

        rec = {
            "inst_code": inst_code,
            "institute_name": first["INSTITUTE NAME"],
            "place": first["PLACE"],
            "dist_code": first["DIST CODE"],
            "college_type": first["COLLEGE TYPE"],
            "coed": first["COED"],
            "affiliated_to": str(first.get("AFFILIATED TO", "") if "AFFILIATED TO" in first else ""),
            "total_branches": int(group["BRANCH CODE"].nunique()),
            "hardest_branch_code": hardest_row["BRANCH CODE"],
            "hardest_branch_name": hardest_row["BRANCH NAME"],
            "hardest_closing_rank": int(hardest_row["CLOSING_RANK"]),
            "hardest_category": hardest_row["CATEGORY"],
            "hardest_gender": hardest_row["GENDER"],
            "easiest_branch_code": easiest_row["BRANCH CODE"],
            "easiest_branch_name": easiest_row["BRANCH NAME"],
            "easiest_closing_rank": int(easiest_row["CLOSING_RANK"]),
            "easiest_category": easiest_row["CATEGORY"],
            "easiest_gender": easiest_row["GENDER"],
            "branch_codes_str": " ".join(unique_branch_codes),
            "branch_names_str": " ".join(unique_branch_names),
        }
        records.append(rec)

    return pd.DataFrame(records)


import re

def filter_by_branch_family(df: pd.DataFrame, family: str) -> pd.DataFrame:
    """Filter rows where BRANCH CODE belongs to specified branch family."""
    if not family or not isinstance(family, str) or df.empty:
        return df
    from services.data_loader import data_loader
    fam_upper = family.upper()
    valid_codes = [
        b["BRANCH CODE"]
        for b in data_loader.get_unique_branches()
        if b.get("branch_family") == fam_upper
    ]
    return df[df["BRANCH CODE"].isin(valid_codes)]


def filter_grouped_colleges(
    df: pd.DataFrame,
    district: Optional[str] = None,
    college_type: Optional[str] = None,
    branch_code: Optional[str] = None,
    branch_family: Optional[str] = None,
    branch_name: Optional[str] = None,
    min_rank: Optional[int] = None,
    max_rank: Optional[int] = None,
    q: Optional[str] = None,
) -> pd.DataFrame:
    """Filter college summary DataFrame at the college level."""
    if df.empty:
        return df

    res = df.copy()

    if district:
        res = res[res["dist_code"] == district.upper()]
    if college_type:
        res = res[res["college_type"] == college_type.upper()]
    if branch_code:
        b_code = branch_code.upper()
        res = res[res["branch_codes_str"].str.contains(b_code, case=False, na=False)]
    if branch_family:
        from services.data_loader import data_loader
        fam_upper = branch_family.upper()
        fam_codes = [
            b["BRANCH CODE"]
            for b in data_loader.get_unique_branches()
            if b.get("branch_family") == fam_upper
        ]
        if fam_codes:
            pattern = "|".join([r"\b" + re.escape(c) + r"\b" for c in fam_codes])
            res = res[res["branch_codes_str"].str.contains(pattern, case=False, na=False, regex=True)]
    if branch_name:
        b_name = branch_name.upper()
        res = res[res["branch_names_str"].str.contains(b_name, case=False, na=False)]
    if min_rank is not None:
        res = res[res["easiest_closing_rank"] >= min_rank]
    if max_rank is not None:
        res = res[res["hardest_closing_rank"] <= max_rank]
    if q:
        query = q.upper()
        mask = (
            res["institute_name"].str.contains(query, case=False, na=False) |
            res["inst_code"].str.contains(query, case=False, na=False) |
            res["place"].str.contains(query, case=False, na=False) |
            res["dist_code"].str.contains(query, case=False, na=False) |
            res["branch_codes_str"].str.contains(query, case=False, na=False) |
            res["branch_names_str"].str.contains(query, case=False, na=False)
        )
        res = res[mask]
    return res
def sort_grouped_colleges(
    df: pd.DataFrame,
    sort_by: str = "institute_name",
    order: Literal["asc", "desc"] = "asc"
) -> pd.DataFrame:
    """Sort college summary DataFrame."""
    if df.empty:
        return df
    valid_sorts = {
        "institute_name": "institute_name",
        "inst_code": "inst_code",
        "total_branches": "total_branches",
        "hardest_closing_rank": "hardest_closing_rank",
        "easiest_closing_rank": "easiest_closing_rank",
        "dist_code": "dist_code",
        "college_type": "college_type",
    }
    col = valid_sorts.get(sort_by.lower(), "institute_name")
    ascending = order.lower() == "asc"
    return df.sort_values(by=col, ascending=ascending, na_position='last')
def paginate(
    df: pd.DataFrame,
    page: int = 1,
    page_size: int = 20
) -> tuple[pd.DataFrame, int, int]:
    """
    Paginate a DataFrame.
    Returns: (page_data, total_records, total_pages)
    """
    total = len(df)
    total_pages = max(1, (total + page_size - 1) // page_size)
    # Clamp page
    page = max(1, min(page, total_pages))
    start = (page - 1) * page_size
    end = start + page_size
    return df.iloc[start:end], total, total_pages