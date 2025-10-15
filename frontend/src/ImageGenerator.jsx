import React, { useRef, useEffect, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for the Home button

function ImageGenerator() {
  const userId = useRef(uuidv4());
  const ws = useRef(null);
  const navigate = useNavigate(); // Initialize navigate hook

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [prompt, setPrompt] = useState('a dog in space');
  const [isConnected, setIsConnected] = useState(false);
  const [webcamReady, setWebcamReady] = useState(false);
  const [webcamAttempted, setWebcamAttempted] = useState(false);
  const [webcamError, setWebcamError] = useState(null);
  const [streamError, setStreamError] = useState(null); // New state for stream errors

  // Function to capture and send a frame - use useCallback with specific dependencies
  const captureAndSendFrame = useCallback(() => {
    if (!webcamReady || !videoRef.current || !canvasRef.current || !ws.current || ws.current.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          const params = { prompt: prompt, input_mode: "image" };
          
          // Send the JSON parameters first
          ws.current.send(JSON.stringify(params));
          
          // Increased delay from 5ms to 10ms for better WebSocket message order processing
          await new Promise(resolve => setTimeout(resolve, 10)); 

          // Then send the image blob
          ws.current.send(blob); 
          console.log('ImageGenerator: Parameters and frame sent to backend.');
        } else {
          console.error('ImageGenerator: Failed to create blob from canvas.');
          setStreamError('Failed to capture image from webcam.');
        }
      }, 'image/jpeg', 0.8); // JPEG format, 80% quality
    } catch (error) {
      console.error('ImageGenerator: Error during captureAndSendFrame:', error);
      setStreamError('Failed to capture or send frame: ' + error.message);
    }
  }, [webcamReady, prompt]); // Dependencies: webcamReady and prompt state

  // Effect for WebSocket connection and message handling
  useEffect(() => {
    console.log('ImageGenerator: WebSocket useEffect mounted. User ID:', userId.current);

    const connectWebSocket = () => {
      // Prevent connecting if already open or connecting (this is crucial)
      if (ws.current && (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING)) {
        console.log("ImageGenerator: WebSocket already open or connecting, skipping new connection attempt.");
        return;
      }

      ws.current = new WebSocket(`ws://localhost:7860/api/ws/${userId.current}`);

      ws.current.onopen = () => {
        console.log('ImageGenerator: Control Channel Connected! WebSocket state:', ws.current.readyState);
        setIsConnected(true);
        setStreamError(null); // Clear any previous stream errors on successful connect
      };

      ws.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.status === 'send_frame') {
            if (webcamReady && ws.current.readyState === WebSocket.OPEN) {
                captureAndSendFrame();
            } else {
                console.warn('ImageGenerator: Skipping captureAndSendFrame: Webcam or WebSocket not fully ready yet.');
            }
          } else if (message.status === 'error') {
            console.error('ImageGenerator: Backend error:', message.message);
            setStreamError('Backend Error: ' + message.message);
          } else if (message.status === 'timeout') {
            console.warn('ImageGenerator: Session timed out:', message.message);
            setStreamError('Session timed out. Please refresh.');
          } else if (message.status === 'connected') { 
            console.log('ImageGenerator: Backend confirmed connection:', message.message);
          } else if (message.status === 'wait') { 
            console.log('ImageGenerator: Backend requested wait status.');
          }
        } catch (e) {
          console.error('ImageGenerator: Error parsing WebSocket message or during message handling:', e);
          setStreamError('WebSocket message error: ' + e.message);
        }
      };

      ws.current.onclose = (event) => {
        console.log('ImageGenerator: Control Channel Disconnected. Code:', event.code, 'Reason:', event.reason);
        setIsConnected(false);
        setStreamError(`WebSocket disconnected: Code ${event.code}, Reason: ${event.reason || 'No reason provided'}`);
        if (event.code !== 1000) {
          console.log("ImageGenerator: WebSocket closed abnormally, attempting to reconnect in 3 seconds...");
          setTimeout(connectWebSocket, 3000);
        }
      };

      ws.current.onerror = (error) => {
        console.error('ImageGenerator: Control Channel Error:', error);
        setIsConnected(false);
        setStreamError('WebSocket connection error. See console for details.');
        if (ws.current.readyState === WebSocket.CLOSED) {
          console.log("ImageGenerator: WebSocket error led to closed state, attempting reconnect.");
          setTimeout(connectWebSocket, 3000);
        }
      };
    };

    connectWebSocket(); // Initial connection attempt when component mounts

    // Cleanup function for WebSocket
    return () => {
      console.log('ImageGenerator: WebSocket cleanup on unmount.');
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.close(1000, "Component unmounted");
      }
    };
  }, []); 


  // useCallback for startWebcam with explicit control and delay
  const startWebcam = useCallback(async () => {
    setWebcamAttempted(true);
    setWebcamReady(false);
    setWebcamError(null);

    const videoElement = videoRef.current;
    if (!videoElement) {
      console.log('Webcam: videoRef.current is null when startWebcam is called (this should be rare now).');
      setWebcamError("Video element not ready for webcam.");
      return;
    }

    const handleCanPlayThrough = () => {
      console.log('Webcam: "canplaythrough" event fired on video element. Setting webcamReady to true.');
      setWebcamReady(true);
      videoElement.removeEventListener('canplaythrough', handleCanPlayThrough);
    };

    videoElement.removeEventListener('canplaythrough', handleCanPlayThrough);
    videoElement.addEventListener('canplaythrough', handleCanPlayThrough);

    try {
      console.log('Webcam: Attempting to call getUserMedia...');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      console.log('Webcam: getUserMedia successful. Stream obtained.');

      if (videoElement.srcObject) {
        videoElement.srcObject.getTracks().forEach(track => track.stop());
      }
      videoElement.srcObject = stream;

      console.log('Webcam: Small delay before play() to allow stream to buffer...');
      await new Promise(resolve => setTimeout(resolve, 500)); // 500ms delay

      console.log('Webcam: Attempting to play video element.');
      await videoElement.play();
      console.log('Webcam: Video play initiated.');

    } catch (err) {
      console.error('Webcam: ERROR accessing webcam or playing video:', err);
      let errorMessage = 'Could not access webcam: ' + err.message;
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        errorMessage = 'Webcam access denied. Please allow camera permissions for this site.';
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        errorMessage = 'No webcam found. Please ensure ManyCam/Iriun is running and selected.';
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        errorMessage = 'Webcam is already in use or otherwise unreadable. Please close other apps using it.';
      } else if (err.message.includes("interrupted by a new load request")) {
        errorMessage = 'Webcam stream interrupted. This can happen with virtual cameras. Please try again.';
      }
      setWebcamError(errorMessage);
      setWebcamReady(false);
    }
  }, []); 

  useEffect(() => {
    startWebcam();
  }, [startWebcam]); 

  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        console.log('Webcam: Cleaning up webcam stream on component unmount.');
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, []); 

  return (
    <div style={{ 
      padding: '40px 20px', 
      maxWidth: '900px', 
      margin: '40px auto', 
      textAlign: 'center', 
      background: 'linear-gradient(145deg, #1a1a2e, #16213e)', // Dark, futuristic gradient
      borderRadius: '15px', 
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 0 5px rgba(97, 218, 251, 0.1)', // Deeper shadow with a subtle glow
      color: '#e0e0e0', // Lighter text for contrast
      fontFamily: '"Inter", sans-serif', // Modern font
      border: '1px solid #3a3a5a' // Subtle border
    }}>
      <h1 style={{ 
        color: '#61dafb', 
        fontSize: '2.5em', 
        marginBottom: '15px', 
        textShadow: '0 0 10px rgba(97, 218, 251, 0.5)', 
        letterSpacing: '1px' 
      }}>
        StreamDiffusion (Webcam)
      </h1>
      <p style={{ 
        fontSize: '1.1em', 
        lineHeight: '1.6', 
        marginBottom: '30px',
        color: '#c0c0c0' 
      }}>
        Experience real-time AI image generation directly from your webcam feed.
      </p>

      {/* Home Button */}
      <button 
        onClick={() => navigate('/')} 
        style={{ 
          padding: '10px 20px', 
          backgroundColor: '#4CAF50', 
          color: 'white', 
          border: 'none', 
          borderRadius: '8px', 
          fontSize: '1em', 
          fontWeight: 'bold',
          cursor: 'pointer', 
          transition: 'background-color 0.3s ease, transform 0.2s ease',
          marginBottom: '30px',
          boxShadow: '0 4px 10px rgba(76, 175, 80, 0.4)'
        }}
        onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#45a049'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
        onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#4CAF50'; e.currentTarget.style.transform = 'translateY(0)'; }}
      >
        Back to Home
      </button>

      <div style={{ marginBottom: '25px' }}>
        <label htmlFor="prompt-input" style={{ display: 'block', marginBottom: '10px', fontSize: '1.1em', color: '#61dafb', fontWeight: 'bold' }}>Prompt:</label>
        <textarea
          id="prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows="3"
          placeholder="Enter your AI prompt here..."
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

      <div style={{ display: 'flex', gap: '25px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '30px' }}>
        <div style={{ 
          flex: '1', 
          minWidth: '300px', 
          border: '1px solid #4CAF50', 
          padding: '15px', 
          borderRadius: '12px', 
          background: 'linear-gradient(160deg, #2a2a4a, #1f1f3f)', 
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(76, 175, 80, 0.1)' 
        }}>
          <h3 style={{ color: '#aaffaa', marginBottom: '15px', fontSize: '1.5em' }}>Your Webcam Input</h3>
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            style={{ 
              width: '100%', 
              height: 'auto', 
              aspectRatio: '4/3', // Maintain aspect ratio
              backgroundColor: '#000', 
              border: '2px solid #61dafb', 
              borderRadius: '8px', 
              display: webcamReady ? 'block' : 'none',
              boxShadow: '0 0 15px rgba(97, 218, 251, 0.5)'
            }}
          ></video>
          <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
          {!webcamReady && (
              <p style={{ color: '#ffc107', marginTop: '15px' }}>{webcamError || (webcamAttempted ? 'Initializing webcam...' : 'Waiting for webcam access...')}</p>
          )}
          {webcamError && (
            <button 
              onClick={startWebcam} 
              style={{ 
                display: 'block', 
                margin: '15px auto 0 auto', 
                padding: '10px 20px', 
                fontSize: '0.9em', 
                backgroundColor: '#dc3545', 
                color: 'white', 
                border: 'none', 
                borderRadius: '5px', 
                cursor: 'pointer',
                boxShadow: '0 2px 5px rgba(0,0,0,0.3)'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#c82333'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#dc3545'}
            >
              Retry Webcam
            </button>
          )}
        </div>

        <div style={{ 
          flex: '1', 
          minWidth: '300px', 
          border: '1px solid #ffc107', 
          padding: '15px', 
          borderRadius: '12px', 
          background: 'linear-gradient(160deg, #2a2a4a, #1f1f3f)', 
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(255, 193, 7, 0.1)' 
        }}>
          <h3 style={{ color: '#ffc107', marginBottom: '15px', fontSize: '1.5em' }}>AI Generated Output</h3>
          <img
            src={isConnected ? `http://localhost:7860/api/stream/${userId.current}` : ''} 
            alt="AI Generated Output"
            style={{ 
              width: '100%', 
              height: 'auto', 
              aspectRatio: '4/3', // Maintain aspect ratio
              backgroundColor: '#000', 
              border: '2px solid #4CAF50', 
              borderRadius: '8px',
              boxShadow: '0 0 15px rgba(76, 175, 80, 0.5)'
            }}
          />
        </div>
      </div> 

      {(!isConnected || !webcamReady || streamError) ? ( 
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(40, 44, 52, 0.95)', // Slightly more opaque overlay
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8em', // Larger text
          color: '#61dafb',
          zIndex: 100,
          borderRadius: '15px', // Match container border radius
        }}>
          {streamError ? (
            <p style={{ color: 'red', fontSize: '0.9em', textAlign: 'center', marginBottom: '20px' }}>Error: {streamError}</p>
          ) : (
            'Loading AI Stream...'
          )}
          {(!webcamAttempted || webcamError) && !streamError && ( 
            <button 
              onClick={startWebcam} 
              style={{ 
                display: 'block', 
                margin: '20px auto', 
                padding: '12px 25px', 
                fontSize: '1.1em', 
                backgroundColor: '#007bff', 
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer',
                boxShadow: '0 4px 10px rgba(0, 123, 255, 0.4)'
              }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#0056b3'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#007bff'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              {webcamError ? 'Retry Webcam' : 'Start Webcam'}
            </button>
          )}
           {!isConnected && !streamError && ( 
            <p style={{ fontSize: '1em', marginTop: '15px' }}>Connecting to backend...</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default ImageGenerator;