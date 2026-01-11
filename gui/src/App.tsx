import { useState } from "react";
import "./index.css";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Sessions from "./pages/Sessions";
import Phishlets from "./pages/Phishlets";
import Campaigns from "./pages/Campaigns";
import Arsenal from "./pages/Arsenal";
import Workbench from "./pages/Workbench";
import Venom from "./pages/Venom";

import Mailer from "./pages/Mailer";
import Rondo from "./pages/Rondo";

import { setAuthToken } from "./api"; // Add import

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("phishlets");

  if (!isAuthenticated) {
    return <Login onLogin={(token) => {
      setAuthToken(token);
      setIsAuthenticated(true);
    }} />;
  }

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onLogout={() => setIsAuthenticated(false)}
    >
      {activeTab === "dashboard" && <Dashboard />}
      {activeTab === "campaigns" && <Campaigns />}
      {activeTab === "phishlets" && <Phishlets />}
      {activeTab === "arsenal" && <Arsenal />}
      {activeTab === "workbench" && <Workbench />}
      {activeTab === "venom" && <Venom />}
      {activeTab === "rondo" && <Rondo />}
      {activeTab === "mailer" && <Mailer />}
      {activeTab === "sessions" && <Sessions />}
    </Layout>
  );
}

export default App;
