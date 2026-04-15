import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus } from 'lucide-react';

const schema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase, and number'),
});

const Register = () => {
    const { register: registerUser } = useAuth();
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data) => {
        // Force role to user for general signups
        const success = await registerUser({ ...data, role: 'user' });
        if (success) {
            navigate('/dashboard');
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="glass-card auth-card animate-fade-in">
                <div className="auth-header">
                    <h1>Create Account</h1>
                    <p>Join PrimeTrade AI today</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            {...register('name')}
                            type="text"
                            className="form-input"
                            placeholder="John Doe"
                        />
                        {errors.name && <div className="error-text">{errors.name.message}</div>}
                    </div>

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
                        {isSubmitting ? 'Creating...' : <><UserPlus size={18} /> Register</>}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
