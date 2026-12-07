import { apiClient } from "./client";

export type CampaignStatus = "active" | "paused" | "expired" | "unverified";

export interface IJobBinding {
  jobPostId:
    | string
    | { _id: string; title?: string; jobStatus?: string; isActive?: boolean };
  isActive: boolean;
  generatedUrl: string;
  deactivatedAt?: string | null;
  impressionsCount?: number;
  signupsCount?: number;
  applicationsCount?: number;
  conversionRate?: number;
}

export interface Campaign {
  id: string;
  campaignCode: string;
  name: string;
  platform: string;
  status: CampaignStatus;
  patterns: string[];
  jobBindings: IJobBinding[];
  companyId?: string;
  startDate: string;
  endDate?: string;
  impressionsCount: number;
  leadsCount: number;
  applicationsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformSetting {
  id: string;
  platform: string;
  displayName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GlobalDashboardSummary {
  totalCampaigns: number;
  activeCampaigns: number;
  totalImpressions: number;
  totalLeads: number;
  totalApplications: number;
  impressions?: number;
  leads?: number;
  applications?: number;
  conversionRate?: number;
  overallConversionRate?: number;
  platforms?: Array<{
    platform: string;
    displayName?: string;
    isActive: boolean;
    campaignsCount: number;
    impressionsCount: number;
    leadsCount?: number;
    applicationsCount?: number;
  }>;
  platformBreakdown: Array<{
    platform: string;
    displayName?: string;
    isActive?: boolean;
    campaignsCount: number;
    impressionsCount: number;
    leadsCount: number;
    applicationsCount: number;
  }>;
}

export interface CampaignAnalytics {
  campaignId: string;
  campaignCode: string;
  name?: string;
  platform: string;
  status?: CampaignStatus;
  impressions: number;
  totalImpressions?: number;
  applyClicks?: number;
  totalApplyClicks?: number;
  leads: number;
  totalLeads?: number;
  applications: number;
  totalApplications?: number;
  conversionRate?: number;
  leadConversionRate: number;
  applicationConversionRate: number;
  activeJobBindings?: number;
  funnel?: Array<{
    stage: string;
    count: number;
    conversionRate: number;
    dropoffRate?: number;
    dropoffCount?: number;
    dropoffLabel?: string;
  }>;
  dailyFunnelTrends?: Array<{
    date: string;
    impressions: number;
    clicks?: number;
    leads: number;
    applications: number;
    jobViews?: number;
  }>;
  timeseries?: Array<{
    date: string;
    impressions: number;
    clicks?: number;
    leads: number;
    applications: number;
    jobViews?: number;
  }>;
}

export interface CreateCampaignDTO {
  name: string;
  platform: string;
  campaignCode?: string;
  jobPostIds?: string[];
  patterns?: string[];
  startDate?: string;
  endDate?: string;
}

export interface UpdateCampaignDTO {
  name?: string;
  status?: CampaignStatus;
  patterns?: string[];
  endDate?: string;
}

export interface BindJobDTO {
  jobPostId: string;
  isActive?: boolean;
  customBaseUrl?: string;
}

export interface GenerateLinkDTO {
  platform: string;
  campaignCode: string;
  jobId: string;
  baseUrl?: string;
  utmMedium?: string;
  utmContent?: string;
}

const buildApplicantsQuery = (
  filters?: IAttributedApplicantsFilters,
  includePagination: boolean = true,
): string => {
  const params = new URLSearchParams();
  if (includePagination) {
    if (filters?.page) params.set("page", String(filters.page));
    if (filters?.limit) params.set("limit", String(filters.limit));
  }
  if (filters?.campaignCode && filters.campaignCode !== "all")
    params.set("campaignCode", filters.campaignCode);
  if (filters?.platform && filters.platform !== "all")
    params.set("platform", filters.platform);
  if (filters?.jobPostId && filters.jobPostId !== "all")
    params.set("jobPostId", filters.jobPostId);
  if (filters?.status && filters.status !== "all")
    params.set("status", filters.status);
  if (filters?.search) params.set("search", filters.search);
  if (filters?.startDate) params.set("startDate", filters.startDate);
  if (filters?.endDate) params.set("endDate", filters.endDate);
  if (filters?.uniqueCandidates !== undefined)
    params.set("uniqueCandidates", String(filters.uniqueCandidates));
  return params.toString() ? `?${params.toString()}` : "";
};

export const campaignsApi = {
  getSummary: async (): Promise<GlobalDashboardSummary> => {
    const res = await apiClient<{
      success: boolean;
      data: GlobalDashboardSummary;
    }>("/api/v2/campaigns/admin/dashboard/summary");
    return res.data;
  },

  listPlatforms: async (): Promise<PlatformSetting[]> => {
    const res = await apiClient<{ success: boolean; data: PlatformSetting[] }>(
      "/api/v2/campaigns/admin/platforms",
    );
    return res.data;
  },

  togglePlatform: async (platform: string): Promise<PlatformSetting> => {
    const res = await apiClient<{ success: boolean; data: PlatformSetting }>(
      `/api/v2/campaigns/admin/platforms/${platform}/toggle`,
      { method: "PUT" },
    );
    return res.data;
  },

  createPlatform: async (
    platform: string,
    displayName?: string,
  ): Promise<PlatformSetting> => {
    const res = await apiClient<{ success: boolean; data: PlatformSetting }>(
      "/api/v2/campaigns/admin/platforms",
      {
        method: "POST",
        body: JSON.stringify({ platform, displayName }),
      },
    );
    return res.data;
  },

  listCampaigns: async (params?: {
    page?: number;
    limit?: number;
    platform?: string;
    status?: string;
    search?: string;
  }): Promise<{
    items: Campaign[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.platform && params.platform !== "all")
      query.set("platform", params.platform);
    if (params?.status && params.status !== "all")
      query.set("status", params.status);
    if (params?.search) query.set("search", params.search);

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await apiClient<{
      success: boolean;
      data: {
        items: Campaign[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    }>(`/api/v2/campaigns/admin${queryString}`);
    return res.data;
  },

  getCampaign: async (id: string): Promise<Campaign> => {
    const res = await apiClient<{ success: boolean; data: Campaign }>(
      `/api/v2/campaigns/admin/${id}`,
    );
    return res.data;
  },

  createCampaign: async (payload: CreateCampaignDTO): Promise<Campaign> => {
    const res = await apiClient<{ success: boolean; data: Campaign }>(
      "/api/v2/campaigns/admin",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  updateCampaign: async (
    id: string,
    payload: UpdateCampaignDTO,
  ): Promise<Campaign> => {
    const res = await apiClient<{ success: boolean; data: Campaign }>(
      `/api/v2/campaigns/admin/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  bindJob: async (
    campaignId: string,
    payload: BindJobDTO,
  ): Promise<Campaign> => {
    const res = await apiClient<{ success: boolean; data: Campaign }>(
      `/api/v2/campaigns/admin/${campaignId}/bind-job`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  toggleJobBinding: async (
    campaignId: string,
    jobId: string,
  ): Promise<{ jobPostId: string; isActive: boolean }> => {
    const res = await apiClient<{
      success: boolean;
      data: { jobPostId: string; isActive: boolean };
    }>(`/api/v2/campaigns/admin/${campaignId}/jobs/${jobId}/toggle`, {
      method: "PATCH",
    });
    return res.data;
  },

  generateTrackingLink: async (
    payload: GenerateLinkDTO,
  ): Promise<{
    trackingUrl: string;
    platform: string;
    campaignCode: string;
    jobId: string;
  }> => {
    const res = await apiClient<{
      success: boolean;
      data: {
        trackingUrl: string;
        platform: string;
        campaignCode: string;
        jobId: string;
      };
    }>("/api/v2/campaigns/admin/generate-link", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  getCampaignAnalytics: async (
    campaignId: string,
  ): Promise<CampaignAnalytics> => {
    const res = await apiClient<{ success: boolean; data: CampaignAnalytics }>(
      `/api/v2/campaigns/admin/${campaignId}/analytics`,
    );
    return res.data;
  },

  getAnalyticsOverview: async (
    filters?: IAnalyticsOverviewFilters,
  ): Promise<IGlobalAnalyticsOverviewResponse> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.set("startDate", filters.startDate);
    if (filters?.endDate) params.set("endDate", filters.endDate);
    if (filters?.platform && filters.platform !== "all")
      params.set("platform", filters.platform);
    if (filters?.status && filters.status !== "all")
      params.set("status", filters.status);
    if (filters?.jobPostId && filters.jobPostId !== "all")
      params.set("jobPostId", filters.jobPostId);
    if (filters?.campaignCode && filters.campaignCode !== "all")
      params.set("campaignCode", filters.campaignCode);
    if (filters?.campaignId && filters.campaignId !== "all")
      params.set("campaignId", filters.campaignId);

    const query = params.toString() ? `?${params.toString()}` : "";
    const res = await apiClient<{
      success: boolean;
      data: IGlobalAnalyticsOverviewResponse;
    }>(`/api/v2/campaigns/admin/analytics/overview${query}`);
    return res.data;
  },

  getAttributedApplicants: async (
    filters?: IAttributedApplicantsFilters,
  ): Promise<IAttributedApplicantsResponse> => {
    const query = buildApplicantsQuery(filters, true);
    const res = await apiClient<{
      success: boolean;
      data: IAttributedApplicantsResponse;
    }>(`/api/v2/campaigns/admin/applicants${query}`);
    return res.data;
  },

  exportAttributedApplicants: async (
    filters?: IAttributedApplicantsFilters,
  ): Promise<IAttributedApplicantsExportResponse> => {
    const query = buildApplicantsQuery(filters, false);
    const res = await apiClient<{
      success: boolean;
      data: IAttributedApplicantsExportResponse;
    }>(`/api/v2/campaigns/admin/applicants/export${query}`);
    return res.data;
  },
};

export interface IFunnelDropoffStage {
  stage: string;
  count: number;
  conversionRate: number;
  dropoffRate: number;
  dropoffCount?: number;
  dropoffLabel?: string;
}

export interface IGlobalAnalyticsOverviewResponse {
  kpis: {
    totalImpressions: number;
    totalJobViews: number;
    totalLeads: number;
    totalApplications: number;
    totalApplyClicks?: number;
    blendedConversionRate: number;
    activeCampaignsCount: number;
  };
  timeseries: Array<{
    date: string;
    impressions: number;
    clicks?: number;
    views: number;
    leads: number;
    applications: number;
  }>;
  funnel: IFunnelDropoffStage[];
  platformBreakdown: Array<{
    platform: string;
    displayName: string;
    campaignsCount: number;
    impressions: number;
    clicks?: number;
    leads: number;
    applications: number;
    conversionRate: number;
  }>;
  topRequisitions: Array<{
    jobPostId: string;
    title: string;
    campaignNames?: string[];
    campaignCodes?: string[];
    platform?: string;
    impressions?: number;
    clicks?: number;
    signupsCount?: number;
    applicationsCount: number;
    conversionRate?: number;
  }>;
}

export interface IAnalyticsOverviewFilters {
  startDate?: string;
  endDate?: string;
  platform?: string;
  status?: string;
  jobPostId?: string;
  campaignCode?: string;
  campaignId?: string;
}

export interface IAttributedApplicantsFilters {
  page?: number;
  limit?: number;
  campaignCode?: string;
  platform?: string;
  jobPostId?: string;
  status?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  uniqueCandidates?: boolean;
}

export interface IAttributedApplicantItem {
  id: string;
  applicationId?: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  candidateCountryCode?: number;
  resumeUrl?: string;
  hasResume?: boolean;
  stage?: string;
  skills: string[];
  jobTitle: string;
  jobPostId: string;
  applicationsCount?: number;
  appliedJobs?: string[];
  companyName?: string;
  campaignCode?: string;
  campaignName?: string;
  platform?: string;
  status: string;
  appliedVia: string;
  appliedAt: string;
}

export interface IAttributedApplicantsResponse {
  applicants: IAttributedApplicantItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    totalAttributed: number;
    fastTrackCount: number;
    standardCount: number;
  };
}

export interface IAttributedApplicantsExportResponse {
  applicants: IAttributedApplicantItem[];
  total: number;
  totalMatching?: number;
  truncated?: boolean;
}
