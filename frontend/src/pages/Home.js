import React, { useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import base_url from '../apiConfig';

const Home = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const onFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
        }
    };

    const handleUpload = async () => {
        if (!file) return alert("Please select an image first!");
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('user_id', localStorage.getItem('user_id'));

        try {
            const res = await axios.post(`${base_url}/api/predict`, formData);
            setResult(res.data);
        } catch (err) {
            alert("Analysis failed. limit exceed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', padding: '40px 20px', backgroundColor: '#f4f6f8', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
            <div style={{ maxWidth: '750px', margin: '0 auto', backgroundColor: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', position: 'relative' }}>
                
                <button 
                    onClick={() => navigate('/westfind')} 
                    style={{
                        position: 'absolute',
                        top: '20px',
                        right: '20px',
                        padding: '8px 20px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '20px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '0.9rem',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                        transition: 'background-color 0.2s'
                    }}
                >
                    Waste
                </button>

                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <h1 style={{ color: '#28a745', fontSize: '2.5rem', marginBottom: '10px', fontWeight: '800' }}>♻️ EcoScan AI</h1>
                    <p style={{ color: '#666', fontSize: '1.1rem' }}>Upload a waste photo for instant AI analysis and recycling advice.</p>
                </div>

                <div 
                    onClick={() => fileInputRef.current.click()}
                    style={{ 
                        border: '2px dashed #ccc', 
                        borderRadius: '12px', 
                        padding: '40px', 
                        textAlign: 'center', 
                        cursor: 'pointer',
                        backgroundColor: '#fafafa',
                        marginBottom: '25px',
                        transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.borderColor = '#28a745';
                        e.currentTarget.style.backgroundColor = '#f0fff4';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.borderColor = '#ccc';
                        e.currentTarget.style.backgroundColor = '#fafafa';
                    }}
                >
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={onFileChange} 
                        style={{ display: 'none' }} 
                        accept="image/*"
                    />
                    {!preview ? (
                        <div>
                            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '10px' }}>📸</span>
                            <p style={{ fontWeight: '600', color: '#555', margin: 0 }}>Click here to Upload Image</p>
                            <small style={{ color: '#999' }}>JPG, PNG supported</small>
                        </div>
                    ) : (
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                            <img src={preview} alt="preview" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                            <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>Click to change image</p>
                        </div>
                    )}
                </div>
                
                <div style={{ textAlign: 'center' }}>
                    <button 
                        onClick={handleUpload} 
                        disabled={loading || !file}
                        style={{ 
                            padding: '14px 45px', 
                            backgroundColor: loading ? '#6c757d' : '#28a745', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '30px', 
                            cursor: loading ? 'wait' : 'pointer',
                            fontSize: '1.1rem',
                            fontWeight: 'bold',
                            boxShadow: '0 4px 10px rgba(40, 167, 69, 0.3)',
                            transition: 'background-color 0.2s'
                        }}
                    >
                        {loading ? "Analyzing..." : "Analyze Waste"}
                    </button>
                </div>

                {result && (
                    <div style={{ marginTop: '40px', padding: '30px', backgroundColor: '#e8f5e9', borderRadius: '12px', borderLeft: '6px solid #28a745', animation: 'fadeIn 0.5s' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                            <span style={{ fontSize: '1.5rem', marginRight: '10px' }}>📊</span>
                            <h3 style={{ color: '#2e7d32', margin: 0 }}>Analysis Results</h3>
                        </div>
                        <p style={{ fontSize: '1.1rem', lineHeight: '1.7', color: '#333', whiteSpace: 'pre-wrap' }}>{result.analysis}</p>
                        <div style={{ marginTop: '20px', borderTop: '1px solid #c8e6c9', paddingTop: '15px', textAlign: 'right' }}>
                            <a href={result.image_url} target="_blank" rel="noreferrer" style={{ color: '#28a745', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}>
                                View Full Image ↗
                            </a>
                        </div>
                    </div>
                )}
            </div>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default Home;