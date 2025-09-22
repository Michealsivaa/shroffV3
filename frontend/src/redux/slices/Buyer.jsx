import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchBuyers = createAsyncThunk(
  'buyer/fetchBuyers',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getBuyerList();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const buyerSlice = createSlice({
  name: 'buyer',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBuyers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBuyers.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchBuyers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer:buyerSlice.reducer,
  actions:fetchBuyers
}

export default slice;