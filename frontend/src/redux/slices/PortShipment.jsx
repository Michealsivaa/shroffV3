import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchPortShipment = createAsyncThunk(
  'portShipment/fetchPortShipment',
  async (api, { rejectWithValue }) => {
    try {
      const { PortShipments } = await api.getPortShipmentList();
      return PortShipments || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const portShipmentSlice = createSlice({
  name: 'portShipment',
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortShipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPortShipment.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload || [];
      })
      .addCase(fetchPortShipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

const slice={
  reducer: portShipmentSlice.reducer,
  actions: fetchPortShipment
}

export default slice;