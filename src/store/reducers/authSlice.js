import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  token: null,
  userId: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { token, userId } = action.payload;
      state.token = token;
      state.userId = userId;
      localStorage.setItem('token', token); 
    },
    clearCredentials: (state) => {
      state.token = null;
      state.userId = null;
      localStorage.removeItem('token'); 
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setCredentials, clearCredentials, setLoading, setError } = authSlice.actions;

export default authSlice.reducer;