
import { useEffect, useState } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import FileUpload from "../components/FileUpload";
import DocumentCard from "../components/DocumentCard";

const API_URL = "http://127.0.0.1:8000";

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Authentication
  const token = localStorage.getItem("access_token");

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${token}`
  });

  // Handle expired authentication
  const handleUnauthorized = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  // FETCH DOCUMENTS
  const fetchDocuments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/documents`, {
        headers: getAuthHeaders()
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load documents.");
      }

      const data = await response.json();

      const documentList = Array.isArray(data)
        ? data
        : data.documents || [];

      setDocuments(documentList);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // UPLOAD DOCUMENT
  const handleUpload = async (file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/documents/upload`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: formData
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Document upload failed.");
      }

      setMessage("Document uploaded successfully!");

      await fetchDocuments();

    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // DELETE DOCUMENT
  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/documents/${documentId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to delete document.");
      }

      setMessage("Document deleted successfully!");

      await fetchDocuments();

    } catch (err) {
      setError(err.message);
    }
  };

  // SEARCH DOCUMENTS
  const filteredDocuments = documents.filter((doc) => {
    const name = doc.filename || doc.name || "";

    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main">

        <Navbar
          title="My Documents"
          subtitle="Upload and manage your knowledge library."
        />

        {/* Document Statistics */}
        <div className="document-count-card">

          <div className="document-count-icon">
            <FileText size={22} />
          </div>

          <div>
            <h3>{documents.length}</h3>
            <p>Total Documents</p>
          </div>

        </div>

        {/* Upload Component */}
        <FileUpload
          onUpload={handleUpload}
          loading={uploading}
        />

        {/* Feedback Messages */}
        {message && (
          <div className="success-message">
            <CheckCircle size={17} />
            {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {/* Documents List */}
        <section className="documents-list-panel">

          <div className="documents-list-header">
            <div>
              <h3>Uploaded Documents</h3>
              <p>Manage your uploaded files.</p>
            </div>

            <button
              className="refresh-btn"
              onClick={fetchDocuments}
              disabled={loading}
              type="button"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Search */}
          <div className="document-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="document-empty-state">
              Loading documents...
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="document-empty-state">
              <FileText size={45} />
              <h3>No documents found</h3>
              <p>Upload your first PDF to get started.</p>
            </div>
          ) : (
            <div className="document-list">

              {filteredDocuments.map((doc, index) => (
                <DocumentCard
                  key={doc.id ?? doc.document_id ?? index}
                  document={doc}
                  onDelete={handleDelete}
                />
              ))}

            </div>
          )}

        </section>

        <footer className="dashboard-footer">
          KnowFlow AI · Your documents, intelligently connected.
        </footer>

      </main>
    </div>
  );
}

export default Documents;
