import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type AppRole = 'FARMER' | 'OPERATOR' | 'TRADER' | 'TRANSPORTER' | 'PROCESSOR' | 'RETAILER' | 'QC_INSPECTOR' | 'GOVERNMENT';

interface UserProfile {
  phone?: string;
  name?: string;
  entity_id?: string;
  license_id?: string;
  district?: string;
  mandi_name?: string;
  vehicle_number?: string;
  fssai_number?: string;
  gst_number?: string;
  trust_score?: number;
}

interface AuthState {
  token: string | null;
  role: AppRole | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  token: null,
  role: null,
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; role: AppRole; user: UserProfile }>
    ) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.token = null;
      state.role = null;
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
