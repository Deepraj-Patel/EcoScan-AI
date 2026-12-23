import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import base_url from '../apiConfig';

const AdminDashboard = () => {
    const [reports, setReports] = useState([]);
    const [cameraOpen, setCameraOpen] = useState(false);
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [loading, setLoading] = useState(false);
    
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const adminCity = localStorage.getItem('admin_city');

    const fetchReports = async () => {
        try {
            const res = await axios.get(`${base_url}/api/admin/waste-details?city=${adminCity}`);
            setReports(res.data);
        } catch (err) {
            console.error("Fetch failed", err);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [adminCity]);

    // --- Camera Logic ---
    const openCamera = (id) => {
        setSelectedReportId(id);
        setCameraOpen(true);
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
            .then(stream => { if (videoRef.current) videoRef.current.srcObject = stream; })
            .catch(err => alert("Camera error"));
    };

    const handleResolve = async () => {
        if (!videoRef.current) return;
        setLoading(true);

        // 1. Capture Image from Video
        const canvas = canvasRef.current;
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');

        // 2. Get Current Location
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords;

            try {
                const blob = await (await fetch(imageData)).blob();
                const formData = new FormData();
                formData.append('file', blob, 'collected.jpg');
                formData.append('lat', latitude);
                formData.append('lng', longitude);

                // 3. Update Database (
                await axios.put(`${base_url}/api/admin/resolve-waste/${selectedReportId}`, formData);
                
                alert("Waste Resolved Successfully!");
                setCameraOpen(false);
                // Stop Camera Tracks
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
                fetchReports();
            } catch (err) {
                alert("Update failed");
            } finally {
                setLoading(false);
            }
        });
    };

    return (
        <div style={{ padding: '20px', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
            <h2 style={{ textAlign: 'center', color: '#2c3e50' }}>Admin Dashboard - {adminCity}</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px' }}>
                
                {/* LEFT: PENDING REPORTS */}
                <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ color: '#e74c3c', borderBottom: '2px solid #e74c3c' }}>🔴 Pending Reports</h3>
                    {reports.filter(r => !r.status).map(report => (
                        <div key={report._id} style={{ padding: '10px', border: '1px solid #ddd', marginBottom: '10px', borderRadius: '8px' }}>
                            <img src={report.image_url} style={{ width: '100px', borderRadius: '5px' }} alt="waste" />
                            <p><b>Reported by:</b> {report.username}</p>
                            <button 
                                onClick={() => openCamera(report._id)}
                                style={{ backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}
                            >
                                Mark as Resolved
                            </button>
                        </div>
                    ))}
                </div>

                {/* RIGHT: RESOLVED REPORTS */}
                <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ color: '#27ae60', borderBottom: '2px solid #27ae60' }}>🟢 Resolved History</h3>
                    {reports.filter(r => r.status).map(report => (
                        <div key={report._id} style={{ padding: '10px', border: '1px solid #ddd', marginBottom: '10px', borderRadius: '8px', display: 'flex', gap: '10px' }}>
                            <div style={{ textAlign: 'center' }}>
                                <img src={report.image_url} style={{ width: '80px', height: '80px', objectFit: 'cover' }} alt="before" />
                                <small style={{ display: 'block' }}>Before</small>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <img src={report.collect_image_url} style={{ width: '80px', height: '80px', objectFit: 'cover', border: '2px solid #27ae60' }} alt="after" />
                                <small style={{ display: 'block', color: '#27ae60' }}>After</small>
                            </div>
                            <div>
                                <p style={{ fontSize: '0.8rem' }}><b>User:</b> {report.username}</p>
                                <p style={{ fontSize: '0.8rem' }}><b>City:</b> {report.city}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- CAMERA OVERLAY MODAL --- */}
            {cameraOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <video ref={videoRef} autoPlay style={{ width: '90%', maxWidth: '400px', borderRadius: '10px' }} />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                    <div style={{ marginTop: '20px', gap: '10px', display: 'flex' }}>
                        <button onClick={handleResolve} disabled={loading} style={{ padding: '10px 20px', backgroundColor: '#27ae60', color: 'white', borderRadius: '5px', border: 'none' }}>
                            {loading ? "Processing..." : "Capture & Resolve"}
                        </button>
                        <button onClick={() => setCameraOpen(false)} style={{ padding: '10px 20px', backgroundColor: '#e74c3c', color: 'white', borderRadius: '5px', border: 'none' }}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;