import React from "react";

/**
 * The page's signature element: a looping "signal trace" made of a clean
 * transmitted wave and a noisier received wave, evoking an oscilloscope
 * reading for the exact process this dashboard simulates.
 */
export default function WaveformSignature() {
  const cleanPath =
    "M0,40 C 40,10 80,10 120,40 C 160,70 200,70 240,40 C 280,10 320,10 360,40 C 400,70 440,70 480,40 C 520,10 560,10 600,40 C 640,70 680,70 720,40 C 760,10 800,10 840,40";

  const noisyPath =
    "M0,42 C 20,8 45,55 65,20 C 90,65 105,15 120,45 C 145,10 165,60 190,25 C 215,68 235,12 255,48 C 280,8 300,58 325,22 C 350,66 370,14 390,44 C 415,10 435,60 460,28 C 485,64 505,16 525,46 C 550,12 570,58 595,24 C 615,66 635,14 655,44 C 680,10 700,58 720,26 C 745,64 765,16 785,46 C 810,12 830,56 840,30";

  return (
    <div className="waveform-signature" aria-hidden="true">
      <svg viewBox="0 0 840 80" preserveAspectRatio="none" className="waveform-svg">
        <path d={cleanPath} className="wave wave-clean" />
        <path d={noisyPath} className="wave wave-noisy" />
      </svg>
      <div className="waveform-legend mono">
        <span><span className="dot dot-clean" /> transmitted</span>
        <span><span className="dot dot-noisy" /> received</span>
      </div>
    </div>
  );
}
