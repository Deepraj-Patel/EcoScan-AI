import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import base_url from '../apiConfig';

const Westfind = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [image, setImage] = useState(null);
    const [city, setCity] = useState(''); // New state for City
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const userId = localStorage.getItem('user_id');
        if (!userId) {
            alert("Please login first!");
            navigate('/login');
            return;
        }
        startCamera();
        return () => stopCamera();
    }, [navigate]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            alert("Camera access denied. Please allow permissions.");
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageUrl = canvas.toDataURL('image/jpeg');
            setImage(imageUrl);
            stopCamera();
        }
    };

    const handleReportSubmit = async () => {
        if (!image) {
            alert("Please capture an image first.");
            return;
        }
        if (!city) {
            alert("Please enter the city name.");
            return;
        }
        
        setLoading(true);

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                const username = localStorage.getItem('username');
                const userId = localStorage.getItem('user_id');

                try {
                    const blob = await (await fetch(image)).blob();
                    const formData = new FormData();
                    formData.append('file', blob, 'report.jpg');
                    formData.append('user_id', userId);
                    formData.append('username', username);
                    formData.append('latitude', latitude);
                    formData.append('longitude', longitude);
                    formData.append('city', city); // Added city to FormData

                    await axios.post(`${base_url}/api/report_waste`, formData);
                    
                    alert(`Success! Waste reported by ${username} in ${city}.`);
                    navigate('/profile'); 
                } catch (err) {
                    alert("Report submission failed. Please try again.");
                } finally {
                    setLoading(false);
                }
            }, (error) => {
                alert("Location access denied. Please enable GPS.");
                setLoading(false);
            });
        } else {
            alert("Geolocation is not supported by your browser.");
            setLoading(false);
        }
    };

    const retakePhoto = () => {
        setImage(null);
        startCamera();
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}>
            <h2 style={{ color: '#28a745' }}>📍 Report Waste Location</h2>

            {/* Added City Field below heading */}
            <div style={{ width: '100%', maxWidth: '500px', marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#ccc' }}>Enter City:</label>
                <input 
                    type="text" 
                    placeholder="e.g. Bhopal, Indore" 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    style={{ 
                        width: '100%', 
                        padding: '12px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        backgroundColor: '#333', 
                        color: 'white',
                        fontSize: '1rem',
                        outline: 'none'
                    }} 
                />
            </div>
            
            <div style={{ width: '100%', maxWidth: '500px', borderRadius: '15px', overflow: 'hidden', backgroundColor: '#000' }}>
                {!image ? (
                    <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', display: 'block' }} />
                ) : (
                    <img src={image} alt="captured" style={{ width: '100%', display: 'block' }} />
                )}
            </div>

            <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>

            <div style={{ marginTop: '30px', display: 'flex', gap: '20px' }}>
                {!image ? (
                    <button onClick={capturePhoto} style={{ width: '70px', height: '70px', borderRadius: '50%', border: '5px solid white', backgroundColor: '#dc3545', cursor: 'pointer' }} />
                ) : (
                    <>
                        <button onClick={retakePhoto} style={{ padding: '12px 25px', borderRadius: '25px', backgroundColor: '#6c757d', color: 'white', border: 'none', cursor: 'pointer' }}>Retake</button>
                        <button onClick={handleReportSubmit} disabled={loading} style={{ padding: '12px 25px', borderRadius: '25px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                            {loading ? "Uploading..." : "Submit Report"}
                        </button>
                    </>
                )}
            </div>
            
            <p style={{ marginTop: '20px', opacity: 0.6, fontSize: '0.9rem', textAlign: 'center' }}>
                This will save your name, city, location, and the photo in our database.
            </p>
        </div>
    );
};

export default Westfind;