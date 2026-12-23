import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // States for reactive updates
    const [role, setRole] = useState(null);
    const [username, setUsername] = useState('');

    useEffect(() => {
        // Har route change par localStorage se latest data uthayein
        const currentRole = localStorage.getItem('role');
        const currentName = localStorage.getItem('username');
        setRole(currentRole);
        setUsername(currentName);
    }, [location]); // location change hote hi trigger hoga

    const handleLogout = () => {
        localStorage.clear();
        setRole(null);
        navigate('/login');
    };

    return (
        <nav style={{ 
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
            padding: '15px 40px', backgroundColor: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            position: 'sticky', top: 0, zIndex: 1000 
        }}>
            {/* Logo - Admin ke liye Dashboard link, User ke liye Home */}
            <Link to={role === 'admin' ? "/AdminDashboard" : "/home"} style={{ 
                color: '#28a745', textDecoration: 'none', fontWeight: '800', 
                fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '5px' 
            }}>
                <span style={{ fontSize: '1.8rem' }}>🌿</span> EcoScan AI
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
                {role ? (
                    <>
                        {/* 1. Admin Links */}
                        {role === 'admin' ? (
                            <Link to="/AdminDashboard" style={{ color: '#333', textDecoration: 'none', fontWeight: '600' }}>
                                📊 Dashboard
                            </Link>
                        ) : (
                            /* 2. Public User Links */
                            <>
                                <Link to="/home" style={{ color: '#333', textDecoration: 'none', fontWeight: '600' }}>
                                    🏠 Home
                                </Link>
                                <Link to="/profile" style={{ color: '#333', textDecoration: 'none', fontWeight: '600' }}>
                                    👤 Profile
                                </Link>
                            </>
                        )}

                        <span style={{ color: '#555', fontWeight: '500' }}>
                            {role === 'admin' ? `🛠️ Admin: ${username}` : `Welcome, ${username}!`}
                        </span>

                        <button onClick={handleLogout} style={{ 
                            backgroundColor: '#dc3545', color: 'white', border: 'none', 
                            padding: '8px 16px', borderRadius: '20px', cursor: 'pointer',
                            fontWeight: '600', boxShadow: '0 2px 5px rgba(220, 53, 69, 0.3)'
                        }}>Logout</button>
                    </>
                ) : (
                    /* 3. Not Logged In Links */
                    <Link 
                        to={location.pathname === '/register' ? "/login" : "/register"} 
                        style={{ 
                            color: '#28a745', textDecoration: 'none', fontWeight: '600',
                            padding: '8px 20px', border: '2px solid #28a745', borderRadius: '20px'
                        }}
                    >
                        {location.pathname === '/register' ? "Login" : "Register"}
                    </Link>
                )}
            </div>
        </nav>
    );
};

export default Navbar;