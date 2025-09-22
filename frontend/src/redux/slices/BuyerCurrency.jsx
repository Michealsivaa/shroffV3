import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchBuyerCurrency = createAsyncThunk(
  'buyerCurrency/fetchBuyerCurrency',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getBuyerCurrencyList();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const buyerCurrencySlice = createSlice({
  name: 'buyerCurrency',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBuyerCurrency.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBuyerCurrency.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchBuyerCurrency.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: buyerCurrencySlice.reducer,
  actions: fetchBuyerCurrency
}

export default slice;
