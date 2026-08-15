import React from "react";

const CHANNELS = [
  {
    id: "AWGN",
    label: "AWGN",
    desc: "Additive White Gaussian Noise. A flat noise floor with no fading — the baseline channel.",
  },
  {
    id: "Rayleigh",
    label: "Rayleigh Fading",
    desc: "Non line-of-sight multipath fading. Signal amplitude follows a Rayleigh distribution.",
  },
  {
    id: "Rician",
    label: "Rician Fading",
    desc: "Multipath fading with a dominant line-of-sight path, controlled by the K-factor.",
  },
];

export default function ChannelSelector({
  channelType,
  onChannelChange,
  snrDb,
  onSnrChange,
  kFactor,
  onKFactorChange,
}) {
  return (
    <div className="panel-section">
      <div className="panel-label mono">02 &middot; SELECT CHANNEL</div>

      <div className="channel-grid">
        {CHANNELS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`channel-card ${channelType === c.id ? "channel-card-active" : ""}`}
            onClick={() => onChannelChange(c.id)}
          >
            <div className="channel-card-title">{c.label}</div>
            <div className="channel-card-desc">{c.desc}</div>
          </button>
        ))}
      </div>

      <div className="slider-row">
        <label className="slider-label mono" htmlFor="snr">
          SNR&ensp;<span className="slider-value">{snrDb} dB</span>
        </label>
        <input
          id="snr"
          type="range"
          min="-5"
          max="40"
          step="1"
          value={snrDb}
          onChange={(e) => onSnrChange(Number(e.target.value))}
        />
      </div>

      {channelType === "Rician" && (
        <div className="slider-row">
          <label className="slider-label mono" htmlFor="kfactor">
            K-FACTOR&ensp;<span className="slider-value">{kFactor}</span>
          </label>
          <input
            id="kfactor"
            type="range"
            min="0"
            max="15"
            step="0.5"
            value={kFactor}
            onChange={(e) => onKFactorChange(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}
