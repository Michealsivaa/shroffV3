import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchPortDischarge = createAsyncThunk(
  'portDischarge/fetchPortDischarge',
  async (api, { rejectWithValue }) => {
    try {
      const { port_discharges } = await api.getPortDischargeList();
      return port_discharges || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const portDischargeSlice = createSlice({
  name: 'portDischarge',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortDischarge.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPortDischarge.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchPortDischarge.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: portDischargeSlice.reducer,
  actions: fetchPortDischarge
}

export default slice;
