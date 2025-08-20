import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUrl } from '../../config';

export interface AnalyticsData {
  revenue_metrics: {
    total_revenue: number;
    monthly_revenue: number;
    revenue_growth: number;
  };
  sales_pipeline: {
    total_opportunities: number;
    qualified_leads: number;
    conversion_rate: number;
    average_deal_size: number;
  };
  performance_metrics: {
    sales_targets_met: number;
    top_performers: Array<{
      user_id: number;
      name: string;
      performance_score: number;
    }>;
  };
  trend_data: Array<{
    date: string;
    revenue: number;
    opportunities: number;
    conversions: number;
  }>;
}

interface AnalyticsState {
  data: AnalyticsData | null;
  loading: boolean;
  error: string | null;
  dateRange: {
    start: string;
    end: string;
  };
}

const initialState: AnalyticsState = {
  data: null,
  loading: false,
  error: null,
  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  },
};

// Async thunks
export const fetchAnalytics = createAsyncThunk<AnalyticsData, { start: string; end: string } | undefined>(
  'analytics/fetchAnalytics',
  async (dateRange) => {
    const params = new URLSearchParams();
    if (dateRange?.start) params.append('start_date', dateRange.start);
    if (dateRange?.end) params.append('end_date', dateRange.end);
    const qs = params.toString();
  const response = await fetch(apiUrl(`/sales/analytics/${qs ? `?${qs}` : ''}`));
    if (!response.ok) {
      throw new Error('Failed to fetch analytics');
    }
    return response.json();
  }
);

export const fetchRevenueTrends = createAsyncThunk<Array<{ date: string; revenue: number; opportunities: number; conversions: number }>, string | undefined>(
  'analytics/fetchRevenueTrends',
  async (period = '30d') => {
  const response = await fetch(apiUrl(`/sales/analytics/revenue-trends/?period=${period}`));
    if (!response.ok) {
      throw new Error('Failed to fetch revenue trends');
    }
    return response.json();
  }
);

export const fetchPerformanceMetrics = createAsyncThunk<AnalyticsData['performance_metrics']>(
  'analytics/fetchPerformanceMetrics',
  async () => {
  const response = await fetch(apiUrl('/sales/analytics/performance/'));
    if (!response.ok) {
      throw new Error('Failed to fetch performance metrics');
    }
    return response.json();
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setDateRange: (state, action: PayloadAction<{ start: string; end: string }>) => {
      state.dateRange = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action: PayloadAction<AnalyticsData>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch analytics';
      })
      .addCase(fetchRevenueTrends.fulfilled, (state, action: PayloadAction<Array<{ date: string; revenue: number; opportunities: number; conversions: number }>>) => {
        if (state.data) {
          state.data.trend_data = action.payload;
        }
      })
      .addCase(fetchPerformanceMetrics.fulfilled, (state, action: PayloadAction<AnalyticsData['performance_metrics']>) => {
        if (state.data) {
          state.data.performance_metrics = action.payload;
        }
      });
  },
});

export const { setDateRange, clearError } = analyticsSlice.actions;
export default analyticsSlice.reducer;
