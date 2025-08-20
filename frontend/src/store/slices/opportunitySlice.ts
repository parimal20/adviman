import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUrl } from '../../config';

export interface Opportunity {
  id: number;
  title: string;
  description: string;
  value: number;
  currency: string;
  stage: string;
  status: string;
  probability: number;
  assigned_to_id: number;
  assigned_to: {
    id: number;
    username: string;
    full_name: string;
  };
  company_id: number;
  company: {
    id: number;
    name: string;
  };
  expected_close_date: string;
  created_at: string;
  updated_at: string;
}

interface OpportunityState {
  opportunities: Opportunity[];
  currentOpportunity: Opportunity | null;
  loading: boolean;
  error: string | null;
  filters: {
    stage?: string;
    status?: string;
    assigned_to?: number;
  };
}

const initialState: OpportunityState = {
  opportunities: [],
  currentOpportunity: null,
  loading: false,
  error: null,
  filters: {},
};

// Async thunks
export const fetchOpportunities = createAsyncThunk<Opportunity[], { stage?: string; status?: string; assigned_to?: number } | undefined>(
  'opportunities/fetchOpportunities',
  async (filters) => {
    const params = new URLSearchParams();
    if (filters?.stage) params.append('stage', filters.stage);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.assigned_to) params.append('assigned_to', filters.assigned_to.toString());
    const qs = params.toString();
  const response = await fetch(apiUrl(`/sales/opportunities/${qs ? `?${qs}` : ''}`));
    if (!response.ok) {
      throw new Error('Failed to fetch opportunities');
    }
    return response.json();
  }
);

export const createOpportunity = createAsyncThunk<Opportunity, Partial<Opportunity>>(
  'opportunities/createOpportunity',
  async (opportunityData) => {
  const response = await fetch(apiUrl('/sales/opportunities/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opportunityData),
    });
    if (!response.ok) {
      throw new Error('Failed to create opportunity');
    }
    return response.json();
  }
);

export const updateOpportunity = createAsyncThunk<Opportunity, { id: number } & Partial<Opportunity>>(
  'opportunities/updateOpportunity',
  async ({ id, ...opportunityData }) => {
  const response = await fetch(apiUrl(`/sales/opportunities/${id}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opportunityData),
    });
    if (!response.ok) {
      throw new Error('Failed to update opportunity');
    }
    return response.json();
  }
);

export const deleteOpportunity = createAsyncThunk<number, number>(
  'opportunities/deleteOpportunity',
  async (id) => {
  const response = await fetch(apiUrl(`/sales/opportunities/${id}`), { method: 'DELETE' });
    if (!response.ok) {
      throw new Error('Failed to delete opportunity');
    }
    return id;
  }
);

const opportunitySlice = createSlice({
  name: 'opportunities',
  initialState,
  reducers: {
    setCurrentOpportunity: (state, action: PayloadAction<Opportunity>) => {
      state.currentOpportunity = action.payload;
    },
    setFilters: (state, action: PayloadAction<{ stage?: string; status?: string; assigned_to?: number }>) => {
      state.filters = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOpportunities.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOpportunities.fulfilled, (state, action: PayloadAction<Opportunity[]>) => {
        state.loading = false;
        state.opportunities = action.payload;
      })
      .addCase(fetchOpportunities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch opportunities';
      })
      .addCase(createOpportunity.fulfilled, (state, action: PayloadAction<Opportunity>) => {
        state.opportunities.push(action.payload);
      })
      .addCase(updateOpportunity.fulfilled, (state, action: PayloadAction<Opportunity>) => {
        const index = state.opportunities.findIndex(opp => opp.id === action.payload.id);
        if (index !== -1) {
          state.opportunities[index] = action.payload;
        }
      })
      .addCase(deleteOpportunity.fulfilled, (state, action: PayloadAction<number>) => {
        state.opportunities = state.opportunities.filter(opp => opp.id !== action.payload);
      });
  },
});

export const { setCurrentOpportunity, setFilters, clearError } = opportunitySlice.actions;
export default opportunitySlice.reducer;
