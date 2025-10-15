import React, { useState, useEffect } from 'react'; // Added useEffect for continuous generation
import './RealtimeTxt2ImgGenerator.css'; // Link its CSS

function RealtimeTxt2ImgGenerator() {
  const [prompt, setPrompt] = useState("a digital painting of a futuristic city at sunset, highly detailed, sci-fi, 4k");
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isGeneratingContinuously, setIsGeneratingContinuously] = useState(false); // New state for continuous generation

  // IMPORTANT: Corrected URL to match your backend's /api/predict endpoint
  const REALTIME_TXT2IMG_API_URL = "http://127.0.0.1:9090/api/predict"; 

  const generateImage = async () => {
    setLoading(true);
    setError(null);
    // setGeneratedImageUrl(null); // Keep previous image until new one is ready

    try {
      console.log(`RealtimeTxt2ImgGenerator: Calling API endpoint: ${REALTIME_TXT2IMG_API_URL}`);
      const response = await fetch(REALTIME_TXT2IMG_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: prompt }), // Backend expects a 'prompt' field
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! Status: ${response.status}, Body: ${errorText}`);
      }

      const data = await response.json();
      console.log("RealtimeTxt2ImgGenerator: API Response:", data);

      // Backend returns 'base64_image' in the response
      if (data && data.base64_image) {
        // Ensure the correct MIME type based on your backend's _pil_to_base64 format (e.g., JPEG or PNG)
        setGeneratedImageUrl(`data:image/jpeg;base64,${data.base64_image}`); 
        console.log("RealtimeTxt2ImgGenerator: Image generated successfully!");
      } else {
        setError("No base64_image data received from the API. Check the backend response format.");
      }

    } catch (e) {
      console.error("RealtimeTxt2ImgGenerator: Error calling API:", e);
      setError(`Failed to generate image: ${e.message}. Ensure your realtime-txt2img backend is running and accessible at ${REALTIME_TXT2IMG_API_URL}.`);
    } finally {
      setLoading(false);
    }
  };

  // Effect for continuous generation
  useEffect(() => {
    let intervalId;
    if (isGeneratingContinuously && !loading && !error) {
      intervalId = setInterval(() => {
        generateImage();
      }, 1000); // Generate a new image every 1 second (adjust as needed for "real-time")
    } else if (!isGeneratingContinuously && intervalId) {
      clearInterval(intervalId);
    }
    return () => clearInterval(intervalId); // Cleanup on unmount or state change
  }, [isGeneratingContinuously, loading, error, prompt]); // Dependencies for effect

  const toggleContinuousGeneration = () => {
    setIsGeneratingContinuously(prev => !prev);
  };

  return (
    <div className="realtime-txt2img-container">
      <h1 className="realtime-txt2img-title">Real-time Text-to-Image</h1>
      <p className="realtime-txt2img-description">
        Generate images from text prompts with your local StreamDiffusion `realtime-txt2img` backend.
      </p>

      <div className="input-section">
        <label htmlFor="prompt-input" className="input-label">Enter your prompt:</label>
        <textarea
          id="prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows="5"
          placeholder="e.g., a cybernetic cat, neon city background, intricate details, 8k"
          className="prompt-textarea"
        ></textarea>
        <button 
          onClick={generateImage} 
          disabled={loading || isGeneratingContinuously} // Disable if loading or continuously generating
          className="generate-button-realtime"
          onMouseOver={(e) => { e.currentTarget.style.background = 'linear-gradient(90deg, #0056b3, #4CAF50)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 123, 255, 0.6)'; }}
          onMouseOut={(e) => { e.currentTarget.style.background = 'linear-gradient(90deg, #007bff, #61dafb)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 5px 15px rgba(0, 123, 255, 0.4)'; }}
        >
          {loading ? 'Generating...' : 'Generate Single Image'}
        </button>
        <button
          onClick={toggleContinuousGeneration}
          disabled={loading} // Disable if currently loading a single image
          className="toggle-continuous-button"
          style={{
            marginTop: '15px',
            background: isGeneratingContinuously ? 'linear-gradient(90deg, #dc3545, #ff6347)' : 'linear-gradient(90deg, #28a745, #4CAF50)',
            boxShadow: isGeneratingContinuously ? '0 5px 15px rgba(220, 53, 69, 0.4)' : '0 5px 15px rgba(40, 167, 69, 0.4)',
            // Inherit other button styles from generate-button-realtime if needed, or define here
            display: 'block', 
            width: '100%', 
            padding: '18px 25px', 
            color: 'white', 
            border: 'none', 
            borderRadius: '8px', 
            fontSize: '1.5em', 
            fontWeight: 'bold',
            cursor: 'pointer', 
            transition: 'background 0.3s ease, transform 0.2s ease',
          }}
          onMouseOver={(e) => { 
            e.currentTarget.style.transform = 'translateY(-3px)'; 
            e.currentTarget.style.boxShadow = isGeneratingContinuously ? '0 8px 20px rgba(220, 53, 69, 0.6)' : '0 8px 20px rgba(40, 167, 69, 0.6)'; 
          }}
          onMouseOut={(e) => { 
            e.currentTarget.style.transform = 'translateY(0)'; 
            e.currentTarget.style.boxShadow = isGeneratingContinuously ? '0 5px 15px rgba(220, 53, 69, 0.4)' : '0 5px 15px rgba(40, 167, 69, 0.4)'; 
          }}
        >
          {isGeneratingContinuously ? 'Stop Continuous Generation' : 'Start Continuous Generation'}
        </button>
      </div>

      {error && <p className="error-message">Error: {error}</p>}

      {loading && <p className="loading-message">Generating image, please wait...</p>}

      {generatedImageUrl && (
        <div className="generated-image-display">
          <h2 className="generated-image-title">Generated Image:</h2>
          <img src={generatedImageUrl} alt="Generated by Realtime Txt2Img" className="generated-image" />
        </div>
      )}
    </div>
  );
}

export default RealtimeTxt2ImgGenerator;
