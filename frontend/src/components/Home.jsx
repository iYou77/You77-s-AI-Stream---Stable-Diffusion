import React from 'react';

function Home({ userName }) {
  return (
    <div style={{ 
      padding: '60px 20px', // Increased padding
      maxWidth: '900px', // Slightly wider
      margin: '40px auto', 
      textAlign: 'center', 
      background: 'linear-gradient(145deg, #1a1a2e, #16213e)', // Dark, futuristic gradient
      borderRadius: '15px', 
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 0 5px rgba(97, 218, 251, 0.1)', // Deeper shadow with a subtle glow
      color: '#e0e0e0', // Lighter text for contrast
      fontFamily: '"Inter", sans-serif', // Modern font
      border: '1px solid #3a3a5a' // Subtle border
    }}>
      <h2 style={{ 
        color: '#61dafb', // Vibrant blue for main titles
        fontSize: '3em', // Larger font size
        marginBottom: '20px', 
        textShadow: '0 0 15px rgba(97, 218, 251, 0.6)', // Glowing text effect
        letterSpacing: '2px' // Spaced out letters
      }}>
        Welcome to Diffusion AI!
      </h2>
      {userName && (
        <p style={{ 
          fontSize: '1.8em', 
          color: '#aaffaa', // Green for welcome message
          marginBottom: '40px',
          fontWeight: 'bold'
        }}>
          Hello, {userName}!
        </p>
      )}
      <p style={{ 
        fontSize: '1.2em', 
        lineHeight: '1.8', 
        marginBottom: '40px',
        color: '#c0c0c0' // Slightly darker text for body
      }}>
        Dive into the cutting-edge world of Artificial Intelligence. Our platform empowers you to generate stunning visuals with advanced diffusion models, transforming your ideas into captivating imagery in real-time or with precise control.
      </p>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '40px', // Increased gap
        flexWrap: 'wrap', 
        marginBottom: '50px' 
      }}>
        {/* StreamDiffusion Card */}
        <div style={{ 
          flex: '1', 
          minWidth: '300px', // Wider cards
          padding: '30px', 
          border: '1px solid #4a4a6a', 
          borderRadius: '12px', 
          background: 'linear-gradient(160deg, #2a2a4a, #1f1f3f)', // Card specific gradient
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(76, 175, 80, 0.1)', // Card shadow with subtle green glow
          transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
          cursor: 'pointer'
        }}
        onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.6), 0 0 0 3px rgba(76, 175, 80, 0.3)'; }}
        onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(76, 175, 80, 0.1)'; }}
        >
          <h3 style={{ 
            color: '#4CAF50', // Green for StreamDiffusion title
            marginBottom: '15px', 
            fontSize: '1.8em', 
            letterSpacing: '1px' 
          }}>
            StreamDiffusion (Webcam)
          </h3>
          <p style={{ 
            fontSize: '1.05em', 
            color: '#d0d0d0', 
            lineHeight: '1.7' 
          }}>
            Experience **real-time, lightning-fast image generation** from your webcam. Ideal for interactive art, dynamic virtual backgrounds, and live visual effects. Click "StreamDiffusion (Webcam)" in the navigation to launch the real-time interface.
          </p>
        </div>

        {/* A1111 Generator Card */}
        <div style={{ 
          flex: '1', 
          minWidth: '300px', 
          padding: '30px', 
          border: '1px solid #4a4a6a', 
          borderRadius: '12px', 
          background: 'linear-gradient(160deg, #2a2a4a, #1f1f3f)', // Card specific gradient
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(255, 193, 7, 0.1)', // Card shadow with subtle yellow glow
          transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
          cursor: 'pointer'
        }}
        onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.6), 0 0 0 3px rgba(255, 193, 7, 0.3)'; }}
        onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(255, 193, 7, 0.1)'; }}
        >
          <h3 style={{ 
            color: '#ffc107', // Yellow for A1111 title
            marginBottom: '15px', 
            fontSize: '1.8em', 
            letterSpacing: '1px' 
          }}>
            A1111 Generator
          </h3>
          <p style={{ 
            fontSize: '1.05em', 
            color: '#d0d0d0', 
            lineHeight: '1.7' 
          }}>
            Unlock the comprehensive power of **AUTOMATIC1111 Stable Diffusion**. Generate high-fidelity images from detailed text prompts (Txt2Img) or creatively transform existing images (Img2Img) with unparalleled control over every parameter.
          </p>
        </div>

        {/* NEW: Realtime Txt2Img Card */}
        <div style={{ 
          flex: '1', 
          minWidth: '300px', 
          padding: '30px', 
          border: '1px solid #4a4a6a', 
          borderRadius: '12px', 
          background: 'linear-gradient(160deg, #2a2a4a, #1f1f3f)', // Card specific gradient
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(97, 218, 251, 0.1)', // Subtle blue glow
          transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
          cursor: 'pointer'
        }}
        onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.6), 0 0 0 3px rgba(97, 218, 251, 0.3)'; }}
        onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(97, 218, 251, 0.1)'; }}
        >
          <h3 style={{ 
            color: '#61dafb', // Blue for Realtime Txt2Img title
            marginBottom: '15px', 
            fontSize: '1.8em', 
            letterSpacing: '1px' 
          }}>
            Realtime Txt2Img
          </h3>
          <p style={{ 
            fontSize: '1.05em', 
            color: '#d0d0d0', 
            lineHeight: '1.7' 
          }}>
            Generate images from text prompts in **real-time** using a dedicated StreamDiffusion backend. Ideal for rapid prototyping and creative exploration based solely on text input.
          </p>
        </div>
      </div>
      <p style={{ fontSize: '1.1em', color: '#aaa' }}>
        Begin your creative journey by selecting a generator from the navigation bar!
      </p>
    </div>
  );
}

export default Home;
