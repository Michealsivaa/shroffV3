import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { UtilsService } from '../../services';

export const fetchBankDetails = createAsyncThunk(
  'bank/fetchBankDetails',
  async (api, { rejectWithValue }) => {
    try {
      let { company_id } = UtilsService.getParsedLocalStorage('user');
      const { Results } = await api.getCompanyBankDetails({ company_id });
      return Results || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const bankSlice = createSlice({
  name: 'bank',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {
    updateData: (state, action) => {
      // const { id, updatedData } = action.payload;
      // const index = state.data.findIndex((item) => item.id === id);

      // if (index !== -1) {
      //   state.data[index] = { ...state.data[index], ...updatedData };
      // } else {
      //   state.data.push({ id, ...updatedData });
      // }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBankDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBankDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchBankDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice = {
  reducer: bankSlice.reducer,
  actions: { fetchBankDetails, ...bankSlice.actions }
}

export default slice;