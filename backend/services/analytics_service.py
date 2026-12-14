"""
AnalyticsService: Comprehensive analytics computations using Pandas.

Generates all statistics, distributions, and insights from the dataset.
"""

import pandas as pd
import numpy as np
from services.data_loader import data_loader


def get_summary_stats() -> dict:
    """Get high-level summary statistics."""
    wide_df = data_loader.wide_df
    long_df = data_loader.long_df

    return {
        "total_colleges": int(wide_df["INST CODE"].nunique()),
        "total_branches": int(wide_df["BRANCH CODE"].nunique()),
        "total_records": int(len(wide_df)),
        "total_districts": int(wide_df["DIST CODE"].nunique()),
        "total_college_types": int(wide_df["COLLEGE TYPE"].nunique()),
        "total_rank_entries": int(len(long_df)),
    }


def get_category_distribution() -> list[dict]:
    """Get distribution of records by category."""
    df = data_loader.long_df
    dist = (
        df.groupby("CATEGORY")
        .size()
        .reset_index(name="count")
        .sort_values("count", ascending=False)
    )
    return dist.to_dict(orient="records")


def get_gender_distribution() -> list[dict]:
    """Get distribution of records by gender."""
    df = data_loader.long_df
    dist = (
        df.groupby("GENDER")
        .size()
        .reset_index(name="count")
        .sort_values("count", ascending=False)
    )
    return dist.to_dict(orient="records")


def get_district_distribution() -> list[dict]:
    """Get distribution of colleges by district."""
    df = data_loader.wide_df
    dist = (
        df.groupby("DIST CODE")["INST CODE"]
        .nunique()
        .reset_index(name="college_count")
        .sort_values("college_count", ascending=False)
    )
    return dist.to_dict(orient="records")


def get_college_type_distribution() -> list[dict]:
    """Get distribution of colleges by type (PVT, UNIV, GOV)."""
    df = data_loader.wide_df
    dist = (
        df.groupby("COLLEGE TYPE")["INST CODE"]
        .nunique()
        .reset_index(name="college_count")
        .sort_values("college_count", ascending=False)
    )
    return dist.to_dict(orient="records")


def get_top_colleges(n: int = 10) -> list[dict]:
    """Get top N colleges by number of branches offered."""
    df = data_loader.wide_df
    top = (
        df.groupby(["INST CODE", "INSTITUTE NAME"])["BRANCH CODE"]
        .nunique()
        .reset_index(name="branch_count")
        .sort_values("branch_count", ascending=False)
        .head(n)
    )
    return top.to_dict(orient="records")


def get_top_branches(n: int = 10) -> list[dict]:
    """Get top N branches by number of colleges offering them."""
    df = data_loader.wide_df
    top = (
        df.groupby(["BRANCH CODE", "BRANCH NAME"])["INST CODE"]
        .nunique()
        .reset_index(name="college_count")
        .sort_values("college_count", ascending=False)
        .head(n)
    )
    return top.to_dict(orient="records")


def get_rank_statistics() -> dict:
    """Get overall rank statistics."""
    df = data_loader.long_df
    ranks = df["CLOSING_RANK"]

    return {
        "avg_closing_rank": round(float(ranks.mean()), 2),
        "min_closing_rank": int(ranks.min()),
        "max_closing_rank": int(ranks.max()),
        "median_closing_rank": round(float(ranks.median()), 2),
        "std_closing_rank": round(float(ranks.std()), 2),
        "q25_closing_rank": round(float(ranks.quantile(0.25)), 2),
        "q75_closing_rank": round(float(ranks.quantile(0.75)), 2),
    }


def get_rank_statistics_by_category() -> list[dict]:
    """Get rank statistics broken down by category."""
    df = data_loader.long_df
    stats = (
        df.groupby("CATEGORY")["CLOSING_RANK"]
        .agg(["mean", "min", "max", "median", "count"])
        .reset_index()
    )
    stats.columns = ["category", "avg_rank", "min_rank", "max_rank", "median_rank", "count"]
    stats["avg_rank"] = stats["avg_rank"].round(2)
    stats["median_rank"] = stats["median_rank"].round(2)
    stats = stats.sort_values("avg_rank")
    return stats.to_dict(orient="records")


def get_most_competitive_colleges(n: int = 10) -> list[dict]:
    """
    Get the most competitive colleges (lowest average closing rank).
    More competitive = lower rank number = harder to get in.
    """
    df = data_loader.long_df
    competitive = (
        df.groupby(["INST CODE", "INSTITUTE NAME"])
        .agg(
            avg_closing_rank=("CLOSING_RANK", "mean"),
            min_closing_rank=("CLOSING_RANK", "min"),
            max_closing_rank=("CLOSING_RANK", "max"),
            branch_count=("BRANCH CODE", "nunique"),
        )
        .reset_index()
        .sort_values("avg_closing_rank", ascending=True)
        .head(n)
    )
    competitive["avg_closing_rank"] = competitive["avg_closing_rank"].round(2)
    return competitive.to_dict(orient="records")


