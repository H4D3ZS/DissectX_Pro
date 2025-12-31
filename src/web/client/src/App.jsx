import React from 'react';
import { useLogs } from './context/LogContext';
import { Route, Switch, useLocation } from 'wouter';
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
import Login from './pages/Login';
import socket from './utils/socket';
import './App.css';

const AuthenticatedLayout = () => {
  const [location] = useLocation();
  const { logs, clearLogs } = useLogs();

  // Hide LiveLog on specific pages
  const isHiddenPage = ['/', '/settings', '/reports'].includes(location);
  const isFullScreenPage = ['/phisher'].includes(location);

  return (
    <div className="app-container">
      <Sidebar />
      <main className={`main-content ${isFullScreenPage ? 'full-screen-main' : ''}`}>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/pentest" component={Pentest} />
          <Route path="/phisher" component={Phisher} />
          <Route path="/network" component={NetworkGraph} />
          <Route path="/decompiler" component={Decompiler} />
          <Route path="/debugger" component={Debugger} />
          <Route path="/mobile-rev" component={MobileRev} />
          <Route path="/settings" component={Settings} />
          <Route path="/reports" component={Reports} />
        </Switch>
      </main>
      {!isHiddenPage && (
        <LiveLog logs={logs} onClear={clearLogs} />
      )}
    </div>
  );
};

const AppContent = () => {
  const token = localStorage.getItem('dx_token');

  return (
    <Switch>
      <Route path="/login" component={Login} />
      {/* Catch-all for ANY other route (including root /) */}
      <Route>
        {token ? <AuthenticatedLayout /> : <Login />}
      </Route>
    </Switch>
  );
};

function App() {
  return (
    <AppContent /> // Wouter context is implicit or handled at root
  );
}

export default App;
