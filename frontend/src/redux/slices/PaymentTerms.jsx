import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchPaymentTerms = createAsyncThunk(
  'paymentTerms/fetchPaymentTerms',
  async (api, { rejectWithValue }) => {
    try {
      const { payment_terms } = await api.getPaymentTermsList();
      return payment_terms || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const paymentTermsSlice = createSlice({
  name: 'paymentTerms',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentTerms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentTerms.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchPaymentTerms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: paymentTermsSlice.reducer,
  actions: fetchPaymentTerms
}

export default slice;
