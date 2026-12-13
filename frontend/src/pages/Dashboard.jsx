
import { useEffect, useMemo, useState } from "react";

import {
  FileText,
  MessageSquare,
  Upload,
  ArrowUpRight,
  Plus,
  Database,
  BrainCircuit,
  Layers3,
  CheckCircle2,
  Activity,
  Sparkles,
  File,
  RefreshCw,
  AlertCircle,
  ChevronRight,
  User,
  LogOut,
  ChevronDown
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

const API_URL = "http://127.0.0.1:8000";

function Dashboard() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  // FETCH DOCUMENTS WITH JWT AUTHENTICATION
  const fetchDocuments = async () => {
    try {
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_URL}/documents/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to fetch documents");
      }

      const data = await response.json();

      const documentList = Array.isArray(data)
        ? data
        : data.documents || [];

      setDocuments(documentList);

    } catch (err) {
      console.error("Dashboard document fetch error:", err);
      setError("Unable to connect to the document service.");

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const totalDocuments = documents.length;

  const totalChunks = documents.reduce(
    (total, document) =>
      total + Number(document.total_chunks || 0),
    0
  );

  const fileTypes = useMemo(() => {
    const types = {};

    documents.forEach((document) => {
      const filename =
        document.filename || document.name || "";

      const extension =
        filename.split(".").pop()?.toUpperCase() || "OTHER";

      types[extension] = (types[extension] || 0) + 1;
    });

    return types;
  }, [documents]);

  const recentDocuments = documents.slice(-5).reverse();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setProfileOpen(false);
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main">

        {/* ANIMATED BACKGROUND */}

        <div className="dashboard-ambient" aria-hidden="true">
          <div className="ambient-orb orb-one"></div>
          <div className="ambient-orb orb-two"></div>
          <div className="ambient-orb orb-three"></div>
          <div className="ambient-grid"></div>
        </div>

        {/* HEADER */}

        <header className="modern-dashboard-header">

          <div>
            <div className="dashboard-breadcrumb">
              Workspace <ChevronRight size={13} /> Overview
            </div>

            <h1>Good to see you again.</h1>

            <p>
              Your knowledge workspace is ready.
              Manage documents and explore insights with AI.
            </p>
          </div>

          <div className="modern-header-actions">

            {/* PROFILE AVATAR */}

            <div className="navbar-profile">

              <button
                type="button"
                className="dashboard-profile"
                onClick={() =>
                  setProfileOpen((previous) => !previous)
                }
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
              >
                K
                <ChevronDown size={13} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">

                  <div className="profile-dropdown-header">

                    <div className="profile-dropdown-icon">
                      <User size={19} />
                    </div>

                    <div>
                      <strong>KnowFlow AI</strong>
                      <span>Account</span>
                    </div>

                  </div>

                  <div className="profile-dropdown-divider"></div>

                  <button
                    type="button"
                    className="profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>

                </div>
              )}

            </div>

          </div>

        </header>

        {/* HERO SECTION */}

        <section className="modern-dashboard-hero">

          <div className="hero-content">

            <div className="hero-eyebrow">
              <Sparkles size={15} />
              INTELLIGENT DOCUMENT WORKSPACE
            </div>

            <h1>
              Turn your documents
              <br />
              into <span>knowledge.</span>
            </h1>

            <p>
              Upload your documents, let AI understand their content,
              and get meaningful answers backed by your own information.
            </p>

            <div className="hero-actions">

              <Link to="/documents" className="hero-primary-btn">
                <Upload size={17} />
                Upload documents
              </Link>

              <Link to="/chat" className="hero-secondary-btn">
                Start a conversation
                <ArrowUpRight size={16} />
              </Link>

            </div>

          </div>

          <div className="hero-visual">

            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>

            <div className="hero-brain">
              <BrainCircuit size={76} strokeWidth={1.2} />
            </div>

            <div className="floating-card floating-card-top">
              <Database size={17} />
              <span>Vector Search</span>
              <CheckCircle2 size={15} />
            </div>

            <div className="floating-card floating-card-bottom">
              <Sparkles size={17} />
              <span>AI Powered Answers</span>
            </div>

          </div>

        </section>

        {/* ERROR STATE */}

        {error && (
          <div className="dashboard-error">

            <AlertCircle size={18} />

            <span>{error}</span>

            <button onClick={fetchDocuments}>
              Retry
            </button>

          </div>
        )}

        {/* STATISTICS */}

        <section className="modern-stats-section">

          <div className="section-heading">

            <div>
              <span className="section-kicker">
                WORKSPACE OVERVIEW
              </span>

              <h2>Your knowledge at a glance</h2>
            </div>

            <button
              className="refresh-dashboard"
              onClick={fetchDocuments}
              title="Refresh statistics"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

          <div className="modern-dashboard-stats">

            <StatCard
              icon={FileText}
              title="Total Documents"
              value={loading ? "..." : totalDocuments}
              description="Documents in your workspace"
              color="purple"
            />

            <StatCard
              icon={Layers3}
              title="Indexed Chunks"
              value={loading ? "..." : totalChunks}
              description="Stored document segments"
              color="blue"
            />

            <StatCard
              icon={Database}
              title="File Formats"
              value={
                loading ? "..." : Object.keys(fileTypes).length
              }
              description="Different formats uploaded"
              color="green"
            />

            <StatCard
              icon={Activity}
              title="Knowledge Base"
              value={
                loading
                  ? "..."
                  : totalDocuments > 0
                    ? "Ready"
                    : "Empty"
              }
              description="Document collection status"
              color="orange"
            />

          </div>

        </section>

        {/* MAIN CONTENT */}

        <section className="modern-dashboard-grid">

          {/* RECENT DOCUMENTS */}

          <div className="modern-panel recent-documents-panel">

            <div className="modern-panel-header">

              <div>
                <span className="section-kicker">
                  YOUR KNOWLEDGE BASE
                </span>

                <h2>Recent documents</h2>

                <p>Your latest uploaded documents</p>
              </div>

              <Link to="/documents" className="modern-view-all">
                View all <ArrowUpRight size={16} />
              </Link>

            </div>

            {loading ? (

              <div className="dashboard-loading">
                <RefreshCw size={20} className="loading-icon" />
                Loading documents...
              </div>

            ) : recentDocuments.length > 0 ? (

              <div className="modern-recent-list">

                {recentDocuments.map((document, index) => {

                  const filename =
                    document.filename ||
                    document.name ||
                    "Untitled document";

                  const extension =
                    filename.split(".").pop()?.toUpperCase() || "FILE";

                  return (
                    <div
                      className="modern-document-item"
                      key={
                        document.document_id ||
                        document.id ||
                        index
                      }
                    >

                      <div className="modern-document-icon">
                        <FileText size={21} />
                      </div>

                      <div className="modern-document-info">

                        <strong>{filename}</strong>

                        <span>
                          <File size={12} />
                          {extension}

                          <span className="document-dot">•</span>

                          {document.total_chunks || 0} chunks
                        </span>

                      </div>

                      <div className="document-status">
                        <CheckCircle2 size={14} />
                        Indexed
                      </div>

                    </div>
                  );
                })}

              </div>

            ) : (

              <div className="modern-empty-state">

                <div className="modern-empty-icon">
                  <FileText size={30} />
                </div>

                <h3>Your knowledge base is waiting</h3>

                <p>
                  Upload your first document to start building
                  your AI-powered knowledge base.
                </p>

                <Link
                  to="/documents"
                  className="modern-upload-btn"
                >
                  <Plus size={17} />
                  Add your first document
                </Link>

              </div>

            )}

          </div>

          {/* RIGHT SIDE */}

          <div className="modern-right-column">

            {/* QUICK ACTIONS */}

            <div className="modern-panel quick-actions-panel">

              <div className="modern-panel-header">

                <div>
                  <span className="section-kicker">
                    GET STARTED
                  </span>

                  <h2>Quick actions</h2>
                </div>

              </div>

              <Link
                to="/documents"
                className="modern-quick-action"
              >

                <div className="quick-action-icon purple">
                  <Upload size={20} />
                </div>

                <div>
                  <strong>Upload documents</strong>
                  <span>Add files to your knowledge base</span>
                </div>

                <ArrowUpRight size={17} />

              </Link>

              <Link
                to="/chat"
                className="modern-quick-action"
              >

                <div className="quick-action-icon blue">
                  <MessageSquare size={20} />
                </div>

                <div>
                  <strong>Ask AI Assistant</strong>
                  <span>Get answers from your documents</span>
                </div>

                <ArrowUpRight size={17} />

              </Link>

            </div>

            {/* FILE DISTRIBUTION */}

            <div className="modern-panel format-panel">

              <div className="modern-panel-header">

                <div>
                  <span className="section-kicker">
                    DOCUMENT INSIGHTS
                  </span>

                  <h2>File distribution</h2>
                </div>

              </div>

              {loading ? (

                <p className="format-empty">
                  Loading formats...
                </p>

              ) : Object.keys(fileTypes).length > 0 ? (

                <div className="format-list">

                  {Object.entries(fileTypes).map(([type, count]) => (

                    <div className="format-item" key={type}>

                      <div className="format-item-top">
                        <span>{type} files</span>
                        <strong>{count}</strong>
                      </div>

                      <div className="format-progress">
                        <div
                          style={{
                            width: `${
                              (count / totalDocuments) * 100
                            }%`
                          }}
                        />
                      </div>

                    </div>

                  ))}

                </div>

              ) : (

                <p className="format-empty">
                  Your uploaded file formats will appear here.
                </p>

              )}

            </div>

          </div>

        </section>

        {/* RAG PIPELINE */}

        <section className="modern-panel pipeline-panel">

          <div className="modern-panel-header">

            <div>
              <span className="section-kicker">
                HOW KNOWFLOW AI WORKS
              </span>

              <h2>Your RAG pipeline</h2>

              <p>
                From uploaded documents to intelligent answers
              </p>
            </div>

            <span className="pipeline-label">
              <Activity size={14} />
              Architecture overview
            </span>

          </div>

          <div className="pipeline-steps">

            <div className="pipeline-step">

              <div className="pipeline-step-icon purple">
                <Upload size={21} />
              </div>

              <strong>Document Upload</strong>
              <span>Upload PDF files</span>

            </div>

            <div className="pipeline-connector">
              <ArrowUpRight size={18} />
            </div>

            <div className="pipeline-step">

              <div className="pipeline-step-icon blue">
                <FileText size={21} />
              </div>

              <strong>Text Processing</strong>
              <span>Extract and chunk text</span>

            </div>

            <div className="pipeline-connector">
              <ArrowUpRight size={18} />
            </div>

            <div className="pipeline-step">

              <div className="pipeline-step-icon green">
                <Database size={21} />
              </div>

              <strong>Vector Storage</strong>
              <span>Generate and store embeddings</span>

            </div>

            <div className="pipeline-connector">
              <ArrowUpRight size={18} />
            </div>

            <div className="pipeline-step">

              <div className="pipeline-step-icon orange">
                <BrainCircuit size={21} />
              </div>

              <strong>AI Retrieval</strong>
              <span>Retrieve relevant context</span>

            </div>

            <div className="pipeline-connector">
              <ArrowUpRight size={18} />
            </div>

            <div className="pipeline-step">

              <div className="pipeline-step-icon pink">
                <Sparkles size={21} />
              </div>

              <strong>Answer Generation</strong>
              <span>Generate grounded answers</span>

            </div>

          </div>

        </section>

        {/* FOOTER */}

        <footer className="modern-dashboard-footer">

          <div>
            <BrainCircuit size={17} />
            <strong>KnowFlow AI</strong>
          </div>

          <span>
            Intelligent answers, grounded in your documents.
          </span>

        </footer>

      </main>

    </div>
  );
}

export default Dashboard;
