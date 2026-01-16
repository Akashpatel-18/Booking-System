import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { register } from '../redux/slices/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const schema = z.object({
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;

const SignUp = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { loading, error, user } = useSelector((state: RootState) => state.auth);

    const { register: registerField, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    useEffect(() => {
        if (user) {
            navigate('/bookings');
        }
    }, [user, navigate]);

    const onSubmit = (data: FormData) => {
        dispatch(register(data)).then((res) => {
            if (res.meta.requestStatus === 'fulfilled') {
                toast.success('Registration successful! Please check your email to verify your account.');
                reset();
            } else if (res.meta.requestStatus === 'rejected') {
                toast.error(res.payload as string || 'Registration failed');
            }
        });
    };

    return (
        <div className="flex items-center justify-center p-4">
            <div className="max-w-md w-full border border-gray-300 p-8 rounded">
                <h2 className="text-xl font-bold mb-6">Sign Up</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm mb-1">First Name</label>
                        <input
                            {...registerField('firstName')}
                            type="text"
                            className="w-full border border-gray-300 p-2 rounded"
                        />
                        {errors.firstName && <p className="text-red-500 text-xs">{errors.firstName.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Last Name</label>
                        <input
                            {...registerField('lastName')}
                            type="text"
                            className="w-full border border-gray-300 p-2 rounded"
                        />
                        {errors.lastName && <p className="text-red-500 text-xs">{errors.lastName.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Email</label>
                        <input
                            {...registerField('email')}
                            type="email"
                            className="w-full border border-gray-300 p-2 rounded"
                        />
                        {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Password</label>
                        <input
                            {...registerField('password')}
                            type="password"
                            className="w-full border border-gray-300 p-2 rounded"
                        />
                        {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
                    </div>

                    {error && <div className="text-red-500 text-sm">{error}</div>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {loading ? 'Processing...' : 'Register'}
                    </button>
                    <div className="text-center text-sm mt-4">
                        <Link to="/login" className="text-blue-600 hover:underline">
                            Already have an account? Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignUp;
