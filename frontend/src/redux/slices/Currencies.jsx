import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchCurrency = createAsyncThunk(
  'uom/fetchCurrency',
  async (api, { rejectWithValue }) => {
    try {
      const { currencies } = await api.getCurrencyList();
      return currencies || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const taxSlice = createSlice({
  name: 'currency',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrency.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrency.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchCurrency.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: taxSlice.reducer,
  actions: fetchCurrency
}

export default slice;
