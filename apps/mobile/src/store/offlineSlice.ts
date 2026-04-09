import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OfflineState {
  isOffline: boolean;
  pendingSyncCount: number;
}

const initialState: OfflineState = {
  isOffline: false,
  pendingSyncCount: 0,
};

const offlineSlice = createSlice({
  name: 'offline',
  initialState,
  reducers: {
    setOfflineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    setPendingSyncCount: (state, action: PayloadAction<number>) => {
      state.pendingSyncCount = action.payload;
    },
    incrementSyncCount: (state) => {
      state.pendingSyncCount += 1;
    },
    decrementSyncCount: (state) => {
      state.pendingSyncCount = Math.max(0, state.pendingSyncCount - 1);
    },
  },
});

export const { setOfflineStatus, setPendingSyncCount, incrementSyncCount, decrementSyncCount } = offlineSlice.actions;
export default offlineSlice.reducer;
