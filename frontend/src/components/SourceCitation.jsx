
import { FileText, ExternalLink } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function SourceCitation({ source }) {
  const documentId = source.document_id || source.id;

  const pdfUrl = documentId
    ? `${API_URL}/documents/${documentId}/file`
    : null;

  return (
    <a
      className="source-citation"
      href={pdfUrl || undefined}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (!pdfUrl) {
          e.preventDefault();
          console.error("Document ID missing:", source);
        }
      }}
      title="Open source PDF"
    >
      <FileText size={16} />

      <div className="source-citation-info">
        <strong>
          {source.filename || source.name || "Source document"}
        </strong>

        <span>
          {source.page
            ? `Page ${source.page}`
            : "Retrieved document source"}
        </span>
      </div>

      <ExternalLink size={14} />
    </a>
  );
}

export default SourceCitation;
