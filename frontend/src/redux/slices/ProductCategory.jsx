import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchProductCategory = createAsyncThunk(
  'productCategory/fetchProductCategory',
  async (api, { rejectWithValue }) => {
    try {
      const { categories } = await api.masterProductCategoryList();
      return categories || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const uomCategorySlice = createSlice({
  name: 'productCategory',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {

  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchProductCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice = {
  reducer: uomCategorySlice.reducer,
  actions: fetchProductCategory
}

export default slice;
