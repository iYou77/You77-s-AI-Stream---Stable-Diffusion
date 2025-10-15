import React, { useState } from 'react';

export default function VideoGenerator() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [prompt, setPrompt] = useState("anime style");
  const [processing, setProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState(null);
  const [error, setError] = useState(null); // State for handling errors

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setOutputUrl(null); // Clear previous video when a new one is selected
    setError(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a video file first.");
      return;
    }
    if (!prompt.trim()) {
      setError("Please enter a style prompt.");
      return;
    }

    setProcessing(true);
    setOutputUrl(null);
    setError(null);

    const formData = new FormData();
    formData.append("video", selectedFile);
    formData.append("prompt", prompt); // The key 'prompt' must match the server

    try {
      const res = await fetch("http://localhost:5000/vid2vid", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        // If server returns an error, display it
        throw new Error(data.error || "Processing failed on the server.");
      }
      
      // Construct the full URL to the video
      setOutputUrl(`http://localhost:5000/${data.outputPath}`);

    } catch (err) {
      console.error(err);
      setError(err.message); // Display the error message to the user
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div style={{ padding: "20px", background: "#1a1a1a", color: "white", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h2>Video2Video Generator</h2>

        <div style={{ background: "#2a2a2a", padding: "20px", borderRadius: "8px" }}>
          <input
            type="file"
            accept="video/mp4,video/webm"
            onChange={handleFileChange}
            style={{ marginBottom: "15px", display: "block" }}
          />

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter style prompt (e.g., 'cyberpunk style')"
            style={{
              marginBottom: "15px",
              padding: "10px",
              width: "calc(100% - 22px)", // Adjust for padding and border
              borderRadius: "5px",
              border: "1px solid #555",
              background: "#333",
              color: "white",
              fontSize: "16px"
            }}
          />

          <button
            onClick={handleUpload}
            disabled={!selectedFile || processing}
            style={{
              padding: "12px 25px",
              background: processing ? "#555" : "#28a745",
              color: "white",
              border: "none",
              cursor: processing ? "not-allowed" : "pointer",
              borderRadius: "5px",
              fontSize: "16px",
              width: "100%"
            }}
          >
            {processing ? "Processing..." : "Upload & Process"}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: "20px", color: "#ff4d4d", background: "#4d1a1a", padding: "10px", borderRadius: "5px" }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {outputUrl && (
          <div style={{ marginTop: "20px" }}>
            <h3>Processed Video:</h3>
            <video
              key={outputUrl} // Important: Forces React to re-render the video element
              controls
              autoPlay // Optional: Start playing automatically
              src={outputUrl}
              style={{ width: "100%", borderRadius: "8px", background: "black" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

