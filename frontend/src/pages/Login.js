import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import base_url from '../apiConfig';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loginType, setLoginType] = useState('public'); // Default: Public
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        // --- 1. Admin Login 
        if (loginType === 'admin') {
            try {
                // Admin login ke liye naya endpoint
                const response = await axios.post(`${base_url}/api/admin/login`, {
                    username: formData.email, // Backend 'username' 
                    password: formData.password
                });

                // Admin details saving
                localStorage.setItem('role', 'admin');
                localStorage.setItem('token', 'admin_bypass_token');
                localStorage.setItem('username', response.data.username);
                localStorage.setItem('admin_city', response.data.city); // City filter 
                
                alert(`Welcome Admin of ${response.data.city}`);
                navigate('/AdminDashboard');
            } catch (error) {
                alert(error.response?.data?.error || "Invalid Admin Credentials");
            }
            return;
        }

        // --- 2. Public Login ---
        try {
            const response = await axios.post(`${base_url}/api/login`, formData);
            
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('username', response.data.username);
            localStorage.setItem('user_id', response.data.user_id);
            localStorage.setItem('role', 'public');
            
            navigate('/home');
        } catch (error) {
            alert("Invalid Public Credentials");
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
        }}>
            <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '15px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                width: '100%',
                maxWidth: '400px',
                textAlign: 'center'
            }}>
                <h2 style={{ marginBottom: '25px', color: '#333' }}>Login to EcoScan</h2>
                
                {/* Login Type Selection */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '20px' }}>
                    <label style={{ cursor: 'pointer', fontWeight: loginType === 'public' ? 'bold' : 'normal', color: loginType === 'public' ? '#28a745' : '#666' }}>
                        <input 
                            type="radio" 
                            name="loginType" 
                            value="public" 
                            checked={loginType === 'public'} 
                            onChange={() => setLoginType('public')} 
                            style={{ marginRight: '5px' }}
                        />
                        Public
                    </label>
                    <label style={{ cursor: 'pointer', fontWeight: loginType === 'admin' ? 'bold' : 'normal', color: loginType === 'admin' ? '#28a745' : '#666' }}>
                        <input 
                            type="radio" 
                            name="loginType" 
                            value="admin" 
                            checked={loginType === 'admin'} 
                            onChange={() => setLoginType('admin')} 
                            style={{ marginRight: '5px' }}
                        />
                        City Admin
                    </label>
                </div>

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <input 
                        type={loginType === 'admin' ? "text" : "email"} // Admin ke liye username ho sakta hai
                        placeholder={loginType === 'admin' ? "Admin Username" : "Email"}
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})} 
                        required 
                        style={{
                            padding: '12px',
                            borderRadius: '8px',
                            border: '1px solid #ddd',
                            outline: 'none',
                            fontSize: '16px'
                        }}
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                        required 
                        style={{
                            padding: '12px',
                            borderRadius: '8px',
                            border: '1px solid #ddd',
                            outline: 'none',
                            fontSize: '16px'
                        }}
                    />
                    <button 
                        type="submit"
                        style={{
                            padding: '12px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: loginType === 'admin' ? '#007bff' : '#28a745',
                            color: 'white',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            marginTop: '10px'
                        }}
                    >
                        {loginType === 'admin' ? 'Login as Admin' : 'Login'}
                    </button>
                </form>

                {loginType === 'public' && (
                    <p 
                        onClick={() => navigate('/register')} 
                        style={{ 
                            marginTop: '20px', 
                            cursor: 'pointer', 
                            color: '#007bff',
                            fontSize: '14px'
                        }}
                    >
                        Don't have an account? Register here.
                    </p>
                )}
            </div>
        </div>
    );
};

export default Login;