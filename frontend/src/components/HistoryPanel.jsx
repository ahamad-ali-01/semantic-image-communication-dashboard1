import React from "react";
import { assetUrl } from "../api/api.js";
import { HistoryTrendChart } from "./MetricsChart.jsx";

export default function HistoryPanel({ history, loading, onSelect, onDelete }) {
  return (
    <div className="panel-section">
      <div className="panel-label mono">HISTORY &middot; STORED IN MONGODB</div>

      {history.length >= 2 && <HistoryTrendChart history={history} />}

      {loading && <div className="mono empty-note">Loading history&hellip;</div>}
      {!loading && history.length === 0 && (
        <div className="mono empty-note">No transmissions yet. Run your first simulation above.</div>
      )}

      <div className="history-list">
        {history.map((h) => (
          <div key={h._id} className="history-row" onClick={() => onSelect(h)}>
            <img src={assetUrl(h.transmittedImagePath)} alt="" className="history-thumb" />
            <div className="history-info">
              <div className="history-title">
                {h.channelType} &middot; {h.snrDb} dB &middot; {h.compression.type.toUpperCase()}
              </div>
              <div className="history-sub mono">
                PSNR {h.metrics.psnr.toFixed(1)}dB &middot; SSIM {h.metrics.ssim.toFixed(3)} &middot; BER{" "}
                {h.metrics.ber.toExponential(2)}
              </div>
            </div>
            <button
              type="button"
              className="history-delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(h._id);
              }}
              aria-label="Delete this transmission record"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
