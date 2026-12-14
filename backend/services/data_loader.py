"""
DataLoader: Singleton service for loading, cleaning, and caching the TGEAPCET dataset.

Responsibilities:
- Load CSV once into a Pandas DataFrame
- Validate required columns
- Clean and standardize data
- Remove duplicates
- Handle missing values
- Create a melted (long-format) version for easy filtering
- Cache both DataFrames in memory
"""

import os
import pandas as pd
import numpy as np
from typing import Optional


class DataLoader:
    """Singleton DataLoader for the TGEAPCET last ranks dataset."""

    _instance: Optional["DataLoader"] = None
    _wide_df: Optional[pd.DataFrame] = None
    _long_df: Optional[pd.DataFrame] = None
    _branch_to_family_map: dict[str, str] = {}
    _is_loaded: bool = False

    # Fixed branch family mapping
    BRANCH_FAMILIES = {
        "TECH": ['AI','AID','AIM','CIC','CME','CSA','CSB','CSC','CSD','CSE','CSG','CSI','CSM','CSN','CSO','CSW','INF','ECM','GEO','DTD'],
        "CORE": ['ANE','AUT','BME','BSE','CHE','CIV','ECE','ECI','EEE','EIE','ETM','EVL','MCT','MEC','MET','MIN','MMS','MMT','MTE','TEX'],
        "PHARMA_LIFE_SCIENCES": ['PHE','BIO','FDT','DRG','AGR'],
        "OTHER": ['PLG'],
    }

    BRANCH_FAMILY_LABELS = [
        {"id": "TECH", "label": "Tech"},
        {"id": "CORE", "label": "Core"},
        {"id": "PHARMA_LIFE_SCIENCES", "label": "Pharma & Life Sciences"},
        {"id": "OTHER", "label": "Other"},
    ]

    # Expected columns in the CSV (wide format)
    REQUIRED_COLUMNS = [
        "INST CODE", "INSTITUTE NAME", "PLACE", "DIST CODE",
        "COED", "COLLEGE TYPE", "BRANCH CODE", "BRANCH NAME"
    ]

    # Category-gender rank columns (wide format)
    RANK_COLUMNS = [
        "OC BOYS", "OC GIRLS",
        "BC_A BOYS", "BC_A GIRLS",
        "BC_B BOYS", "BC_B GIRLS",
        "BC_C BOYS", "BC_C GIRLS",
        "BC_D BOYS", "BC_D GIRLS",
        "BC_E BOYS", "BC_E GIRLS",
        "SC_I BOYS", "SC_I GIRLS",
        "SC_II BOYS", "SC_II GIRLS",
        "SC_III BOYS", "SC_III GIRLS",
        "ST BOYS", "ST GIRLS",
        "EWS BOYS", "EWS GIRLS",
    ]

    # Mapping from wide column name to (category, gender) tuple
    CATEGORY_GENDER_MAP = {
        "OC BOYS": ("OC", "BOYS"),
        "OC GIRLS": ("OC", "GIRLS"),
        "BC_A BOYS": ("BC_A", "BOYS"),
        "BC_A GIRLS": ("BC_A", "GIRLS"),
        "BC_B BOYS": ("BC_B", "BOYS"),
        "BC_B GIRLS": ("BC_B", "GIRLS"),
        "BC_C BOYS": ("BC_C", "BOYS"),
        "BC_C GIRLS": ("BC_C", "GIRLS"),
        "BC_D BOYS": ("BC_D", "BOYS"),
        "BC_D GIRLS": ("BC_D", "GIRLS"),
        "BC_E BOYS": ("BC_E", "BOYS"),
        "BC_E GIRLS": ("BC_E", "GIRLS"),
        "SC_I BOYS": ("SC_I", "BOYS"),
        "SC_I GIRLS": ("SC_I", "GIRLS"),
        "SC_II BOYS": ("SC_II", "BOYS"),
        "SC_II GIRLS": ("SC_II", "GIRLS"),
        "SC_III BOYS": ("SC_III", "BOYS"),
        "SC_III GIRLS": ("SC_III", "GIRLS"),
        "ST BOYS": ("ST", "BOYS"),
        "ST GIRLS": ("ST", "GIRLS"),
        "EWS BOYS": ("EWS", "BOYS"),
        "EWS GIRLS": ("EWS", "GIRLS"),
    }

    def __new__(cls) -> "DataLoader":
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def load(self, csv_path: Optional[str] = None) -> None:
        """Load and process the CSV dataset."""
        if self._is_loaded:
            return

        if csv_path is None:
            csv_path = os.path.join(
                os.path.dirname(os.path.dirname(__file__)),
                "data", "last_ranks.csv"
            )

        if not os.path.exists(csv_path):
            raise FileNotFoundError(f"CSV file not found: {csv_path}")

        print(f"[DataLoader] Loading CSV from: {csv_path}")

        # Load CSV — handle multiline quoted fields
        raw_df = pd.read_csv(csv_path, dtype=str, keep_default_na=False)

        # Validate columns
        self._validate_columns(raw_df)

        # Clean wide-format data
        self._wide_df = self._clean_wide_df(raw_df)

        # Create long-format (melted) data
        self._long_df = self._melt_to_long(self._wide_df)

        # Build branch family lookup
        self._build_branch_family_lookup()

        self._is_loaded = True

        print(f"[DataLoader] Loaded {len(self._wide_df)} records (wide format)")
        print(f"[DataLoader] Created {len(self._long_df)} records (long format)")
        print(f"[DataLoader] Unique colleges: {self._wide_df['INST CODE'].nunique()}")
        print(f"[DataLoader] Unique branches: {self._wide_df['BRANCH CODE'].nunique()}")

    def _build_branch_family_lookup(self) -> None:
        """Invert BRANCH_FAMILIES dictionary into branch_code -> family_id map at startup."""
        self._branch_to_family_map = {}
        for family_id, code_list in self.BRANCH_FAMILIES.items():
            for code in code_list:
                self._branch_to_family_map[code.upper()] = family_id

        if self._wide_df is not None:
            unique_codes = self._wide_df["BRANCH CODE"].unique()
            for code in unique_codes:
                if code not in self._branch_to_family_map:
                    print(f"[DataLoader] WARNING: Unmapped branch code '{code}' found in dataset! Assigning to OTHER.")
                    self._branch_to_family_map[code] = "OTHER"

    def get_branch_family(self, branch_code: str) -> str:
        """Get family ID for a branch code."""
        return self._branch_to_family_map.get(branch_code.upper(), "OTHER")


    def _validate_columns(self, df: pd.DataFrame) -> None:
        """Ensure all required columns exist in the CSV."""
        missing = [col for col in self.REQUIRED_COLUMNS if col not in df.columns]
        if missing:
            raise ValueError(
                f"Missing required columns: {missing}. "
                f"Available columns: {list(df.columns)}"
            )

    def _clean_wide_df(self, df: pd.DataFrame) -> pd.DataFrame:
        """Clean and standardize the wide-format DataFrame."""
        df = df.copy()

        # --- String cleaning ---
        # Strip whitespace from all string columns
        for col in df.columns:
            if df[col].dtype == object:
                df[col] = df[col].str.strip()
                # Replace multiline whitespace (from quoted CSV fields)
                df[col] = df[col].str.replace(r'\s+', ' ', regex=True)

        # Standardize string columns to uppercase
        string_cols = [
            "INST CODE", "INSTITUTE NAME", "PLACE", "DIST CODE",
            "COED", "COLLEGE TYPE", "BRANCH CODE", "BRANCH NAME"
        ]
        for col in string_cols:
            df[col] = df[col].str.upper().str.strip()

        # Handle "AFFILIATED TO" column if present
        if "AFFILIATED TO" in df.columns:
            df["AFFILIATED TO"] = df["AFFILIATED TO"].str.upper().str.strip()
            df["AFFILIATED TO"] = df["AFFILIATED TO"].str.replace(r'\s+', ' ', regex=True)

        # --- Numeric cleaning ---
        # Convert rank columns to numeric (handle "NA", empty strings, etc.)
        for col in self.RANK_COLUMNS:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce')

        # --- Remove duplicates ---
        subset_cols = ["INST CODE", "BRANCH CODE"]
        df = df.drop_duplicates(subset=subset_cols, keep='first')

        # Reset index
        df = df.reset_index(drop=True)

        return df

    def _melt_to_long(self, wide_df: pd.DataFrame) -> pd.DataFrame:
        """
        Melt the wide-format DataFrame into long format.
        Each row = one (college, branch, category, gender, closing_rank) record.
        """
        id_cols = [
            "INST CODE", "INSTITUTE NAME", "PLACE", "DIST CODE",
            "COED", "COLLEGE TYPE", "BRANCH CODE", "BRANCH NAME"
        ]

        # Add AFFILIATED TO if present
        if "AFFILIATED TO" in wide_df.columns:
            id_cols.append("AFFILIATED TO")

        # Get rank columns that actually exist in the dataframe
        value_cols = [col for col in self.RANK_COLUMNS if col in wide_df.columns]

        # Melt
        long_df = wide_df.melt(
            id_vars=id_cols,
            value_vars=value_cols,
            var_name="CATEGORY_GENDER",
            value_name="CLOSING_RANK"
        )

        # Split CATEGORY_GENDER into separate columns
        long_df["CATEGORY"] = long_df["CATEGORY_GENDER"].map(
            lambda x: self.CATEGORY_GENDER_MAP.get(x, ("UNKNOWN", "UNKNOWN"))[0]
        )
        long_df["GENDER"] = long_df["CATEGORY_GENDER"].map(
            lambda x: self.CATEGORY_GENDER_MAP.get(x, ("UNKNOWN", "UNKNOWN"))[1]
        )

        # Drop the combined column
        long_df = long_df.drop(columns=["CATEGORY_GENDER"])

        # Drop rows where closing rank is NaN (no seats available)
        long_df = long_df.dropna(subset=["CLOSING_RANK"])

        # Ensure closing rank is integer
        long_df["CLOSING_RANK"] = long_df["CLOSING_RANK"].astype(int)

        # Reset index
        long_df = long_df.reset_index(drop=True)

        return long_df

    def get_wide_df(self) -> pd.DataFrame:
        """Return the wide-format DataFrame (one row per college+branch)."""
        if not self._is_loaded:
            self.load()
        return self._wide_df.copy()

    def get_long_df(self) -> pd.DataFrame:
        """Return the long-format DataFrame (one row per college+branch+category+gender)."""
        if not self._is_loaded:
            self.load()
        return self._long_df.copy()

    @property
    def wide_df(self) -> pd.DataFrame:
        """Direct access to wide DataFrame (no copy, for performance in read-only ops)."""
        if not self._is_loaded:
            self.load()
        return self._wide_df

    @property
    def long_df(self) -> pd.DataFrame:
        """Direct access to long DataFrame (no copy, for performance in read-only ops)."""
        if not self._is_loaded:
            self.load()
        return self._long_df

    def get_unique_colleges(self) -> list[dict]:
        """Return list of unique colleges with their codes."""
        if not self._is_loaded:
            self.load()
        df = self._wide_df[["INST CODE", "INSTITUTE NAME"]].drop_duplicates()
        df = df.sort_values("INSTITUTE NAME")
        return df.to_dict(orient="records")

    def get_unique_branches(self) -> list[dict]:
        """Return list of unique branches with their codes, names, and branch_family."""
        if not self._is_loaded:
            self.load()
        df = self._wide_df[["BRANCH CODE", "BRANCH NAME"]].drop_duplicates(subset=["BRANCH CODE"])
        df = df.sort_values("BRANCH NAME")
        records = df.to_dict(orient="records")
        for rec in records:
            rec["branch_family"] = self.get_branch_family(rec["BRANCH CODE"])
        return records

    def get_branch_families(self) -> list[dict]:
        """Return sorted list of branch family options."""
        return self.BRANCH_FAMILY_LABELS

    def get_unique_districts(self) -> list[str]:
        """Return sorted list of unique district codes."""
        if not self._is_loaded:
            self.load()
        return sorted(self._wide_df["DIST CODE"].unique().tolist())

    def get_unique_categories(self) -> list[str]:
        """Return sorted list of unique categories."""
        if not self._is_loaded:
            self.load()
        return sorted(self._long_df["CATEGORY"].unique().tolist())

    def get_unique_college_types(self) -> list[str]:
        """Return sorted list of unique college types."""
        if not self._is_loaded:
            self.load()
        return sorted(self._wide_df["COLLEGE TYPE"].unique().tolist())


# Global singleton instance
data_loader = DataLoader()
