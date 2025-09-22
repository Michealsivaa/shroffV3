import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchState = createAsyncThunk(
  'states/fetchState',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getMasterState();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const stateSlice = createSlice({
  name: 'states',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchState.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchState.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchState.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: stateSlice.reducer,
  actions: fetchState
}

export default slice;
