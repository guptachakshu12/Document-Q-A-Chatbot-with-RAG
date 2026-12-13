
import { useState } from "react";
import { FileText, ExternalLink, Download } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function SourceCitation({ source }) {
  const [loading, setLoading] = useState(false);

  const documentId = source.document_id || source.id;

  const pages = source.pages?.length
    ? source.pages
    : source.page != null
      ? [source.page]
      : [];

  const pdfUrl = documentId
    ? `${API_URL}/documents/${documentId}/file`
    : null;

  const openPdfAtPage = async (page, download = false) => {
    if (!pdfUrl) {
      console.error("Document ID missing:", source);
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Please log in again to access this document.");
      return;
    }

    try {
      setLoading(true);

      // Fetch PDF with JWT authentication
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

        if (response.status === 404) {
          throw new Error("Document not found or access denied.");
        }

        throw new Error("Unable to open PDF.");
      }

      const blob = await response.blob();

      const blobUrl = URL.createObjectURL(blob);

      if (download) {
        const link = document.createElement("a");

        link.href = blobUrl;
        link.download = source.filename || "document.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      } else {
        const newTab = window.open(
          "about:blank",
          "_blank"
        );

        if (!newTab) {
          URL.revokeObjectURL(blobUrl);
          alert("Please allow pop-ups to view the PDF.");
          return;
        }

        newTab.location.href = `${blobUrl}#page=${page || 1}`;

        // Keep URL available while the PDF tab is open.
        // Revoke it when the tab closes.
        const cleanup = () => {
          if (newTab.closed) {
            URL.revokeObjectURL(blobUrl);
            return;
          }

          setTimeout(cleanup, 1000);
        };

        setTimeout(cleanup, 1000);
      }

    } catch (error) {
      console.error("PDF error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="source-citation">

      <FileText size={18} />

      <div className="source-citation-info">

        <strong>
          {source.filename || source.name || "Source document"}
        </strong>

        <span>
          {pages.length > 0
            ? `${pages.length} relevant ${
                pages.length === 1 ? "page" : "pages"
              }`
            : "Retrieved document source"}
        </span>

        {pages.length > 0 && (
          <div className="source-page-list">

            {pages.map((page) => (
              <button
                key={page}
                type="button"
                className="source-page-btn"
                disabled={loading}
                onClick={() => openPdfAtPage(page)}
                title={`Open PDF at page ${page}`}
              >
                Page {page}
              </button>
            ))}

          </div>
        )}

      </div>

      {pdfUrl && (
        <div style={{ display: "flex", gap: "8px" }}>

          <button
            type="button"
            className="source-open-btn"
            title="Download PDF"
            disabled={loading}
            onClick={() => openPdfAtPage(pages[0] || 1, true)}
          >
            <Download size={15} />
          </button>

          <button
            type="button"
            className="source-open-btn"
            title="Open PDF"
            disabled={loading}
            onClick={() => openPdfAtPage(pages[0] || 1)}
          >
            <ExternalLink size={15} />
          </button>

        </div>
      )}

    </div>
  );
}

export default SourceCitation;
