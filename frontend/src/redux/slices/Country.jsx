import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchCountry = createAsyncThunk(
  'country/fetchCountry',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getMasterCountry();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const countrySlice = createSlice({
  name: 'country',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountry.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCountry.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchCountry.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: countrySlice.reducer,
  actions: fetchCountry
}

export default slice;
