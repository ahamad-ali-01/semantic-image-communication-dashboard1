import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

const BAR_COLORS = {
  PSNR: "#4fd1e8",
  SSIM: "#4ade80",
  BER: "#f2545b",
};

export function MetricsBarChart({ psnr, ssim, ber }) {
  // Normalize to comparable 0-100 scale for a single glanceable chart:
  // PSNR capped at 50dB -> %, SSIM already 0-1 -> %, BER inverted (lower is better) -> %
  const data = [
    { name: "PSNR", value: Math.min((psnr / 50) * 100, 100), raw: `${psnr.toFixed(2)} dB` },
    { name: "SSIM", value: ssim * 100, raw: ssim.toFixed(4) },
    { name: "BER (inv.)", value: Math.max(100 - ber * 100 * 20, 0), raw: ber.toExponential(3) },
  ];

  return (
    <div className="chart-card">
      <div className="chart-title mono">METRIC OVERVIEW</div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#263349" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#8b96ac", fontSize: 12 }} axisLine={{ stroke: "#263349" }} tickLine={false} />
          <YAxis tick={{ fill: "#8b96ac", fontSize: 12 }} axisLine={{ stroke: "#263349" }} tickLine={false} domain={[0, 100]} />
          <Tooltip
            contentStyle={{ background: "#141c30", border: "1px solid #263349", borderRadius: 8 }}
            labelStyle={{ color: "#eaf0fa" }}
            formatter={(_, __, entry) => [entry.payload.raw, entry.payload.name]}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.name} fill={BAR_COLORS[d.name.startsWith("BER") ? "BER" : d.name]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HistoryTrendChart({ history }) {
  const data = [...history]
    .slice()
    .reverse()
    .map((h, i) => ({
      index: i + 1,
      psnr: Number(h.metrics?.psnr?.toFixed(2) ?? 0),
      ssim: Number((h.metrics?.ssim * 100)?.toFixed(2) ?? 0),
      channel: h.channelType,
    }));

  if (data.length < 2) return null;

  return (
    <div className="chart-card">
      <div className="chart-title mono">TREND ACROSS RECENT TRANSMISSIONS</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#263349" vertical={false} />
          <XAxis dataKey="index" tick={{ fill: "#8b96ac", fontSize: 12 }} axisLine={{ stroke: "#263349" }} tickLine={false} />
          <YAxis tick={{ fill: "#8b96ac", fontSize: 12 }} axisLine={{ stroke: "#263349" }} tickLine={false} />
          <Tooltip contentStyle={{ background: "#141c30", border: "1px solid #263349", borderRadius: 8 }} />
          <Legend wrapperStyle={{ fontSize: 12, color: "#8b96ac" }} />
          <Line type="monotone" dataKey="psnr" name="PSNR (dB)" stroke="#4fd1e8" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="ssim" name="SSIM (%)" stroke="#4ade80" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
