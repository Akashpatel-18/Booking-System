export interface BookingState {
    bookings: any[];
    loading: boolean;
    error: string | null;
    success: boolean;
}

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../lib/api';

const initialState: BookingState = {
    bookings: [],
    loading: false,
    error: null,
    success: false,
};

export const createBooking = createAsyncThunk('bookings/create', async (bookingData: any, thunkAPI: any) => {
    try {
        const response = await api.post('/bookings', bookingData);
        return response.data;
    } catch (error: any) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || 'Booking failed');
    }
});

const bookingSlice = createSlice({
    name: 'bookings',
    initialState,
    reducers: {
        resetBookingState: (state) => {
            state.success = false;
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(createBooking.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(createBooking.fulfilled, (state) => {
                state.loading = false;
                state.success = true;
            })
            .addCase(createBooking.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { resetBookingState } = bookingSlice.actions;
export default bookingSlice.reducer;
