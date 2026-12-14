"""
Pydantic models for request validation and response serialization.
"""

from pydantic import BaseModel, Field
from typing import Optional


# ─────────────────────────────────────────
# Response Models
# ─────────────────────────────────────────

class CollegeResult(BaseModel):
    """A single college+branch result from prediction or browsing."""
    inst_code: str
    institute_name: str
    place: str
    dist_code: str
    coed: str
    college_type: str
    branch_code: str
    branch_name: str
    category: str
    gender: str
    closing_rank: int
    affiliated_to: Optional[str] = None


class PaginatedResponse(BaseModel):
    """Paginated response wrapper."""
    data: list[dict]
    total: int
    page: int
    page_size: int
    total_pages: int


class PredictResponse(BaseModel):
    """Response for prediction endpoint."""
    results: list[CollegeResult]
    total: int
    rank: int
    category: str
    gender: str


class SummaryStats(BaseModel):
    """Summary statistics."""
    total_colleges: int
    total_branches: int
    total_records: int
    total_districts: int
    total_college_types: int


class RankStats(BaseModel):
    """Rank statistics."""
    avg_closing_rank: float
    min_closing_rank: int
    max_closing_rank: int
    median_closing_rank: float


class DistributionItem(BaseModel):
    """A single item in a distribution chart."""
    name: str
    value: int


class CompetitiveCollege(BaseModel):
    """A college with its competitiveness score."""
    inst_code: str
    institute_name: str
    avg_closing_rank: float
    min_closing_rank: int
    max_closing_rank: int
    branch_count: int


class BranchPopularity(BaseModel):
    """Branch popularity data."""
    branch_code: str
    branch_name: str
    college_count: int
    avg_closing_rank: float
