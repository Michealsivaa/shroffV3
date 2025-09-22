import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchTax = createAsyncThunk(
  'uom/fetchTax',
  async (api, { rejectWithValue }) => {
    try {
      const { taxes } = await api.getTaxList();
      return taxes || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const taxSlice = createSlice({
  name: 'tax',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTax.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTax.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchTax.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: taxSlice.reducer,
  actions: fetchTax
}

export default slice;
