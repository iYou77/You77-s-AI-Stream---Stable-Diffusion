import React, { useState } from 'react';
import './a1111Generator.css'; // Ensure this CSS file exists and is linked

function A1111Generator() {
  const [prompt, setPrompt] = useState("a futuristic cityscape, vibrant colors, cyberpunk, 8k");
  const [negativePrompt, setNegativePrompt] = useState("blurry, low quality, deformed, bad hands");
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // States for generation settings (no longer needs img2img-specific settings)
  const [samplingMethod, setSamplingMethod] = useState("DPM++ 2M Karras");
  const [samplingSteps, setSamplingSteps] = useState(20);
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [batchCount, setBatchCount] = useState(1);
  const [batchSize, setBatchSize] = useState(1);
  const [cfgScale, setCfgScale] = useState(7);
  const [seed, setSeed] = useState(-1); // -1 for random seed

  // A1111 API URL
  const A1111_API_URL = "http://127.0.0.1:7861";

  // Common samplers for dropdown
  const samplers = [
    "Euler a", "Euler", "LMS", "Heun", "DPM2", "DPM2 a", "DPM++ 2S a",
    "DPM++ 2M", "DPM++ SDE", "DPM++ 2M SDE", "DPM++ 2M Karras",
    "DPM++ SDE Karras", "DPM++ 2M SDE Karras", "DDIM", "PLMS"
  ];

  const generateImage = async () => {
    setLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    // This component now exclusively uses the txt2img endpoint
    const endpoint = "/sdapi/v1/txt2img";

    const payload = {
      prompt: prompt,
      negative_prompt: negativePrompt,
      steps: samplingSteps,
      width: width,
      height: height,
      sampler_name: samplingMethod,
      cfg_scale: cfgScale,
      seed: seed,
      n_iter: batchCount,
      batch_size: batchSize,
    };

    try {
      const response = await fetch(`${A1111_API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! Status: ${response.status}, Body: ${errorText}`);
      }

      const data = await response.json();

      if (data && data.images && data.images.length > 0) {
        const base64Image = data.images[0];
        setGeneratedImageUrl(`data:image/png;base64,${base64Image}`);
      } else {
        setError("No images received from A1111 API.");
      }
    } catch (e) {
      setError(`Failed to generate image: ${e.message}. Ensure A1111 is running with --api --listen --cors-allow-origins "*" and the correct URL.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      padding: '40px 20px',
      maxWidth: '900px',
      margin: '40px auto',
      textAlign: 'center',
      background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
      borderRadius: '15px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 0 5px rgba(97, 218, 251, 0.1)',
      color: '#e0e0e0',
      fontFamily: '"Inter", sans-serif',
      border: '1px solid #3a3a5a'
    }}>
      <h1 style={{
        color: '#61dafb',
        fontSize: '2.5em',
        marginBottom: '15px',
        textShadow: '0 0 10px rgba(97, 218, 251, 0.5)',
        letterSpacing: '1px'
      }}>
        A1111 Text-to-Image Generator
      </h1>
      <p style={{
        fontSize: '1.1em',
        lineHeight: '1.6',
        marginBottom: '30px',
        color: '#c0c0c0'
      }}>
        Generate images from a text prompt using your local Automatic1111 instance.
      </p>

      {/* Prompts Section */}
      <div style={{ marginBottom: '25px' }}>
        <label htmlFor="prompt-input" style={{ display: 'block', marginBottom: '10px', fontSize: '1.1em', color: '#61dafb', fontWeight: 'bold' }}>Prompt:</label>
        <textarea
          id="prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows="4"
          placeholder="Enter your prompt here..."
          style={{
            width: 'calc(100% - 20px)',
            padding: '12px',
            border: '1px solid #4a4a6a',
            borderRadius: '8px',
            background: '#1f1f3f',
            color: '#e0e0e0',
            fontSize: '1em',
            resize: 'vertical',
            boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.3)'
          }}
        ></textarea>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <label htmlFor="negative-prompt-input" style={{ display: 'block', marginBottom: '10px', fontSize: '1.1em', color: '#ffc107', fontWeight: 'bold' }}>Negative Prompt:</label>
        <textarea
          id="negative-prompt-input"
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          rows="2"
          placeholder="Enter negative prompt here (optional)..."
          style={{
            width: 'calc(100% - 20px)',
            padding: '12px',
            border: '1px solid #4a4a6a',
            borderRadius: '8px',
            background: '#1f1f3f',
            color: '#e0e0e0',
            fontSize: '1em',
            resize: 'vertical',
            boxShadow: 'inset 0 0 5px rgba(0, 0, 0, 0.3)'
          }}
        ></textarea>
      </div>

      {/* Settings Controls */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '25px',
        marginTop: '30px',
        marginBottom: '40px',
        padding: '25px',
        border: '1px dashed #5a5a7a',
        borderRadius: '12px',
        background: 'linear-gradient(160deg, #2a2a4a, #1f1f3f)',
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.4)'
      }}>
        {/* Sampling Method */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="sampling-method" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Sampling Method:</label>
          <select
            id="sampling-method"
            value={samplingMethod}
            onChange={(e) => setSamplingMethod(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #4a4a6a',
              borderRadius: '6px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              cursor: 'pointer',
              appearance: 'none',
              backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23e0e0e0%22%20d%3D%22M287%2C114.1L146.2%2C254.9L5.4%2C114.1L5.4%2C114.1l140.8%2C140.8L287%2C114.1L287%2C114.1z%22%2F%3E%3C%2Fsvg%3E")',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 0.7em top 50%',
              backgroundSize: '0.65em auto'
            }}
          >
            {samplers.map(sampler => (
              <option key={sampler} value={sampler}>{sampler}</option>
            ))}
          </select>
        </div>

        {/* Sampling Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="sampling-steps" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Sampling Steps: {samplingSteps}</label>
          <input
            type="range"
            id="sampling-steps"
            min="1"
            max="150"
            value={samplingSteps}
            onChange={(e) => setSamplingSteps(Number(e.target.value))}
            style={{ width: '100%', height: '10px', background: '#5a5a7a', outline: 'none', borderRadius: '5px', WebkitAppearance: 'none', appearance: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={samplingSteps}
            onChange={(e) => setSamplingSteps(Number(e.target.value))}
            min="1"
            max="150"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              marginTop: '10px',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
        </div>

        {/* Width */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="width" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Width: {width}</label>
          <input
            type="range"
            id="width"
            min="64"
            max="2048"
            step="64"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            style={{ width: '100%', height: '10px', background: '#5a5a7a', outline: 'none', borderRadius: '5px', WebkitAppearance: 'none', appearance: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            min="64"
            max="2048"
            step="64"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              marginTop: '10px',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
        </div>

        {/* Height */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="height" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Height: {height}</label>
          <input
            type="range"
            id="height"
            min="64"
            max="2048"
            step="64"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            style={{ width: '100%', height: '10px', background: '#5a5a7a', outline: 'none', borderRadius: '5px', WebkitAppearance: 'none', appearance: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            min="64"
            max="2048"
            step="64"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              marginTop: '10px',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
        </div>

        {/* Aspect Ratio Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Aspect Ratio:</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              onClick={() => { setWidth(512); setHeight(512); }}
              style={{
                padding: '10px 15px',
                border: '1px solid #17a2b8',
                borderRadius: '5px',
                backgroundColor: '#1a1a2e',
                color: '#61dafb',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease, color 0.3s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#138496'; e.currentTarget.style.color = 'white'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#1a1a2e'; e.currentTarget.style.color = '#61dafb'; }}
            >
              1:1
            </button>
            <button
              onClick={() => { setWidth(768); setHeight(512); }}
              style={{
                padding: '10px 15px',
                border: '1px solid #17a2b8',
                borderRadius: '5px',
                backgroundColor: '#1a1a2e',
                color: '#61dafb',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease, color 0.3s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#138496'; e.currentTarget.style.color = 'white'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#1a1a2e'; e.currentTarget.style.color = '#61dafb'; }}
            >
              3:2
            </button>
            <button
              onClick={() => { setWidth(512); setHeight(768); }}
              style={{
                padding: '10px 15px',
                border: '1px solid #17a2b8',
                borderRadius: '5px',
                backgroundColor: '#1a1a2e',
                color: '#61dafb',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease, color 0.3s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#138496'; e.currentTarget.style.color = 'white'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#1a1a2e'; e.currentTarget.style.color = '#61dafb'; }}
            >
              2:3
            </button>
            <button
              onClick={() => { setWidth(960); setHeight(512); }}
              style={{
                padding: '10px 15px',
                border: '1px solid #17a2b8',
                borderRadius: '5px',
                backgroundColor: '#1a1a2e',
                color: '#61dafb',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease, color 0.3s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#138496'; e.currentTarget.style.color = 'white'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#1a1a2e'; e.currentTarget.style.color = '#61dafb'; }}
            >
              16:9
            </button>
          </div>
        </div>

        {/* Batch Count */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="batch-count" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Batch Count: {batchCount}</label>
          <input
            type="range"
            id="batch-count"
            min="1"
            max="10"
            value={batchCount}
            onChange={(e) => setBatchCount(Number(e.target.value))}
            style={{ width: '100%', height: '10px', background: '#5a5a7a', outline: 'none', borderRadius: '5px', WebkitAppearance: 'none', appearance: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={batchCount}
            onChange={(e) => setBatchCount(Number(e.target.value))}
            min="1"
            max="10"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              marginTop: '10px',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
        </div>

        {/* Batch Size */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="batch-size" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Batch Size: {batchSize}</label>
          <input
            type="range"
            id="batch-size"
            min="1"
            max="8"
            value={batchSize}
            onChange={(e) => setBatchSize(Number(e.target.value))}
            style={{ width: '100%', height: '10px', background: '#5a5a7a', outline: 'none', borderRadius: '5px', WebkitAppearance: 'none', appearance: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={batchSize}
            onChange={(e) => setBatchSize(Number(e.target.value))}
            min="1"
            max="8"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              marginTop: '10px',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
        </div>

        {/* CFG Scale */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="cfg-scale" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>CFG Scale: {cfgScale}</label>
          <input
            type="range"
            id="cfg-scale"
            min="1"
            max="30"
            step="0.5"
            value={cfgScale}
            onChange={(e) => setCfgScale(Number(e.target.value))}
            style={{ width: '100%', height: '10px', background: '#5a5a7a', outline: 'none', borderRadius: '5px', WebkitAppearance: 'none', appearance: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={cfgScale}
            onChange={(e) => setCfgScale(Number(e.target.value))}
            min="1"
            max="30"
            step="0.5"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              marginTop: '10px',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
        </div>

        {/* Seed */}
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <label htmlFor="seed" style={{ marginBottom: '8px', fontSize: '1em', color: '#aaffaa', fontWeight: 'bold' }}>Seed:</label>
          <input
            type="number"
            id="seed"
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
            placeholder="-1 for random"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #4a4a6a',
              borderRadius: '5px',
              background: '#1a1a2e',
              color: '#e0e0e0',
              fontSize: '1em',
              boxShadow: 'inset 0 0 3px rgba(0, 0, 0, 0.3)'
            }}
          />
          <button
            onClick={() => setSeed(-1)}
            style={{
              padding: '10px 15px',
              border: 'none',
              borderRadius: '5px',
              backgroundColor: '#ffc107',
              color: '#333',
              cursor: 'pointer',
              transition: 'background-color 0.3s ease, transform 0.2s ease',
              marginTop: '10px'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e0a800'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#ffc107'}
          >
            Random
          </button>
        </div>
      </div>
      {/* END SETTINGS CONTROLS */}

      <button
        onClick={generateImage}
        disabled={loading}
        style={{
          display: 'block',
          width: '100%',
          padding: '18px 25px',
          background: 'linear-gradient(90deg, #007bff, #61dafb)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1.5em',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'background 0.3s ease, transform 0.2s ease',
          marginTop: '40px',
          boxShadow: '0 5px 15px rgba(0, 123, 255, 0.4)'
        }}
        onMouseOver={(e) => { e.currentTarget.style.background = 'linear-gradient(90deg, #0056b3, #4CAF50)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 123, 255, 0.6)'; }}
        onMouseOut={(e) => { e.currentTarget.style.background = 'linear-gradient(90deg, #007bff, #61dafb)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 5px 15px rgba(0, 123, 255, 0.4)'; }}
      >
        {loading ? 'Generating...' : 'Generate Image (Txt2Img)'}
      </button>

      {error && <p style={{ color: 'red', marginTop: '25px', textAlign: 'center', fontSize: '1.1em' }}>Error: {error}</p>}

      {loading && <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '1.1em', color: '#61dafb' }}>Generating image, please wait...</p>}

      {generatedImageUrl && (
        <div style={{
          marginTop: '40px',
          padding: '30px',
          border: '1px solid #4CAF50',
          borderRadius: '12px',
          background: 'linear-gradient(145deg, #1f1f3f, #2a2a4a)',
          boxShadow: '0 5px 20px rgba(76, 175, 80, 0.3)'
        }}>
          <h2 style={{ color: '#4CAF50', marginBottom: '20px', fontSize: '2em', textShadow: '0 0 8px rgba(76, 175, 80, 0.4)' }}>Generated Image:</h2>
          <img
            src={generatedImageUrl}
            alt="Generated by A1111"
            style={{
              maxWidth: '100%',
              height: 'auto',
              border: '3px solid #61dafb',
              borderRadius: '10px',
              boxShadow: '0 0 15px rgba(97, 218, 251, 0.5)'
            }}
          />
        </div>
      )}
    </div>
  );
}

export default A1111Generator;
