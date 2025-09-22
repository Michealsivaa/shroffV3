import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchPackagingMaster = createAsyncThunk(
  'packagingMaster/fetchPackagingMaster',
  async (api, { rejectWithValue }) => {
    try {
      const { data } = await api.getPackagingMasterList();
      return data || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const fetchPackagingMasterSlice = createSlice({
  name: 'packingMaster',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPackagingMaster.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPackagingMaster.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchPackagingMaster.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: fetchPackagingMasterSlice.reducer,
  actions: fetchPackagingMaster
}

export default slice;
