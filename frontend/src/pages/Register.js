import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import base_url from '../apiConfig';

const Register = () => {
    
    const [formData, setFormData] = useState({ 
        username: '', 
        email: '', 
        password: '',
        city: '',
        mobile: ''
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`${base_url}/api/register`, formData);
            alert(response.data.message);
            navigate('/login');
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Server not connected!";
            alert(errorMessage);
            
        }
    };

    const inputStyle = {
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        outline: 'none',
        fontSize: '16px'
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
                <h2 style={{ marginBottom: '25px', color: '#333' }}>Create Account</h2>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <input 
                        type="text" 
                        placeholder="Username" 
                        onChange={(e) => setFormData({...formData, username: e.target.value})} 
                        required 
                        style={inputStyle}
                    />
                    <input 
                        type="email" 
                        placeholder="Email" 
                        onChange={(e) => setFormData({...formData, email: e.target.value})} 
                        required 
                        style={inputStyle}
                    />
                    
                   
                    <input 
                        type="tel" 
                        placeholder="Mobile Number" 
                        pattern="[0-9]{10}"
                        onChange={(e) => setFormData({...formData, mobile: e.target.value})} 
                        required 
                        style={inputStyle}
                    />

                   
                    <input 
                        type="text" 
                        placeholder="City" 
                        onChange={(e) => setFormData({...formData, city: e.target.value})} 
                        required 
                        style={inputStyle}
                    />

                    <input 
                        type="password" 
                        placeholder="Password" 
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                        required 
                        style={inputStyle}
                    />
                    
                    <button type="submit" style={{
                            padding: '12px',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: '#28a745',
                            color: 'white',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            marginTop: '10px'
                    }}>Register</button>
                </form>
                <p onClick={() => navigate('/login')} style={{ marginTop: '20px', cursor: 'pointer', color: '#007bff' }}>
                    Already have an account? Login here.
                </p>
            </div>
        </div>
    );
};

export default Register;