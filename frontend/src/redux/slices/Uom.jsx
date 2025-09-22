import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchUom = createAsyncThunk(
  'uom/fetchUom',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getUomList();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const uomSlice = createSlice({
  name: 'uom',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUom.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchUom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: uomSlice.reducer,
  actions: fetchUom
}

export default slice;
