"""
Analytics routes: Serve analytics and statistics endpoints.
"""

from fastapi import APIRouter, Query

from services import analytics_service

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary")
def get_summary():
    """Get high-level summary statistics."""
    return analytics_service.get_summary_stats()


@router.get("/category-distribution")
def get_category_distribution():
    """Get distribution of records by category."""
    return analytics_service.get_category_distribution()


@router.get("/gender-distribution")
def get_gender_distribution():
    """Get distribution of records by gender."""
    return analytics_service.get_gender_distribution()


@router.get("/district-distribution")
def get_district_distribution():
    """Get distribution of colleges by district."""
    return analytics_service.get_district_distribution()


@router.get("/college-type-distribution")
def get_college_type_distribution():
    """Get distribution of colleges by type."""
    return analytics_service.get_college_type_distribution()


@router.get("/top-colleges")
def get_top_colleges(n: int = Query(10, ge=1, le=50)):
    """Get top N colleges by number of branches."""
    return analytics_service.get_top_colleges(n)


@router.get("/top-branches")
def get_top_branches(n: int = Query(10, ge=1, le=50)):
    """Get top N branches by number of colleges offering them."""
    return analytics_service.get_top_branches(n)


@router.get("/rank-stats")
def get_rank_stats():
    """Get overall rank statistics."""
    return analytics_service.get_rank_statistics()


@router.get("/rank-by-category")
def get_rank_by_category():
    """Get rank statistics by category."""
    return analytics_service.get_rank_statistics_by_category()


@router.get("/competitive")
def get_competitive_colleges(
    n: int = Query(10, ge=1, le=50),
    type: str = Query("most", description="'most' or 'least' competitive"),
):
    """Get most or least competitive colleges."""
    if type == "least":
        return analytics_service.get_least_competitive_colleges(n)
    return analytics_service.get_most_competitive_colleges(n)


@router.get("/branch-popularity")
def get_branch_popularity():
    """Get branch popularity rankings."""
    return analytics_service.get_branch_popularity()


@router.get("/coed-distribution")
def get_coed_distribution():
    """Get co-education distribution."""
    return analytics_service.get_coed_distribution()


@router.get("/affiliation-distribution")
def get_affiliation_distribution():
    """Get affiliation/university distribution."""
    return analytics_service.get_affiliation_distribution()


@router.get("/rank-distribution")
def get_rank_distribution():
    """Get histogram of closing rank distribution in 15k-wide buckets."""
    return analytics_service.get_rank_distribution_buckets()


@router.get("/branch-competitiveness")
def get_branch_competitiveness(n: int = Query(20, ge=1, le=46)):
    """Get branches ranked by average closing rank (most to least competitive)."""
    return analytics_service.get_branch_competitiveness(n)


@router.get("/insights")
def get_key_insights():
    """Get computed analytical insight statements derived from the dataset."""
    return analytics_service.get_key_insights()


@router.get("/full")
def get_full_analytics():
    """Get all analytics in a single response."""
    return analytics_service.get_full_analytics()
