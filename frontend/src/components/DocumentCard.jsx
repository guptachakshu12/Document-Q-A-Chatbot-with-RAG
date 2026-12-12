
import {
  FileText,
  Trash2,
  Calendar,
  Eye,
  Download
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function DocumentCard({ document, onDelete }) {
  const documentId = document.document_id || document.id;

  const pdfUrl = `${API_URL}/documents/${documentId}/file`;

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
          onClick={() => window.open(pdfUrl, "_blank")}
          title="View PDF"
        >
          <Eye size={18} />
        </button>

        <a
          href={pdfUrl}
          download={document.filename || "document.pdf"}
          title="Download PDF"
        >
          <Download size={18} />
        </a>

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
