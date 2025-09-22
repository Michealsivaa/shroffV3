import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchLcReportMaster = createAsyncThunk(
  'lcReport/fetchLcReportMaster',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getLcTRportMasters();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const lcReportSlice = createSlice({
  name: 'lcReport',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLcReportMaster.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLcReportMaster.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchLcReportMaster.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer:lcReportSlice.reducer,
  actions:fetchLcReportMaster
}

export default slice;