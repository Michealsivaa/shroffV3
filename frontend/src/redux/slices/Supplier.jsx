import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchSupplier = createAsyncThunk(
  'supplier/fetchSupplier',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getSupplierList();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const supplierSlice = createSlice({
  name: 'supplier',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSupplier.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSupplier.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchSupplier.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: supplierSlice.reducer,
  actions: fetchSupplier
}

export default slice;
