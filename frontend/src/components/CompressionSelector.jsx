import React from "react";

const TYPES = [
  { id: "none", label: "None" },
  { id: "jpeg", label: "JPEG" },
  { id: "webp", label: "WebP" },
];

export default function CompressionSelector({
  compressionType,
  onTypeChange,
  compressionQuality,
  onQualityChange,
}) {
  return (
    <div className="panel-section">
      <div className="panel-label mono">03 &middot; SELECT COMPRESSION</div>

      <div className="segmented mono">
        {TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`segmented-option ${compressionType === t.id ? "segmented-active" : ""}`}
            onClick={() => onTypeChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {compressionType !== "none" && (
        <div className="slider-row">
          <label className="slider-label mono" htmlFor="quality">
            QUALITY&ensp;<span className="slider-value">{compressionQuality}</span>
          </label>
          <input
            id="quality"
            type="range"
            min="5"
            max="100"
            step="1"
            value={compressionQuality}
            onChange={(e) => onQualityChange(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}
