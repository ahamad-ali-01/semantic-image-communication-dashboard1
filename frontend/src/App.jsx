import React from "react";
import Dashboard from "./pages/Dashboard.jsx";
import WaveformSignature from "./components/WaveformSignature.jsx";
import "./App.css";

export default function App() {
  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-eyebrow mono">CHANNEL SIMULATOR &middot; IMAGE TRANSMISSION</div>
        <h1 className="hero-title">Semantic Image Communication Dashboard</h1>
        <p className="hero-sub">
          Upload an image, route it through a simulated wireless channel, and measure exactly
          what survives the trip &mdash; PSNR, SSIM and BER, side by side with the received frame.
        </p>
        <WaveformSignature />
        <div className="pipeline mono">
          <span className="pipeline-step">01&ensp;UPLOAD</span>
          <span className="pipeline-arrow">&rarr;</span>
          <span className="pipeline-step">02&ensp;CHANNEL</span>
          <span className="pipeline-arrow">&rarr;</span>
          <span className="pipeline-step">03&ensp;COMPRESSION</span>
          <span className="pipeline-arrow">&rarr;</span>
          <span className="pipeline-step">04&ensp;RESULTS</span>
        </div>
      </header>

      <main>
        <Dashboard />
      </main>

      <footer className="footer mono">
        Semantic Image Communication Dashboard &middot; MERN stack reference build
      </footer>
    </div>
  );
}
