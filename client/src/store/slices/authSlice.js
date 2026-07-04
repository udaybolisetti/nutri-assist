import { createSlice } from '@reduxjs/toolkit';

// Load persisted auth state from localStorage
const persistedUser = localStorage.getItem('nutri-user');
const persistedToken = localStorage.getItem('nutri-token');

const initialState = {
  user: persistedUser ? JSON.parse(persistedUser) : null,
  accessToken: persistedToken || null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, accessToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.error = null;
      // Persist to localStorage
      localStorage.setItem('nutri-user', JSON.stringify(user));
      localStorage.setItem('nutri-token', accessToken);
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('nutri-user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.error = null;
      localStorage.removeItem('nutri-user');
      localStorage.removeItem('nutri-token');
    },
    setLoading: (state, action) => { state.loading = action.payload; },
    setError: (state, action) => { state.error = action.payload; },
    clearError: (state) => { state.error = null; },
  },
});

export const { setCredentials, updateUser, logout, setLoading, setError, clearError } = authSlice.actions;

// Selectors
export const selectCurrentUser = (state) => state.auth.user;
export const selectAccessToken = (state) => state.auth.accessToken;
export const selectIsAuthenticated = (state) => !!state.auth.user;
export const selectUserRole = (state) => state.auth.user?.role;

export default authSlice.reducer;
