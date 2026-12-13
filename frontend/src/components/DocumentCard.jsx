
import { useState } from "react";
import {
  FileText,
  Trash2,
  Calendar,
  Eye,
  Download
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function DocumentCard({ document, onDelete }) {
  const [loading, setLoading] = useState(false);

  const documentId = document.document_id || document.id;

  const pdfUrl = `${API_URL}/documents/${documentId}/file`;

  const handlePdfAction = async (action) => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Please log in again to access your document.");
      return;
    }

    let previewTab = null;

    // Open a blank tab immediately to prevent popup blocking.
    if (action === "preview") {
      previewTab = window.open("about:blank", "_blank");

      if (!previewTab) {
        alert("Please allow pop-ups to preview your PDF.");
        return;
      }

      previewTab.document.write(
        "<p style='font-family:Arial;padding:30px'>Loading PDF...</p>"
      );

      previewTab.document.close();
    }

    try {
      setLoading(true);

      const response = await fetch(pdfUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expired. Please log in again.");
        }

        if (response.status === 403) {
          throw new Error(
            "You don't have permission to access this document."
          );
        }

        if (response.status === 404) {
          throw new Error("Document not found.");
        }

        throw new Error("Unable to retrieve PDF.");
      }

      const blob = await response.blob();

      const blobUrl = URL.createObjectURL(blob);

      if (action === "preview") {
        previewTab.location.href = blobUrl;

        // Release the URL when the preview tab closes.
        const cleanup = window.setInterval(() => {
          if (previewTab.closed) {
            window.clearInterval(cleanup);
            URL.revokeObjectURL(blobUrl);
          }
        }, 1000);

      } else {
        // Use window.document to avoid conflict with the
        // component's document prop.
        const link = window.document.createElement("a");

        link.href = blobUrl;
        link.download = document.filename || "document.pdf";

        window.document.body.appendChild(link);

        link.click();
        link.remove();

        window.setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 60000);
      }

    } catch (error) {
      console.error("PDF access error:", error);

      if (previewTab && !previewTab.closed) {
        previewTab.close();
      }

      alert(
        error.message ||
        "Something went wrong while accessing the PDF."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="document-card">

      {/* Left Section */}
      <div className="document-card-left">

        <div className="document-card-icon">
          <FileText size={24} />
        </div>

        <div className="document-card-info">
          <h3>{document.filename || document.name}</h3>

          <p>
            <Calendar size={14} />

            {document.total_chunks
              ? `${document.total_chunks} chunks`
              : "Uploaded document"}
          </p>
        </div>

      </div>

      {/* Right Section */}
      <div className="document-card-actions">

        <button
          type="button"
          onClick={() => handlePdfAction("preview")}
          title="View PDF"
          disabled={loading}
        >
          <Eye size={18} />
        </button>

        <button
          type="button"
          onClick={() => handlePdfAction("download")}
          title="Download PDF"
          disabled={loading}
        >
          <Download size={18} />
        </button>

        <button
          className="delete-document-btn"
          type="button"
          onClick={() => onDelete(documentId)}
          title="Delete document"
        >
          <Trash2 size={18} />
        </button>

      </div>

    </div>
  );
}

export default DocumentCard;
