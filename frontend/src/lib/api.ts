/* ─────────────────────────────────────────
   API Client — All API calls to FastAPI backend
   ───────────────────────────────────────── */

import axios from 'axios';
import type {
  PredictResponse,
  PaginatedResponse,
  PaginatedGroupedCollegeResponse,
  CollegeDetail,
  SummaryStats,
  FullAnalytics,
  CollegeOption,
  BranchOption,
  BranchFamilyOption,
  BrowseParams,
} from './types';

const rawBaseURL = import.meta.env.VITE_API_URL || '';
const baseURL = rawBaseURL
  ? (rawBaseURL.endsWith('/api') ? rawBaseURL : `${rawBaseURL.replace(/\/$/, '')}/api`)
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 30000,
});

// ─── Predictor ───
export async function predict(
  rank: number,
  category: string,
  gender: string,
  branchFamily?: string
): Promise<PredictResponse> {
  const params: Record<string, string | number> = { rank, category, gender };
  if (branchFamily && branchFamily !== 'ALL') {
    params.branch_family = branchFamily;
  }
  const { data } = await api.get('/predict', { params });
  return data;
}

// ─── Browse ───
export async function browse(params: BrowseParams): Promise<PaginatedResponse> {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
  );
  const { data } = await api.get('/browse', { params: cleanParams });
  return data;
}

export async function browseColleges(params: BrowseParams): Promise<PaginatedGroupedCollegeResponse> {
  const cleanParams = Object.fromEntries(
    Object.entries({ ...params, level: 'college' }).filter(([, v]) => v !== undefined && v !== '' && v !== null)
  );
  const { data } = await api.get('/browse', { params: cleanParams });
  return data;
}

export async function getCollegeDetail(instCode: string): Promise<CollegeDetail> {
  const { data } = await api.get(`/colleges/${encodeURIComponent(instCode)}`);
  return data;
}


// ─── Search ───
export async function searchRecords(
  q: string,
  page: number = 1,
  pageSize: number = 20
): Promise<PaginatedResponse> {
  const { data } = await api.get('/search', {
    params: { q, page, page_size: pageSize },
  });
  return data;
}

// ─── Lookups ───
export async function getColleges(): Promise<CollegeOption[]> {
  const { data } = await api.get('/colleges');
  return data;
}

export async function getBranches(): Promise<BranchOption[]> {
  const { data } = await api.get('/branches');
  return data;
}

export async function getDistricts(): Promise<string[]> {
  const { data } = await api.get('/districts');
  return data;
}

export async function getCategories(): Promise<string[]> {
  const { data } = await api.get('/categories');
  return data;
}

export async function getCollegeTypes(): Promise<string[]> {
  const { data } = await api.get('/college-types');
  return data;
}

export async function getBranchFamilies(): Promise<BranchFamilyOption[]> {
  const { data } = await api.get('/branch-families');
  return data;
}

// ─── Analytics ───
export async function getSummary(): Promise<SummaryStats> {
  const { data } = await api.get('/analytics/summary');
  return data;
}

export async function getFullAnalytics(): Promise<FullAnalytics> {
  const { data } = await api.get('/analytics/full');
  return data;
}

export default api;
