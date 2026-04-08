import React, { useState } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Sidebar from "./components/layout/Sidebar";
import TopNavbar from "./components/layout/TopNavbar";
import ExecutiveDashboard from "./pages/ExecutiveDashboard";
import CarbonAnalyzer from "./pages/CarbonAnalyzer";
import CloudMonitor from "./pages/CloudMonitor";
import DevOpsPerformance from "./pages/DevOpsPerformance";
import RepoScorecard from "./pages/RepoScorecard";
import PipelineVisualization from "./pages/PipelineVisualization";
import CostCarbon from "./pages/CostCarbon";
import Reports from "./pages/Reports";
import TeamActivity from "./pages/TeamActivity";
import Integrations from "./pages/Integrations";
import "./styles/theme.css";

// Layout wrapper component
const Layout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  return (
    <div className="app-layout">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <div className="main-content" style={{ marginLeft: isCollapsed ? 80 : 280, transition: 'margin-left 0.3s ease' }}>
        <TopNavbar />
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<ExecutiveDashboard />} />
            <Route path="/carbon-analyzer" element={<CarbonAnalyzer />} />
            <Route path="/cloud-monitor" element={<CloudMonitor />} />
            <Route path="/devops-performance" element={<DevOpsPerformance />} />
            <Route path="/repo-scorecard" element={<RepoScorecard />} />
            <Route path="/pipelines" element={<PipelineVisualization />} />
            <Route path="/cost-carbon" element={<CostCarbon />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/team-activity" element={<TeamActivity />} />
            <Route path="/integrations" element={<Integrations />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;
