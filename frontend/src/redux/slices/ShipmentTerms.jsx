import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchShipmentTerms = createAsyncThunk(
  'shipmentTerms/fetchShipmentTerms',
  async (api, { rejectWithValue }) => {
    try {
      const { incoterms } = await api.getShipmentTermsList();
      return incoterms || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const shipmentTermsSlice = createSlice({
  name: 'shipmentTerms',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShipmentTerms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShipmentTerms.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchShipmentTerms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: shipmentTermsSlice.reducer,
  actions: fetchShipmentTerms
}

export default slice;