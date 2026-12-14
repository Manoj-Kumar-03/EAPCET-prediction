"""
Browse routes: Handle data browsing, searching, filtering, and lookup.
"""

from fastapi import APIRouter, Query
from typing import Optional
import pandas as pd

from services.data_loader import data_loader
from services import filter_service

router = APIRouter(prefix="/api", tags=["browse"])


@router.get("/browse")
def browse(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    level: str = Query("college", description="Browse level: 'college' (grouped) or 'row' (raw cutoffs)"),
    college: Optional[str] = Query(None, description="Filter by college name (contains)"),
    college_code: Optional[str] = Query(None, description="Filter by college code"),
    branch: Optional[str] = Query(None, description="Filter by branch name (contains)"),
    branch_code: Optional[str] = Query(None, description="Filter by branch code"),
    branch_family: Optional[str] = Query(None, description="Filter by branch family (TECH, CORE, PHARMA_LIFE_SCIENCES, OTHER)"),
    category: Optional[str] = Query(None, description="Filter by category"),
    gender: Optional[str] = Query(None, description="Filter by gender"),
    district: Optional[str] = Query(None, description="Filter by district code"),
    college_type: Optional[str] = Query(None, description="Filter by college type"),
    min_rank: Optional[int] = Query(None, ge=1, description="Minimum closing rank"),
    max_rank: Optional[int] = Query(None, ge=1, description="Maximum closing rank"),
    sort_by: str = Query("institute_name", description="Sort column"),
    order: str = Query("asc", description="Sort order (asc/desc)"),
    q: Optional[str] = Query(None, description="Search query"),
):
    """
    Browse the dataset. By default (level='college'), returns grouped college records (1 row per college)
    with branch-attributed hardest and easiest cutoff ranks.
    """
    if level.lower() == "college":
        long_df = data_loader.long_df

        # If specific category, gender, or branch family filter applied, pre-filter long_df
        if category or gender or branch_family:
            if category:
                long_df = filter_service.filter_by_category(long_df, category)
            if gender:
                long_df = filter_service.filter_by_gender(long_df, gender)
            if branch_family:
                long_df = filter_service.filter_by_branch_family(long_df, branch_family)

        summary_df = filter_service.build_college_summary_df(long_df)

        if summary_df.empty:
            return {
                "data": [],
                "total": 0,
                "page": page,
                "page_size": page_size,
                "total_pages": 0,
            }

        # Apply college-level filters
        if college_code:
            summary_df = summary_df[summary_df["inst_code"] == college_code.upper()]
        if college:
            summary_df = summary_df[summary_df["institute_name"].str.contains(college.upper(), case=False, na=False)]

        summary_df = filter_service.filter_grouped_colleges(
            summary_df,
            district=district,
            college_type=college_type,
            branch_code=branch_code,
            branch_family=branch_family,
            branch_name=branch,
            min_rank=min_rank,
            max_rank=max_rank,
            q=q,
        )

        # Sort
        summary_df = filter_service.sort_grouped_colleges(summary_df, sort_by=sort_by, order=order)

        # Paginate
        page_df, total, total_pages = filter_service.paginate(summary_df, page, page_size)

        records = page_df.to_dict(orient="records")

        return {
            "data": records,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }

    # Raw row-by-row fallback
    df = data_loader.long_df.copy()
    if q:
        df = filter_service.search(df, q)
    if college:
        df = filter_service.filter_by_college(df, college)
    if college_code:
        df = filter_service.filter_by_college_code(df, college_code)
    if branch:
        df = filter_service.filter_by_branch(df, branch)
    if branch_code:
        df = filter_service.filter_by_branch_code(df, branch_code)
    if category:
        df = filter_service.filter_by_category(df, category)
    if gender:
        df = filter_service.filter_by_gender(df, gender)
    if district:
        df = filter_service.filter_by_district(df, district)
    if college_type:
        df = filter_service.filter_by_college_type(df, college_type)
    if min_rank or max_rank:
        df = filter_service.filter_by_rank_range(df, min_rank, max_rank)

    df = filter_service.sort_dataframe(df, sort_by, order)
    page_df, total, total_pages = filter_service.paginate(df, page, page_size)

    records = []
    for _, row in page_df.iterrows():
        record = {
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
        if "AFFILIATED TO" in row.index:
            record["affiliated_to"] = row.get("AFFILIATED TO", "")
        records.append(record)

    return {
        "data": records,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/browse/colleges")
def browse_colleges_endpoint(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    district: Optional[str] = Query(None),
    college_type: Optional[str] = Query(None),
    branch_code: Optional[str] = Query(None),
    branch_family: Optional[str] = Query(None),
    min_rank: Optional[int] = Query(None),
    max_rank: Optional[int] = Query(None),
    sort_by: str = Query("institute_name"),
    order: str = Query("asc"),
    q: Optional[str] = Query(None),
):
    """Direct Level 1 endpoint for browsing grouped colleges."""
    return browse(
        page=page,
        page_size=page_size,
        level="college",
        college=None,
        college_code=None,
        branch=None,
        branch_code=branch_code,
        branch_family=branch_family,
        category=None,
        gender=None,
        district=district,
        college_type=college_type,
        min_rank=min_rank,
        max_rank=max_rank,
        sort_by=sort_by,
        order=order,
        q=q,
    )


@router.get("/colleges/{inst_code}")
def get_college_details(inst_code: str):
    """
    Get Level 2 complete detail breakdown for a single institution.
    Includes Overview, Branch summaries, Cutoff Matrix, Statistics, Analytics, and Recommendations.
    """
    code = inst_code.upper()
    long_df = data_loader.long_df
    c_long = long_df[long_df["INST CODE"] == code]

    if c_long.empty:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail=f"College code '{inst_code}' not found.")

    wide_df = data_loader.wide_df
    c_wide = wide_df[wide_df["INST CODE"] == code]

    first = c_long.iloc[0]

    # Overview Metrics
    min_idx = c_long["CLOSING_RANK"].idxmin()
    hardest_row = c_long.loc[min_idx]

    max_idx = c_long["CLOSING_RANK"].idxmax()
    easiest_row = c_long.loc[max_idx]

    total_branches = int(c_long["BRANCH CODE"].nunique())

    overview = {
        "inst_code": code,
        "institute_name": first["INSTITUTE NAME"],
        "place": first["PLACE"],
        "dist_code": first["DIST CODE"],
        "college_type": first["COLLEGE TYPE"],
        "coed": first["COED"],
        "affiliated_to": str(first.get("AFFILIATED TO", "") if "AFFILIATED TO" in first else ""),
        "total_branches": total_branches,
        "hardest_branch": {
            "branch_code": hardest_row["BRANCH CODE"],
            "branch_name": hardest_row["BRANCH NAME"],
            "closing_rank": int(hardest_row["CLOSING_RANK"]),
            "category": hardest_row["CATEGORY"],
            "gender": hardest_row["GENDER"],
        },
        "easiest_branch": {
            "branch_code": easiest_row["BRANCH CODE"],
            "branch_name": easiest_row["BRANCH NAME"],
            "closing_rank": int(easiest_row["CLOSING_RANK"]),
            "category": easiest_row["CATEGORY"],
            "gender": easiest_row["GENDER"],
        },
    }

    # Branch Summaries & Cutoff Matrices
    branches_list = []
    cutoff_matrices = []

    categories_order = ["OC", "EWS", "BC_A", "BC_B", "BC_C", "BC_D", "BC_E", "SC_I", "SC_II", "SC_III", "ST"]

    for b_code, b_group in c_long.groupby("BRANCH CODE"):
        b_first = b_group.iloc[0]
        b_min_idx = b_group["CLOSING_RANK"].idxmin()
        b_min_row = b_group.loc[b_min_idx]
        b_max_idx = b_group["CLOSING_RANK"].idxmax()
        b_max_row = b_group.loc[b_max_idx]

        b_cats = sorted(b_group["CATEGORY"].unique().tolist())
        has_boys = "BOYS" in b_group["GENDER"].values
        has_girls = "GIRLS" in b_group["GENDER"].values

        branches_list.append({
            "branch_code": b_code,
            "branch_name": b_first["BRANCH NAME"],
            "hardest_cutoff": int(b_min_row["CLOSING_RANK"]),
            "hardest_category": b_min_row["CATEGORY"],
            "easiest_cutoff": int(b_max_row["CLOSING_RANK"]),
            "easiest_category": b_max_row["CATEGORY"],
            "available_categories": b_cats,
            "category_count": len(b_cats),
            "has_boys": bool(has_boys),
            "has_girls": bool(has_girls),
        })

        # Cutoff matrix rows for this branch from wide_df
        b_wide = c_wide[c_wide["BRANCH CODE"] == b_code]
        matrix_rows = []
        if not b_wide.empty:
            w_row = b_wide.iloc[0]
            for cat in categories_order:
                b_col = f"{cat} BOYS"
                g_col = f"{cat} GIRLS"
                b_val = w_row.get(b_col, None) if b_col in w_row else None
                g_val = w_row.get(g_col, None) if g_col in w_row else None

                # Parse float/NaN to int/None
                b_rank = int(b_val) if b_val is not None and not (isinstance(b_val, float) and pd.isna(b_val)) else None
                g_rank = int(g_val) if g_val is not None and not (isinstance(g_val, float) and pd.isna(g_val)) else None

                if b_rank is not None or g_rank is not None:
                    matrix_rows.append({
                        "category": cat,
                        "boys_rank": b_rank,
                        "girls_rank": g_rank,
                        "notes": "General Pool" if (b_rank and g_rank) else ("Boys Pool" if b_rank else "Girls Pool")
                    })

        cutoff_matrices.append({
            "branch_code": b_code,
            "branch_name": b_first["BRANCH NAME"],
            "rows": matrix_rows,
        })

    # Sort branches by hardest cutoff rank (most competitive first)
    branches_list = sorted(branches_list, key=lambda x: x["hardest_cutoff"])
    cutoff_matrices = sorted(cutoff_matrices, key=lambda x: next((b["hardest_cutoff"] for b in branches_list if b["branch_code"] == x["branch_code"]), 0))

    # Statistics & Analytics
    cat_stats = (
        c_long.groupby("CATEGORY")["CLOSING_RANK"]
        .agg(min_rank="min", max_rank="max", count="count")
        .reset_index()
        .to_dict(orient="records")
    )

    rank_span = int(easiest_row["CLOSING_RANK"]) - int(hardest_row["CLOSING_RANK"])

    analytics = {
        "rank_span": rank_span,
        "branch_count": total_branches,
        "total_cutoff_entries": len(c_long),
        "hardest_branch_code": hardest_row["BRANCH CODE"],
        "hardest_rank": int(hardest_row["CLOSING_RANK"]),
        "easiest_branch_code": easiest_row["BRANCH CODE"],
        "easiest_rank": int(easiest_row["CLOSING_RANK"]),
    }

    recommendations = [
        f"For top-tier branches like {hardest_row['BRANCH CODE']} ({hardest_row['BRANCH NAME']}), aim for a rank better than {int(hardest_row['CLOSING_RANK']):,}.",
        f"Flexible entry point available in {easiest_row['BRANCH CODE']} ({easiest_row['BRANCH NAME']}) up to rank {int(easiest_row['CLOSING_RANK']):,}.",
        f"This institution offers {total_branches} academic streams across {len(cat_stats)} reservation categories."
    ]

    return {
        "overview": overview,
        "branches": branches_list,
        "cutoff_matrix": cutoff_matrices,
        "statistics": cat_stats,
        "analytics": analytics,
        "recommendations": recommendations,
    }


@router.get("/search")
def search_records(
    q: str = Query(..., min_length=1, description="Search query"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """Search across multiple columns using Pandas string operations."""
    df = data_loader.long_df.copy()

    # Search using Pandas
    df = filter_service.search(df, q)

    # Sort by closing rank
    df = df.sort_values("CLOSING_RANK", ascending=True)

    # Paginate
    page_df, total, total_pages = filter_service.paginate(df, page, page_size)

    records = []
    for _, row in page_df.iterrows():
        record = {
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
        records.append(record)

    return {
        "data": records,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/colleges")
def get_colleges():
    """Get list of unique colleges."""
    return data_loader.get_unique_colleges()


@router.get("/branches")
def get_branches():
    """Get list of unique branches."""
    return data_loader.get_unique_branches()


@router.get("/districts")
def get_districts():
    """Get list of unique district codes."""
    return data_loader.get_unique_districts()


@router.get("/categories")
def get_categories():
    """Get list of available categories."""
    return data_loader.get_unique_categories()


@router.get("/college-types")
def get_college_types():
    """Get list of unique college types."""
    return data_loader.get_unique_college_types()


@router.get("/branch-families")
def get_branch_families():
    """Get list of branch family category options."""
    return data_loader.get_branch_families()


