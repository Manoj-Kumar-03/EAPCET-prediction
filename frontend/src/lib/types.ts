/* ─────────────────────────────────────────
   TypeScript types mirroring backend models
   ───────────────────────────────────────── */

export interface CollegeResult {
  inst_code: string;
  institute_name: string;
  place: string;
  dist_code: string;
  coed: string;
  college_type: string;
  branch_code: string;
  branch_name: string;
  category: string;
  gender: string;
  closing_rank: number;
  affiliated_to?: string;
}

export interface PaginatedResponse {
  data: CollegeResult[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PredictSummary {
  total_options: number;
  unique_colleges: number;
  unique_branches: number;
  rank_range: { min: number; max: number };
  college_type_distribution: Record<string, number>;
  top_branches: Record<string, number>;
}

export interface PredictResponse {
  results: CollegeResult[];
  summary: PredictSummary;
  rank: number;
  category: string;
  gender: string;
}

export interface SummaryStats {
  total_colleges: number;
  total_branches: number;
  total_records: number;
  total_districts: number;
  total_college_types: number;
  total_rank_entries: number;
}

export interface RankStats {
  avg_closing_rank: number;
  min_closing_rank: number;
  max_closing_rank: number;
  median_closing_rank: number;
  std_closing_rank: number;
  q25_closing_rank: number;
  q75_closing_rank: number;
}

export interface DistributionItem {
  name?: string;
  value?: number;
  count?: number;
  CATEGORY?: string;
  GENDER?: string;
  COED?: string;
  college_count?: number;
  [key: string]: string | number | undefined;
}

export interface CompetitiveCollege {
  INST_CODE?: string;
  INSTITUTE_NAME?: string;
  inst_code?: string;
  institute_name?: string;
  avg_closing_rank: number;
  min_closing_rank: number;
  max_closing_rank: number;
  branch_count: number;
  [key: string]: string | number | undefined;
}

export interface BranchPopularity {
  BRANCH_CODE?: string;
  BRANCH_NAME?: string;
  branch_code?: string;
  branch_name?: string;
  college_count: number;
  avg_closing_rank: number;
  [key: string]: string | number | undefined;
}

export interface CollegeOption {
  "INST CODE": string;
  "INSTITUTE NAME": string;
}

export interface BranchOption {
  "BRANCH CODE": string;
  "BRANCH NAME": string;
  branch_family?: string;
}

export interface BranchFamilyOption {
  id: string;
  label: string;
}

export interface FullAnalytics {
  summary: SummaryStats;
  category_distribution: DistributionItem[];
  gender_distribution: DistributionItem[];
  district_distribution: DistributionItem[];
  college_type_distribution: DistributionItem[];
  top_colleges: DistributionItem[];
  top_branches: DistributionItem[];
  rank_statistics: RankStats;
  rank_by_category: DistributionItem[];
  most_competitive: CompetitiveCollege[];
  least_competitive: CompetitiveCollege[];
  branch_popularity: BranchPopularity[];
  coed_distribution: DistributionItem[];
  affiliation_distribution: DistributionItem[];
  rank_distribution: RankBucket[];
  branch_competitiveness: BranchCompetitiveness[];
  key_insights: KeyInsight[];
}

export interface RankBucket {
  bucket: string;
  count: number;
}

export interface BranchCompetitiveness {
  branch_code: string;
  branch_name: string;
  avg_closing_rank: number;
  min_closing_rank: number;
  max_closing_rank: number;
  entry_count: number;
}

export interface KeyInsight {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface BrowseParams {
  page?: number;
  page_size?: number;
  level?: string;
  college?: string;
  college_code?: string;
  branch?: string;
  branch_code?: string;
  branch_family?: string;
  category?: string;
  gender?: string;
  district?: string;
  college_type?: string;
  min_rank?: number;
  max_rank?: number;
  sort_by?: string;
  order?: string;
  q?: string;
}

export interface BranchAttributedCutoff {
  branch_code: string;
  branch_name: string;
  closing_rank: number;
  category: string;
  gender: string;
}

export interface GroupedCollege {
  inst_code: string;
  institute_name: string;
  place: string;
  dist_code: string;
  college_type: string;
  coed: string;
  affiliated_to?: string;
  total_branches: number;
  hardest_branch_code: string;
  hardest_branch_name: string;
  hardest_closing_rank: number;
  hardest_category: string;
  hardest_gender: string;
  easiest_branch_code: string;
  easiest_branch_name: string;
  easiest_closing_rank: number;
  easiest_category: string;
  easiest_gender: string;
  branch_codes_str?: string;
  branch_names_str?: string;
}

export interface PaginatedGroupedCollegeResponse {
  data: GroupedCollege[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CollegeBranchSummary {
  branch_code: string;
  branch_name: string;
  hardest_cutoff: number;
  hardest_category: string;
  easiest_cutoff: number;
  easiest_category: string;
  available_categories: string[];
  category_count: number;
  has_boys: boolean;
  has_girls: boolean;
}

export interface CutoffMatrixRow {
  category: string;
  boys_rank: number | null;
  girls_rank: number | null;
  notes: string;
}

export interface BranchCutoffMatrix {
  branch_code: string;
  branch_name: string;
  rows: CutoffMatrixRow[];
}

export interface CollegeCategoryStat {
  category: string;
  min_rank: number;
  max_rank: number;
  count: number;
}

export interface CollegeAnalytics {
  rank_span: number;
  branch_count: number;
  total_cutoff_entries: number;
  hardest_branch_code: string;
  hardest_rank: number;
  easiest_branch_code: string;
  easiest_rank: number;
}

export interface CollegeDetail {
  overview: {
    inst_code: string;
    institute_name: string;
    place: string;
    dist_code: string;
    college_type: string;
    coed: string;
    affiliated_to?: string;
    total_branches: number;
    hardest_branch: BranchAttributedCutoff;
    easiest_branch: BranchAttributedCutoff;
  };
  branches: CollegeBranchSummary[];
  cutoff_matrix: BranchCutoffMatrix[];
  statistics: CollegeCategoryStat[];
  analytics: CollegeAnalytics;
  recommendations: string[];
}

