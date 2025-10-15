import React, { useState } from 'react';

const A1111ImageUploader = () => {
  // Use state to manage the selected file, generated image, and text prompt
  const [file, setFile] = useState(null);
  const [outputImageSrc, setOutputImageSrc] = useState('');
  const [message, setMessage] = useState('');
  const [promptText, setPromptText] = useState(''); // New state for the text prompt

  // IMPORTANT: Change this URL if your A1111 instance is running on a different address.
  const a1111Url = 'http://127.0.0.1:7861/sdapi/v1/img2img';

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setOutputImageSrc('');
    setMessage('');
  };

  const handlePromptChange = (e) => {
    setPromptText(e.target.value);
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select an image file first.');
      return;
    }
    if (!promptText) {
      setMessage('Please enter a text prompt.');
      return;
    }

    setMessage('Uploading and processing... This may take a moment.');
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Image = reader.result.split(',')[1];

      // Use the new promptText state in the payload
      const payload = {
        init_images: [`data:image/png;base64,${base64Image}`],
        prompt: promptText, 
        denoising_strength: 0.75,
        steps: 20,
        cfg_scale: 7,
        width: 512,
        height: 512,
      };

      try {
        const response = await fetch(a1111Url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.images && result.images.length > 0) {
          const generatedImageBase64 = result.images[0];
          setOutputImageSrc(`data:image/png;base64,${generatedImageBase64}`);
          setMessage('Image generated successfully! ✨');
        } else {
          setMessage('Error: No image was returned by the API.');
        }

      } catch (error) {
        console.error('Error:', error);
        setMessage(`Failed to connect to A1111 API. Error: ${error.message}`);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '600px', margin: 'auto', textAlign: 'center' }}>
      <h1>A1111 Image Uploader</h1>
      <p>Select an image and enter a prompt to send to the `img2img` endpoint.</p>

      <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
        <textarea
          value={promptText}
          onChange={handlePromptChange}
          placeholder="Enter your prompt here..."
          rows="4"
          style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '1rem' }}
        />
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: '8px' }}
        />
        <button 
          onClick={handleUpload} 
          disabled={!file || !promptText} 
          style={{ marginLeft: '1rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', backgroundColor: '#4a90e2', color: 'white', cursor: 'pointer' }}
        >
          Process with A1111
        </button>
      </div>

      <p>{message}</p>

      {outputImageSrc && (
        <div style={{ marginTop: '2rem' }}>
          <h2>Generated Image</h2>
          <img src={outputImageSrc} alt="Generated from A1111" style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px' }} />
        </div>
      )}
    </div>
  );
};

export default A1111ImageUploader;