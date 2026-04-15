import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn } from 'lucide-react';

const schema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/dashboard';

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data) => {
        const success = await login(data);
        if (success) {
            navigate(from, { replace: true });
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="glass-card auth-card animate-fade-in">
                <div className="auth-header">
                    <h1>Welcome Back</h1>
                    <p>Sign in to access your dashboard</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            {...register('email')}
                            type="email"
                            className="form-input"
                            placeholder="name@example.com"
                        />
                        {errors.email && <div className="error-text">{errors.email.message}</div>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            {...register('password')}
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                        />
                        {errors.password && <div className="error-text">{errors.password.message}</div>}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: 10 }}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Signing in...' : <><LogIn size={18} /> Sign In</>}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Don't have an account? <Link to="/register">Create one now</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
