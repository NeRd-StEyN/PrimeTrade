import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, LayoutDashboard, Shield } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="brand">
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                    P
                </div>
                PrimeTrade AI
            </Link>

            <div className="nav-actions">
                {user ? (
                    <>
                        {user.role === 'admin' && (
                            <span className="badge badge-done" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Shield size={14} /> Admin
                            </span>
                        )}
                        <span style={{ color: 'var(--text-muted)' }}>{user.name}</span>
                        <button onClick={handleLogout} className="btn btn-secondary">
                            <LogOut size={16} /> Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-secondary">Login</Link>
                        <Link to="/register" className="btn btn-primary">Get Started</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
