import React, { useState, useEffect } from 'react';
import { useLogs } from './context/LogContext';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LiveLog from './components/LiveLog';
import Dashboard from './pages/Dashboard';
import Pentest from './pages/Pentest';
import Phisher from './pages/Phisher';
import NetworkGraph from './pages/NetworkGraph';
import Decompiler from './pages/Decompiler';
import Debugger from './pages/Debugger';
import Settings from './pages/Settings';
import MobileRev from './pages/MobileRev';
import Reports from './pages/Reports';
import socket from './utils/socket';
import './App.css';

const AppContent = () => {
  const location = useLocation();
  const { logs, clearLogs } = useLogs();

  // Hide LiveLog on Dashboard, Settings, and Reports pages - but keep it mounted!
  const isHiddenPage = ['/', '/settings', '/reports'].includes(location.pathname);

  // Detect full-screen modes (no padding, edge-to-edge)
  const isFullScreenPage = ['/phisher'].includes(location.pathname);

  return (
    <div className="app-container">
      <Sidebar />
      <main className={`main-content ${isFullScreenPage ? 'full-screen-main' : ''}`}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pentest" element={<Pentest />} />
          <Route path="/phisher" element={<Phisher />} />
          <Route path="/network" element={<NetworkGraph />} />
          <Route path="/decompiler" element={<Decompiler />} />
          <Route path="/debugger" element={<Debugger />} />
          <Route path="/mobile-rev" element={<MobileRev />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
      {!isHiddenPage && (
        <LiveLog logs={logs} onClear={clearLogs} />
      )}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
