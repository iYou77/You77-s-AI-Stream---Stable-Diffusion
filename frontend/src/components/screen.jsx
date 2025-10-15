import React, { useState } from "react";
// Assurez-vous que Tailwind CSS est correctement configuré dans votre projet.

const Screen = () => {
  const [status, setStatus] = useState("idle"); // 'idle', 'starting', 'running', 'stopping'
  const [errorMessage, setErrorMessage] = useState(null);

  // Fonction pour simuler l'appel à votre backend pour démarrer la capture
  const startScreen = async () => {
    setStatus("starting");
    setErrorMessage(null);

    // Bloc try/catch pour une gestion d'erreur robuste
    try {
      const response = await fetch("http://localhost:5001/start-screen", {
        method: "POST",
      });
      const data = await response.json();

      if (response.ok) {
        if (data.status === "already running") {
          setStatus("running");
          setErrorMessage("The screen capture is already running.");
        } else {
          setStatus("running");
        }
      } else {
        setStatus("idle");
        setErrorMessage(data.error || "Failed to start screen capture.");
      }
    } catch (err) {
      console.error("Error starting screen capture:", err);
      setStatus("idle");
      setErrorMessage(`Network error: Could not connect to the server.`);
    }
  };

  // Fonction pour simuler l'appel à votre backend pour arrêter la capture
  const stopScreen = async () => {
    setStatus("stopping");
    setErrorMessage(null);

    // Bloc try/catch pour une gestion d'erreur robuste
    try {
      const response = await fetch("http://localhost:5001/stop-screen", {
        method: "POST",
      });
      const data = await response.json();

      if (response.ok) {
        setStatus("idle");
      } else {
        setStatus("running");
        setErrorMessage(data.error || "Failed to stop screen capture.");
      }
    } catch (err) {
      console.error("Error stopping screen capture:", err);
      setStatus("running");
      setErrorMessage(`Network error: Could not connect to the server.`);
    }
  };

  const isIdle = status === "idle";
  const isRunning = status === "running";
  const isProcessing = status === "starting" || status === "stopping";

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-950 font-sans p-4">
      <div className="flex flex-col items-center p-8 bg-gray-800 rounded-2xl shadow-2xl max-w-xl w-full text-center space-y-6 transform transition-all duration-500">
        
        {/* Titre et description avec dégradé */}
        <h2 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400 mb-2">
          Screen Capture
        </h2>
        <p className="text-gray-400 text-base sm:text-lg max-w-sm">
          Démarrez ou arrêtez le processus de capture d'écran pour le flux StreamDiffusion.
        </p>

        {/* Espace de visualisation du statut */}
        <div className="w-full h-40 bg-gray-700 rounded-xl flex items-center justify-center overflow-hidden border-2 border-gray-600">
          {isIdle && (
            <p className="text-gray-500 text-lg sm:text-xl font-medium">Prêt à démarrer.</p>
          )}
          {isRunning && (
            <div className="flex flex-col items-center space-y-2 text-green-400">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <p className="font-semibold animate-pulse text-lg">
                Capture d'écran en cours...
              </p>
            </div>
          )}
          {isProcessing && (
            <div className="flex flex-col items-center space-y-2 text-blue-400">
              <svg className="animate-spin h-8 w-8 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="font-semibold text-lg">{status === "starting" ? "Démarrage..." : "Arrêt..."}</p>
            </div>
          )}
        </div>

        {/* Zone des boutons d'action */}
        <div className="flex justify-center w-full">
          {isIdle ? (
            <button
              onClick={startScreen}
              disabled={isProcessing}
              className="px-8 py-3 font-semibold text-white rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl
              bg-gradient-to-r from-green-500 to-green-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {/* Icône de démarrage SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5z" />
              </svg>
              <span>Démarrer la capture</span>
            </button>
          ) : (
            <button
              onClick={stopScreen}
              disabled={isProcessing}
              className="px-8 py-3 font-semibold text-white rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl
              bg-gradient-to-r from-red-500 to-red-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {/* Icône d'arrêt SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 012 0v4a1 1 0 11-2 0V7zm0 6a1 1 0 112 0v2a1 1 0 11-2 0v-2z" clipRule="evenodd" />
              </svg>
              <span>Arrêter la capture</span>
            </button>
          )}
        </div>

        {/* Messages d'état et d'erreur */}
        <div className="mt-4 text-center w-full">
          {errorMessage && (
            <p className="text-red-400 font-semibold transition-opacity duration-500 opacity-100">
              <strong>Erreur :</strong> {errorMessage}
            </p>
          )}
        </div>

      </div>
    </div>
  );
};

export default Screen;
