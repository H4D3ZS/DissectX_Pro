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

import Rondo from "./pages/Rondo.tsx";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("phishlets"); // Default to Phishlets as per screenshot focus

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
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
      {activeTab === "sessions" && <Sessions />}
    </Layout>
  );
}

export default App;
