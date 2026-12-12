
import { useState } from "react";
import { Upload, FilePlus2 } from "lucide-react";

function FileUpload({ onUpload, loading = false }) {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedFile) return;

    onUpload(selectedFile);
    setSelectedFile(null);
    e.target.reset();
  };

  return (
    <section className="upload-panel">

      <div className="upload-heading">

        <div className="upload-heading-icon">
          <Upload size={23} />
        </div>

        <div>
          <h3>Upload New Document</h3>
          <p>Add PDF files to your AI workspace.</p>
        </div>

      </div>

      <form onSubmit={handleSubmit}>

        <label className="upload-dropzone">
          <FilePlus2 size={38} />

          <strong>
            {selectedFile
              ? selectedFile.name
              : "Choose a document to upload"}
          </strong>

          <span>PDF files supported</span>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) =>
              setSelectedFile(e.target.files[0] || null)
            }
          />
        </label>

        <button
          type="submit"
          className="upload-submit-btn"
          disabled={loading || !selectedFile}
        >
          <Upload size={17} />
          {loading ? "Uploading..." : "Upload Document"}
        </button>

      </form>

    </section>
  );
}

export default FileUpload;
