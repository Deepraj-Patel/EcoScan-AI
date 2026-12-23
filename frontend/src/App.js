
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import History from './pages/History';
import Navbar from './components/Navbar';
import Profile from './pages/Profile';
import Westfind from './pages/Westfind';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <div className="eco-app-main" style={{ minHeight: '100vh', fontFamily: 'Arial' }}>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/register" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<History />} />
          <Route path="/westfind" element={<Westfind />} />
         
          <Route path="/AdminDashboard" element={<AdminDashboard />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;