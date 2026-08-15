import React from "react";
import { assetUrl } from "../api/api.js";
import { MetricsBarChart } from "./MetricsChart.jsx";

function qualityBand(metric, value) {
  if (metric === "psnr") {
    if (value >= 35) return "good";
    if (value >= 20) return "fair";
    return "poor";
  }
  if (metric === "ssim") {
    if (value >= 0.9) return "good";
    if (value >= 0.6) return "fair";
    return "poor";
  }
  if (metric === "ber") {
    if (value <= 0.001) return "good";
    if (value <= 0.02) return "fair";
    return "poor";
  }
  return "fair";
}

export default function ResultsView({ result }) {
  if (!result) return null;
  const { metrics, compression, channelType, snrDb, kFactor, imageMeta } = result;

  return (
    <div className="results">
      <div className="panel-label mono">04 &middot; RESULTS</div>

      <div className="image-compare">
        <div className="image-card">
          <div className="image-card-label mono">ORIGINAL</div>
          <img src={assetUrl(result.originalImagePath)} alt="Original, pre-transmission" />
        </div>
        <div className="image-card">
          <div className="image-card-label mono">
            TRANSMITTED &middot; {channelType}
            {channelType === "Rician" ? ` (K=${kFactor})` : ""} &middot; {snrDb} dB
          </div>
          <img src={assetUrl(result.transmittedImagePath)} alt="Transmitted, post-channel" />
        </div>
      </div>

      <div className="metrics-grid">
        <div className={`metric-card metric-${qualityBand("psnr", metrics.psnr)}`}>
          <div className="metric-name mono">PSNR</div>
          <div className="metric-value mono">{metrics.psnr.toFixed(2)}<span className="metric-unit"> dB</span></div>
          <div className="metric-hint">Peak signal-to-noise ratio &middot; higher is better</div>
        </div>
        <div className={`metric-card metric-${qualityBand("ssim", metrics.ssim)}`}>
          <div className="metric-name mono">SSIM</div>
          <div className="metric-value mono">{metrics.ssim.toFixed(4)}</div>
          <div className="metric-hint">Structural similarity &middot; 1.0 is identical</div>
        </div>
        <div className={`metric-card metric-${qualityBand("ber", metrics.ber)}`}>
          <div className="metric-name mono">BER</div>
          <div className="metric-value mono">{metrics.ber.toExponential(3)}</div>
          <div className="metric-hint">Bit error rate &middot; lower is better</div>
        </div>
        <div className="metric-card metric-neutral">
          <div className="metric-name mono">COMPRESSION</div>
          <div className="metric-value mono">{compression.compressionRatio.toFixed(2)}x</div>
          <div className="metric-hint">
            {(compression.sizeBeforeBytes / 1024).toFixed(1)} KB &rarr; {(compression.sizeAfterBytes / 1024).toFixed(1)} KB
          </div>
        </div>
      </div>

      <MetricsBarChart psnr={metrics.psnr} ssim={metrics.ssim} ber={metrics.ber} />

      <div className="meta-strip mono">
        {imageMeta.width}&times;{imageMeta.height}px &middot; {imageMeta.channels} channels &middot; processed {new Date(result.createdAt).toLocaleString()}
      </div>
    </div>
  );
}
