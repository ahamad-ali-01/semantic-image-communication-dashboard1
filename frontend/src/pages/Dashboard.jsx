import React, { useEffect, useState, useCallback } from "react";

import UploadForm from "../components/UploadForm.jsx";
import ChannelSelector from "../components/ChannelSelector.jsx";
import CompressionSelector from "../components/CompressionSelector.jsx";
import ResultsView from "../components/ResultsView.jsx";
import HistoryPanel from "../components/HistoryPanel.jsx";

import { processImage, fetchHistory, deleteTransmission } from "../api/api.js";
import "./Dashboard.css";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [channelType, setChannelType] = useState("AWGN");
  const [snrDb, setSnrDb] = useState(15);
  const [kFactor, setKFactor] = useState(4);

  const [compressionType, setCompressionType] = useState("jpeg");
  const [compressionQuality, setCompressionQuality] = useState(80);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const results = await fetchHistory(20);
      setHistory(results);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleFileSelected = (picked) => {
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
    setResult(null);
    setError("");
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await processImage({
        file,
        channelType,
        snrDb,
        kFactor,
        compressionType,
        compressionQuality,
      });
      setResult(res);
      loadHistory();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || "Something went wrong while processing the image.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTransmission(id);
      setHistory((prev) => prev.filter((h) => h._id !== id));
      if (result?._id === id) setResult(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="panel">
        <UploadForm file={file} previewUrl={previewUrl} onFileSelected={handleFileSelected} />

        <ChannelSelector
          channelType={channelType}
          onChannelChange={setChannelType}
          snrDb={snrDb}
          onSnrChange={setSnrDb}
          kFactor={kFactor}
          onKFactorChange={setKFactor}
        />

        <CompressionSelector
          compressionType={compressionType}
          onTypeChange={setCompressionType}
          compressionQuality={compressionQuality}
          onQualityChange={setCompressionQuality}
        />

        {error && <div className="error-banner mono">{error}</div>}

        <button className="submit-btn mono" onClick={handleSubmit} disabled={loading}>
          {loading ? "TRANSMITTING…" : "TRANSMIT IMAGE"}
        </button>
      </div>

      <div className="panel">
        {result ? (
          <ResultsView result={result} />
        ) : (
          <div className="results-placeholder mono">
            Results will appear here once an image has been transmitted.
          </div>
        )}
      </div>

      <div className="panel panel-wide">
        <HistoryPanel
          history={history}
          loading={historyLoading}
          onSelect={setResult}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
