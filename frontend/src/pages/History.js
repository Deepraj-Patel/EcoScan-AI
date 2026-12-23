import React, { useEffect, useState } from 'react';
import axios from 'axios';
import base_url from '../apiConfig';

const History = () => {
    const [history, setHistory] = useState([]);
    const userId = localStorage.getItem('user_id');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await axios.get(`${base_url}/api/history/${userId}`);
                setHistory(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchHistory();
    }, [userId]);

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto', backgroundColor: 'red', minHeight: '100vh' }}>
            <h1 style={{ textAlign: 'center', color: '#28a745' }}>Your Scan History</h1>
            <div style={{ display: 'grid', gap: '20px' }}>
                {history.length > 0 ? history.map((item) => (
                    <div key={item._id} style={{ border: '1px solid #ddd', borderRadius: '10px', padding: '15px', display: 'flex', gap: '20px', alignItems: 'center', backgroundColor: '#fff' }}>
                        <img src={item.image_url} alt="scanned" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
                        <div>
                            <p style={{ margin: '0', fontWeight: 'bold' }}>Date: {new Date(item.date).toLocaleDateString()}</p>
                            <p style={{ marginTop: '10px', fontSize: '0.95rem' }}>{item.analysis}</p>
                        </div>
                    </div>
                )) : <p style={{ textAlign: 'center' }}>No history found. Start scanning!</p>}
            </div>
        </div>
    );
};

export default History;