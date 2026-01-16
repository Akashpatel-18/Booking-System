import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';

const VerifyEmail = () => {
    const { token } = useParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');
    const hasCalled = useRef(false);

    useEffect(() => {
        const verifyToken = async () => {
            if (hasCalled.current) return;
            hasCalled.current = true;

            try {
                const response = await api.get(`/auth/verify/${token}`);
                setStatus('success');
                setMessage(response.data.message);
            } catch (error: any) {
                setStatus('error');
                setMessage(error.response?.data?.message || 'Verification failed');
            }
        };
        if (token) verifyToken();
    }, [token]);

    return (
        <div className="flex items-center justify-center p-4">
            <div className="max-w-md w-full border border-gray-300 p-8 rounded text-center">
                <h2 className="text-xl font-bold mb-4">Email Verification</h2>
                <div className="mt-4">
                    {status === 'loading' && <p>Verifying your email...</p>}
                    {status === 'success' && (
                        <div>
                            <p className="text-green-600 mb-4">{message}</p>
                            <Link to="/login" className="text-blue-600 hover:underline">
                                Go to login
                            </Link>
                        </div>
                    )}
                    {status === 'error' && (
                        <div>
                            <p className="text-red-600 mb-4">{message}</p>
                            <Link to="/signup" className="text-blue-600 hover:underline">
                                Back to sign up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
