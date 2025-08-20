import { configureStore } from '@reduxjs/toolkit';
import userSlice from './slices/userSlice';
import opportunitySlice from './slices/opportunitySlice';
import analyticsSlice from './slices/analyticsSlice';
// Workflows and approvals temporarily disabled
// import workflowSlice from './slices/workflowSlice';
// import approvalSlice from './slices/approvalSlice';

export const store = configureStore({
  reducer: {
    users: userSlice,
    opportunities: opportunitySlice,
    analytics: analyticsSlice,
  // workflows: workflowSlice,
  // approvals: approvalSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
