import React, { useRef, useState } from "react";

export default function UploadForm({ file, previewUrl, onFileSelected }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (fileList) => {
    const picked = fileList?.[0];
    if (!picked) return;
    if (!picked.type.startsWith("image/")) return;
    onFileSelected(picked);
  };

  return (
    <div className="panel-section">
      <div className="panel-label mono">01 &middot; UPLOAD IMAGE</div>
      <div
        className={`dropzone ${dragOver ? "dropzone-active" : ""} ${file ? "dropzone-filled" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="Selected upload preview" className="dropzone-preview" />
        ) : (
          <div className="dropzone-empty">
            <div className="dropzone-icon">&#8593;</div>
            <p>Drag an image here, or click to browse</p>
            <span className="mono dropzone-hint">JPG, PNG, WEBP &middot; up to 15MB</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {file && (
        <div className="file-meta mono">
          {file.name} &middot; {(file.size / 1024).toFixed(1)} KB
        </div>
      )}
    </div>
  );
}
