import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { login } from '../redux/slices/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const schema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

const Login = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { loading, error, user } = useSelector((state: RootState) => state.auth);

    const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    useEffect(() => {
        if (user) {
            navigate('/bookings');
        }
    }, [user, navigate]);

    const onSubmit = (data: FormData) => {
        dispatch(login(data)).then((res) => {
            if (res.meta.requestStatus === 'fulfilled') {
                toast.success('Login successful!');
            } else if (res.meta.requestStatus === 'rejected') {
                toast.error(res.payload as string || 'Login failed');
            }
        });
    };

    return (
        <div className="flex items-center justify-center p-4">
            <div className="max-w-md w-full border border-gray-300 p-8 rounded">
                <h2 className="text-xl font-bold mb-6">Login</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm mb-1">Email</label>
                        <input
                            {...register('email')}
                            type="email"
                            className="w-full border border-gray-300 p-2 rounded"
                        />
                        {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Password</label>
                        <input
                            {...register('password')}
                            type="password"
                            className="w-full border border-gray-300 p-2 rounded"
                        />
                        {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {loading ? 'Processing...' : 'Login'}
                    </button>
                    <div className="text-center text-sm mt-4">
                        <Link to="/signup" className="text-blue-600 hover:underline">
                            Don't have an account? Sign up
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