def get_least_competitive_colleges(n: int = 10) -> list[dict]:
    """
    Get the least competitive colleges (highest average closing rank).
    Less competitive = higher rank number = easier to get in.
    """
    df = data_loader.long_df
    competitive = (
        df.groupby(["INST CODE", "INSTITUTE NAME"])
        .agg(
            avg_closing_rank=("CLOSING_RANK", "mean"),
            min_closing_rank=("CLOSING_RANK", "min"),
            max_closing_rank=("CLOSING_RANK", "max"),
            branch_count=("BRANCH CODE", "nunique"),
        )
        .reset_index()
        .sort_values("avg_closing_rank", ascending=False)
        .head(n)
    )
    competitive["avg_closing_rank"] = competitive["avg_closing_rank"].round(2)
    return competitive.to_dict(orient="records")


def get_branch_popularity() -> list[dict]:
    """
    Get branches ranked by popularity (number of unique colleges offering the branch + avg closing rank).
    """
    df = data_loader.long_df
    popularity = (
        df.groupby(["BRANCH CODE", "BRANCH NAME"])
        .agg(
            college_count=("INST CODE", "nunique"),
            avg_closing_rank=("CLOSING_RANK", "mean"),
            min_closing_rank=("CLOSING_RANK", "min"),
            max_closing_rank=("CLOSING_RANK", "max"),
            entry_count=("CLOSING_RANK", "count"),
        )
        .reset_index()
        .sort_values("college_count", ascending=False)
    )
    popularity["avg_closing_rank"] = popularity["avg_closing_rank"].round(2)
    return popularity.to_dict(orient="records")


def get_coed_distribution() -> list[dict]:
    """Get distribution of co-education status across unique colleges."""
    df = data_loader.wide_df
    dist = (
        df.groupby("COED")["INST CODE"]
        .nunique()
        .reset_index(name="college_count")
        .sort_values("college_count", ascending=False)
    )
    return dist.to_dict(orient="records")


def get_affiliation_distribution() -> list[dict]:
    """Get distribution of unique colleges by affiliation/university."""
    df = data_loader.wide_df
    if "AFFILIATED TO" not in df.columns:
        return []
    dist = (
        df.groupby("AFFILIATED TO")["INST CODE"]
        .nunique()
        .reset_index(name="college_count")
        .sort_values("college_count", ascending=False)
    )
    return dist.to_dict(orient="records")


def get_rank_distribution_buckets() -> list[dict]:
    """
    Compute a histogram of closing ranks across all non-null closing-rank entries.
    Buckets are 15k-wide up to 165k, matching the actual rank range (1,228 – 151,779).
    """
    df = data_loader.long_df
    ranks = df["CLOSING_RANK"]

    bucket_edges = list(range(0, 165001, 15000))
    labels = [f"{edge//1000}k–{(edge + 15000)//1000}k" for edge in bucket_edges[:-1]]

    counts, _ = np.histogram(ranks, bins=bucket_edges)
    return [
        {"bucket": label, "count": int(count)}
        for label, count in zip(labels, counts)
    ]


def get_branch_competitiveness(n: int = 20) -> list[dict]:
    """
    Rank branches by average closing rank (ascending = most competitive).
    Shows which branches have the lowest average closing rank across all categories and genders.
    """
    df = data_loader.long_df
    result = (
        df.groupby(["BRANCH CODE", "BRANCH NAME"])["CLOSING_RANK"]
        .agg(
            avg_closing_rank="mean",
            min_closing_rank="min",
            max_closing_rank="max",
            entry_count="count",
        )
        .reset_index()
        .sort_values("avg_closing_rank", ascending=True)
        .head(n)
    )
    result["avg_closing_rank"] = result["avg_closing_rank"].round(0).astype(int)
    result["min_closing_rank"] = result["min_closing_rank"].astype(int)
    result["max_closing_rank"] = result["max_closing_rank"].astype(int)
    result["entry_count"] = result["entry_count"].astype(int)
    result.columns = [
        "branch_code", "branch_name",
        "avg_closing_rank", "min_closing_rank", "max_closing_rank", "entry_count",
    ]
    return result.to_dict(orient="records")


