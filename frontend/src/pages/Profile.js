import React, { useEffect, useState } from 'react';
import axios from 'axios';
import base_url from '../apiConfig';

const Profile = () => {
    const [classificationHistory, setClassificationHistory] = useState([]);
    const [reportHistory, setReportHistory] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const username = localStorage.getItem('username');
    const userId = localStorage.getItem('user_id');

    const fetchData = async () => {
        try {
            // 1. Fetch Classification History (AI Analysis)
            const classRes = await axios.get(`${base_url}/api/history/${userId}`);
            setClassificationHistory(classRes.data);

            // 2. Fetch Waste Reports (Westfind Data)
            const reportRes = await axios.get(`${base_url}/api/admin/waste-details`);
            // Filter reports by current user
            const userReports = reportRes.data.filter(report => report.user_id === userId);
            setReportHistory(userReports);
        } catch (err) {
            console.error("Fetch failed", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, [userId]);

    const handleDelete = async (e, id, type) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this record?")) {
            try {
                const url = type === 'class'
                    ? `${base_url}/api/delete_history/${id}`
                    : `${base_url}/api/delete_report/${id}`;
                await axios.delete(url);
                fetchData();
            } catch (err) {
                alert("Delete failed!");
            }
        }
    };

    return (
        <div style={{ padding: '40px 10px', minHeight: '100vh', backgroundColor: '#f0f2f5', fontFamily: "'Segoe UI', sans-serif" }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                {/* Profile Header */}
                <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px', textAlign: 'center' }}>
                    <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#28a745', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: 'white', marginBottom: '10px' }}>
                        {username ? username.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <h2 style={{ margin: 0 }}>Welcome, {username}!</h2>
                </div>

                {/* --- MAIN SECTIONS (Left & Right) --- */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>

                    {/* LEFT SECTION: AI Classification */}
                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ borderBottom: '3px solid #28a745', paddingBottom: '10px' }}>♻️ Waste AI Analysis</h3>
                        {classificationHistory.map((item) => (
                            <div key={item._id} onClick={() => setSelectedItem(item)} style={{ border: '1px solid #eee', borderRadius: '10px', padding: '10px', marginBottom: '15px', cursor: 'pointer', position: 'relative' }}>
                                <button onClick={(e) => handleDelete(e, item._id, 'class')} style={{ position: 'absolute', right: '5px', top: '5px', border: 'none', background: 'none', color: 'red', cursor: 'pointer' }}>✕</button>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <img src={item.image_url} style={{ width: '70px', height: '70px', borderRadius: '8px', objectFit: 'cover' }} alt="waste" />
                                    <div>
                                        <small style={{ color: '#888' }}>{new Date(item.date).toLocaleDateString()}</small>
                                        <p style={{ margin: '5px 0', fontSize: '0.9rem', fontWeight: '500' }}>AI Scanned Item</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* RIGHT SECTION: Reported Waste (Westfind) */}
                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '15px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ borderBottom: '3px solid #007bff', paddingBottom: '10px' }}>📍 Reported Waste</h3>
                        {reportHistory.map((report) => (
                            <div key={report._id} style={{
                                border: '2px solid',
                                borderColor: report.status ? '#28a745' : '#dc3545',
                                borderRadius: '10px', padding: '10px', marginBottom: '15px',
                                backgroundColor: report.status ? '#fafffa' : '#fffafa'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                    <span style={{
                                        backgroundColor: report.status ? '#28a745' : '#dc3545',
                                        color: 'white', padding: '2px 8px', borderRadius: '5px', fontSize: '0.7rem', fontWeight: 'bold'
                                    }}>
                                        {report.status ? "RESOLVED (CLEANED)" : "PENDING"}
                                    </span>
                                    <small style={{ color: '#888' }}>{new Date(report.date).toLocaleDateString()}</small>
                                </div>

                                {/* Images Area: Showing Before & After */}
                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                    <div style={{ flex: 1, textAlign: 'center' }}>
                                        <img src={report.image_url} style={{ width: '100%', height: '100px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #ddd' }} alt="reported" />
                                        <small style={{ fontSize: '0.7rem' }}>Reported</small>
                                    </div>

                                    {/* After Image: Only shows if status is true */}
                                    {report.status && report.collect_image_url && (
                                        <div style={{ flex: 1, textAlign: 'center' }}>
                                            <img src={report.collect_image_url} style={{ width: '100%', height: '100px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #28a745' }} alt="collected" />
                                            <small style={{ fontSize: '0.7rem', color: '#28a745' }}>Collected</small>
                                        </div>
                                    )}
                                </div>

                               <div style={{ fontSize: '0.8rem', marginTop: '10px', color: '#555' }}>
    <p style={{ margin: '5px 0' }}>🏙️ <b>City:</b> {report.city || "N/A"}</p>
    
    {/* 1. Report Location (Hamesha dikhegi) */}
    <p style={{ margin: '5px 0' }}>
        📍 <b>Reported Loc:</b> 
        <a 
            href={`https://www.google.com/maps/search/?api=1&query=${report.location?.latitude},${report.location?.longitude}`} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#007bff', textDecoration: 'none', marginLeft: '5px' }}
        >
            View Map
        </a>
    </p>

    {/* 2. Collection Location (Sirf tab dikhegi jab status true ho aur data available ho) */}
    {report.status && report.collect_location && (
        <p style={{ margin: '5px 0', color: '#28a745', fontWeight: 'bold' }}>
            ✅ <b>Collected Loc:</b> 
            <a 
                href={`https://www.google.com/maps/search/?api=1&query=${report.collect_location?.latitude},${report.collect_location?.longitude}`} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ color: '#28a745', textDecoration: 'none', marginLeft: '5px' }}
            >
                View Map
            </a>
        </p>
    )}
</div>
                            </div>
                        ))}
                    </div>

                </div>

                {/* Modal for AI Details */}
                {selectedItem && (
                    <div onClick={() => setSelectedItem(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                        <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', padding: '30px', borderRadius: '15px', maxWidth: '500px', width: '90%' }}>
                            <img src={selectedItem.image_url} style={{ width: '100%', borderRadius: '10px' }} alt="full" />
                            <h4 style={{ color: '#28a745', margin: '15px 0 5px' }}>AI Analysis:</h4>
                            <p style={{ color: '#333', lineHeight: '1.5' }}>{selectedItem.analysis}</p>
                            <button onClick={() => setSelectedItem(null)} style={{ marginTop: '20px', padding: '10px 20px', border: 'none', backgroundColor: '#666', color: 'white', borderRadius: '5px', cursor: 'pointer' }}>Close</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;