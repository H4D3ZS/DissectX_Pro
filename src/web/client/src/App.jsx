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

const PrivateRoute = ({ component: Component, ...rest }) => {
  const token = localStorage.getItem('dx_token');
  if (!token) {
    // Redirect to login if not authenticated
    return <Login />; // Or standard redirect logic
  }
  return <Component />;
};

const AppContent = () => {
  const [location] = useLocation();
  const { logs, clearLogs } = useLogs();

  if (location === '/login') {
    return <Login />;
  }

  // Hide LiveLog on specific pages
  const isHiddenPage = ['/', '/settings', '/reports'].includes(location);
  const isFullScreenPage = ['/phisher'].includes(location);

  return (
    <div className="app-container">
      <Sidebar />
      <main className={`main-content ${isFullScreenPage ? 'full-screen-main' : ''}`}>
        <Switch>
          <Route path="/login" component={Login} />
          <Route path="/" component={() => <PrivateRoute component={Dashboard} />} />
          <Route path="/pentest" component={() => <PrivateRoute component={Pentest} />} />
          <Route path="/phisher" component={() => <PrivateRoute component={Phisher} />} />
          <Route path="/network" component={() => <PrivateRoute component={NetworkGraph} />} />
          <Route path="/decompiler" component={() => <PrivateRoute component={Decompiler} />} />
          <Route path="/debugger" component={() => <PrivateRoute component={Debugger} />} />
          <Route path="/mobile-rev" component={() => <PrivateRoute component={MobileRev} />} />
          <Route path="/settings" component={() => <PrivateRoute component={Settings} />} />
          <Route path="/reports" component={() => <PrivateRoute component={Reports} />} />
        </Switch>
      </main>
      {!isHiddenPage && (
        <LiveLog logs={logs} onClear={clearLogs} />
      )}
    </div>
  );
};

function App() {
  return (
    <AppContent /> // Wouter context is implicit or handled at root
  );
}

export default App;