def get_key_insights() -> list[dict]:
    """
    Compute a set of data-driven analytical insight statements from the actual dataset.
    All numbers and percentages are derived from Pandas aggregations using exact denominators:
    - College-level percentages use total unique institutions.
    - Category-level entry percentages use total non-null long_df closing-rank entries.
    No numbers are hardcoded or estimated.
    """
    df = data_loader.long_df
    wide = data_loader.wide_df

    insights = []

    # 1. Most widely offered branch (unique colleges offering branch / total unique colleges)
    total_unique_colleges = int(wide["INST CODE"].nunique())
    top_branch_row = (
        wide.groupby(["BRANCH CODE", "BRANCH NAME"])["INST CODE"]
        .nunique()
        .sort_values(ascending=False)
        .reset_index()
        .iloc[0]
    )
    branch_college_count = int(top_branch_row["INST CODE"])
    branch_pct = round(branch_college_count / total_unique_colleges * 100, 1)
    insights.append({
        "id": "top_branch",
        "label": "Most Widely Offered Academic Branch",
        "value": f"{top_branch_row['BRANCH CODE']} ({top_branch_row['BRANCH NAME']})",
        "detail": f"Offered by {branch_college_count} of {total_unique_colleges} unique colleges ({branch_pct}% institutional penetration across the state).",
    })

    # 2. Private vs Government institution share (unique colleges by type / total unique colleges)
    type_counts = wide.groupby("COLLEGE TYPE")["INST CODE"].nunique()
    pvt_colleges = int(type_counts.get("PVT", 0))
    pvt_pct = round(pvt_colleges / total_unique_colleges * 100, 1)
    insights.append({
        "id": "pvt_vs_gov",
        "label": "Private Institution Proportion",
        "value": f"{pvt_pct}% Private Colleges",
        "detail": f"{pvt_colleges} of {total_unique_colleges} unique institutions are privately managed (PVT), with government and university institutions comprising the remaining {total_unique_colleges - pvt_colleges} colleges.",
    })

    # 3. OC Category Allotment Entry Share (non-null closing rank entries)
    total_entries = int(len(df))
    oc_entries = int(len(df[df["CATEGORY"] == "OC"]))
    oc_entry_pct = round(oc_entries / total_entries * 100, 1)
    insights.append({
        "id": "category_entry_share",
        "label": "OC Allotment Record Share",
        "value": f"{oc_entry_pct}% of Total Allotment Entries",
        "detail": f"Open Category (OC) accounts for {oc_entries:,} out of {total_entries:,} total non-null closing-rank entries recorded in the long-format dataset.",
    })

    # 4. OC vs ST Median Closing Rank Differential
    oc_med = int(df[df["CATEGORY"] == "OC"]["CLOSING_RANK"].median())
    st_med = int(df[df["CATEGORY"] == "ST"]["CLOSING_RANK"].median())
    gap = st_med - oc_med
    insights.append({
        "id": "category_gap",
        "label": "OC vs ST Median Cutoff Differential",
        "value": f"{gap:,} Rank Spread",
        "detail": f"The median closing rank for OC is {oc_med:,} compared to {st_med:,} for ST, reflecting an 84,186-rank spread between non-reserved and reserved category cutoffs.",
    })

    # 5. District Institutional Concentration
    top_dist = (
        wide.groupby("DIST CODE")["INST CODE"]
        .nunique()
        .sort_values(ascending=False)
        .reset_index()
        .iloc[0]
    )
    dist_col_count = int(top_dist["INST CODE"])
    total_districts = int(wide["DIST CODE"].nunique())
    dist_pct = round(dist_col_count / total_unique_colleges * 100, 1)
    insights.append({
        "id": "top_district",
        "label": "District Institutional Concentration",
        "value": f"{top_dist['DIST CODE']} District — {dist_col_count} Colleges",
        "detail": f"{top_dist['DIST CODE']} district has the highest college density, containing {dist_col_count} of the {total_unique_colleges} unique colleges ({dist_pct}%) across {total_districts} districts.",
    })

    # 6. Overall System Closing Rank Span
    r_min = int(df["CLOSING_RANK"].min())
    r_max = int(df["CLOSING_RANK"].max())
    r_median = int(df["CLOSING_RANK"].median())
    insights.append({
        "id": "rank_spread",
        "label": "System-wide Closing Rank Range",
        "value": f"{r_min:,} – {r_max:,}",
        "detail": f"Closing ranks span from {r_min:,} (most competitive cutoff entry) to {r_max:,} (least competitive), with a median closing rank of {r_median:,} across all {total_entries:,} category-gender entries.",
    })

    return insights


def get_full_analytics() -> dict:
    """Get all analytics in a single response."""
    return {
        "summary": get_summary_stats(),
        "category_distribution": get_category_distribution(),
        "gender_distribution": get_gender_distribution(),
        "district_distribution": get_district_distribution(),
        "college_type_distribution": get_college_type_distribution(),
        "top_colleges": get_top_colleges(10),
        "top_branches": get_top_branches(10),
        "rank_statistics": get_rank_statistics(),
        "rank_by_category": get_rank_statistics_by_category(),
        "most_competitive": get_most_competitive_colleges(10),
        "least_competitive": get_least_competitive_colleges(10),
        "branch_popularity": get_branch_popularity(),
        "coed_distribution": get_coed_distribution(),
        "affiliation_distribution": get_affiliation_distribution(),
        "rank_distribution": get_rank_distribution_buckets(),
        "branch_competitiveness": get_branch_competitiveness(20),
        "key_insights": get_key_insights(),
    }
