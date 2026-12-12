
import {
  FileText,
  MessageSquare,
  Upload,
  TrendingUp,
  ArrowUpRight,
  Clock,
  Plus,
  Search
} from "lucide-react";

import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

function Dashboard() {
  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main">

        {/* Top navigation */}
        <header className="dashboard-header">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome back! Here's what's happening in your workspace.</p>
          </div>

          <div className="dashboard-header-actions">
            <button className="header-search">
              <Search size={17} />
              Search documents
            </button>

            <div className="dashboard-avatar">K</div>
          </div>
        </header>

        {/* Welcome section */}
        <section className="dashboard-welcome">
          <div>
            <span className="welcome-tag">
              <TrendingUp size={14} /> YOUR AI WORKSPACE
            </span>

            <h1>Your knowledge, <span>connected.</span></h1>

            <p>
              Upload documents, ask questions, and get intelligent
              answers powered by AI.
            </p>

            <Link to="/documents" className="primary-dashboard-btn">
              <Upload size={17} />
              Upload Documents
            </Link>
          </div>

          <div className="welcome-decoration">
            <FileText size={90} strokeWidth={1} />
          </div>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <StatCard
            icon={FileText}
            title="Total Documents"
            value="0"
            description="Uploaded to your workspace"
            color="purple"
          />

          <StatCard
            icon={MessageSquare}
            title="Questions Asked"
            value="0"
            description="Start asking your documents"
            color="blue"
          />

          <StatCard
            icon={TrendingUp}
            title="Active Sessions"
            value="0"
            description="Your current chat sessions"
            color="green"
          />

        </section>

        {/* Recent documents */}
        <section className="dashboard-content-grid">

          <div className="dashboard-panel documents-panel">

            <div className="panel-header">
              <div>
                <h3>Recent Documents</h3>
                <p>Your recently uploaded files</p>
              </div>

              <Link to="/documents" className="view-all-link">
                View all <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="empty-state">
              <div className="empty-state-icon">
                <FileText size={30} />
              </div>

              <h3>No documents yet</h3>

              <p>
                Upload your first document to start exploring
                your knowledge with AI.
              </p>

              <Link to="/documents" className="empty-upload-btn">
                <Plus size={16} />
                Upload your first document
              </Link>
            </div>

          </div>

          {/* Quick actions */}
          <div className="dashboard-panel quick-panel">

            <div className="panel-header">
              <div>
                <h3>Quick Actions</h3>
                <p>Get started quickly</p>
              </div>
            </div>

            <Link to="/documents" className="quick-action">
              <div className="quick-action-icon purple">
                <Upload size={19} />
              </div>

              <div>
                <strong>Upload Document</strong>
                <span>Add a PDF or TXT file</span>
              </div>

              <ArrowUpRight size={17} />
            </Link>

            <Link to="/chat" className="quick-action">
              <div className="quick-action-icon blue">
                <MessageSquare size={19} />
              </div>

              <div>
                <strong>Ask AI Assistant</strong>
                <span>Ask questions about documents</span>
              </div>

              <ArrowUpRight size={17} />
            </Link>

            <div className="quick-tip">
              <Clock size={18} />

              <div>
                <strong>Smart tip</strong>
                <p>
                  Upload a document first, then ask the AI
                  questions about its contents.
                </p>
              </div>
            </div>

          </div>

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          KnowFlow AI · Intelligent answers, grounded in your documents.
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
