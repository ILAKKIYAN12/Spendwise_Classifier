    import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
  role: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Payload shape: { userId, role, token, currencyPreference }
    loginSuccess: (state, action) => {
      const { userId, role, token, currencyPreference } = action.payload;

      state.user = {
        userId,
        role,
        currencyPreference,
      };
      state.token = token;
      state.role = role;
      state.isAuthenticated = true;
    },

    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;