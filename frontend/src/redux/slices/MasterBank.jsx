import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchMasterBank = createAsyncThunk(
  'masterBank/fetchMasterBank',
  async (api, { rejectWithValue }) => {
    try {
      const { Results } = await api.getMasterBank();
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const masterBankSlice = createSlice({
  name: 'masterBank',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMasterBank.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMasterBank.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchMasterBank.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer:masterBankSlice.reducer,
  actions:fetchMasterBank
}

export default slice;