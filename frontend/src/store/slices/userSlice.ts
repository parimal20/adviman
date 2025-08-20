import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUrl } from '../../config';
import { apiFetch } from '../../services/auth';

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  manager_id?: number | null;
  app_access?: string[];
  role_id: number;
  role: {
    id: number;
    name: string;
    permissions: string[];
  };
  department: string;
  created_at: string;
  is_active: boolean;
}

interface UserState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  users: [],
  currentUser: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchUsers = createAsyncThunk<User[]>(
  'users/fetchUsers',
  async () => {
  const response = await apiFetch(apiUrl('/sales/users/'));
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    return response.json();
  }
);

export const createUser = createAsyncThunk<User, Partial<User>>(
  'users/createUser',
  async (userData) => {
  const response = await apiFetch(apiUrl('/sales/users/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      throw new Error('Failed to create user');
    }
    return response.json();
  }
);

export const updateUser = createAsyncThunk<User, { id: number } & Partial<User>>(
  'users/updateUser',
  async ({ id, ...userData }) => {
  const response = await apiFetch(apiUrl(`/sales/users/${id}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      throw new Error('Failed to update user');
    }
    return response.json();
  }
);

export const deleteUser = createAsyncThunk<number, number>(
  'users/deleteUser',
  async (id) => {
  const response = await apiFetch(apiUrl(`/sales/users/${id}`), { method: 'DELETE' });
    if (!response.ok) {
      throw new Error('Failed to delete user');
    }
    return id;
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch users';
      })
      .addCase(createUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.users.push(action.payload);
      })
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<User>) => {
        const index = state.users.findIndex(user => user.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })
      .addCase(deleteUser.fulfilled, (state, action: PayloadAction<number>) => {
        state.users = state.users.filter(user => user.id !== action.payload);
      });
  },
});

export const { setCurrentUser, clearError } = userSlice.actions;
export default userSlice.reducer;
