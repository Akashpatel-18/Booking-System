import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { createBooking, resetBookingState, type BookingState } from '../redux/slices/bookingSlice';
import { logout } from '../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const schema = z.object({
    customerName: z.string().min(2, 'Customer name is required'),
    customerEmail: z.string().email('Invalid email address'),
    bookingDate: z.string().min(1, 'Booking date is required'),
    bookingType: z.enum(['Full Day', 'Half Day', 'Custom']),
    bookingSlot: z.enum(['First Half', 'Second Half']).optional(),
    startTimeStr: z.string().optional(),
    endTimeStr: z.string().optional(),
}).refine((data) => {
    if (data.bookingType === 'Half Day' && !data.bookingSlot) return false;
    if (data.bookingType === 'Custom' && (!data.startTimeStr || !data.endTimeStr)) return false;
    return true;
}, {
    message: "Required fields missing for selected booking type",
    path: ["bookingType"]
});

type FormData = z.infer<typeof schema>;

const BookingForm = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const { loading, error, success } = useSelector((state: RootState) => state.bookings as BookingState);

    const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            bookingType: 'Full Day'
        }
    });

    const bookingType = useWatch({ control, name: 'bookingType' });

    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    useEffect(() => {
        if (success) {
            toast.success('Booking created successfully!');
            dispatch(resetBookingState());
            reset();
        }
    }, [success, dispatch, reset]);

    const onSubmit = (data: FormData) => {
        const payload: any = {
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            bookingDate: data.bookingDate,
            bookingType: data.bookingType,
            bookingSlot: data.bookingSlot,
        };

        if (data.bookingType === 'Custom') {
            payload.bookingTime = {
                from: data.startTimeStr,
                to: data.endTimeStr
            };
        }

        dispatch(createBooking(payload));
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <div className="p-4 max-w-xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">New Booking</h2>
                <button
                    onClick={handleLogout}
                    className="text-sm text-red-600 hover:underline"
                >
                    Logout
                </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 border border-gray-300 p-6 rounded">
                <div>
                    <label className="block text-sm font-medium mb-1">Customer Name</label>
                    <input
                        {...register('customerName')}
                        type="text"
                        className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                        placeholder="John Doe"
                    />
                    {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Customer Email</label>
                    <input
                        {...register('customerEmail')}
                        type="email"
                        className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                        placeholder="john@example.com"
                    />
                    {errors.customerEmail && <p className="text-red-500 text-xs mt-1">{errors.customerEmail.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Booking Date</label>
                    <input
                        {...register('bookingDate')}
                        type="date"
                        className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                    />
                    {errors.bookingDate && <p className="text-red-500 text-xs mt-1">{errors.bookingDate.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Booking Type</label>
                    <select
                        {...register('bookingType')}
                        className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                    >
                        <option value="Full Day">Full Day</option>
                        <option value="Half Day">Half Day</option>
                        <option value="Custom">Custom</option>
                    </select>
                </div>

                {bookingType === 'Half Day' && (
                    <div className="pt-2">
                        <label className="block text-sm font-medium mb-1">Booking Slot</label>
                        <select
                            {...register('bookingSlot')}
                            className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="">Select Slot</option>
                            <option value="First Half">First Half</option>
                            <option value="Second Half">Second Half</option>
                        </select>
                        {errors.bookingSlot && <p className="text-red-500 text-xs mt-1">Slot is required</p>}
                    </div>
                )}

                {bookingType === 'Custom' && (
                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                            <label className="block text-sm font-medium mb-1">Start Time</label>
                            <input
                                {...register('startTimeStr')}
                                type="time"
                                className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">End Time</label>
                            <input
                                {...register('endTimeStr')}
                                type="time"
                                className="w-full border border-gray-300 p-2 rounded focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        {(errors.startTimeStr || errors.endTimeStr) && <p className="text-red-500 text-xs mt-1 col-span-2">Times are required</p>}
                    </div>
                )}

                {error && <div className="text-red-500 text-sm p-2 border border-red-200 bg-red-50 rounded">{error}</div>}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-gray-400 font-medium"
                >
                    {loading ? 'Submitting...' : 'Create Booking'}
                </button>
            </form>
        </div>
    );
};

export default BookingForm;
