import { useState, useEffect } from "react";
import api from "../api";
import "./PDFConverter.css";

export default function PDFConverter() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [isValidUrl, setIsValidUrl] = useState(false);
  const [recentUrls, setRecentUrls] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [convertMode, setConvertMode] = useState("text"); // 'text' or 'full'

  // Load recent URLs from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("recentUrls");
    if (saved) {
      setRecentUrls(JSON.parse(saved));
    }
  }, []);

  // Validate URL in real-time
  useEffect(() => {
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    setIsValidUrl(urlPattern.test(url.trim()));
  }, [url]);

  const saveToRecent = (newUrl) => {
    const updated = [newUrl, ...recentUrls.filter(u => u !== newUrl)].slice(0, 5);
    setRecentUrls(updated);
    localStorage.setItem("recentUrls", JSON.stringify(updated));
  };

  const handleConvert = async (mode) => {
    if (!url.trim()) {
      setMsg("⚠️ Please enter a valid blog URL!");
      return;
    }

    if (!isValidUrl) {
      setMsg("⚠️ Please enter a valid URL format!");
      return;
    }

    setLoading(true);
    setMsg("");
    setShowConfetti(false);

    try {
      const endpoint = mode === "full" ? "/pdf/convert" : "/pdf/generate";

      const response = await api.post(
        endpoint,
        { url },
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = "blog.pdf";
      link.click();

      setMsg("✓ PDF downloaded successfully!");
      setShowConfetti(true);
      saveToRecent(url);

      // Hide confetti after 3 seconds
      setTimeout(() => setShowConfetti(false), 3000);
    } catch (error) {
      // Handle timeout and network errors explicitly for better UX
      if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
        setMsg('✗ PDF conversion timed out. Try Full Render or try again.');
      } else if (error.response && error.response.data && error.response.data.message) {
        setMsg(error.response.data.message);
      } else {
        setMsg('✗ PDF conversion failed! Check server status and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      console.error("Failed to read clipboard:", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading && isValidUrl) {
      handleConvert(convertMode);
    }
  };

  return (
    <div className="pdf-wrapper">
      {loading && (
        <div className="loader-overlay">
          <div className="loader-container">
            <div className="loader"></div>
            <p className="loader-text">Converting your blog to PDF... 0%</p>
          </div>
        </div>
      )}

      {showConfetti && <div className="confetti-container">
        {[...Array(50)].map((_, i) => (
          <div key={i} className="confetti" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 0.5}s`,
            backgroundColor: ['#667eea', '#764ba2', '#f093fb', '#4facfe'][Math.floor(Math.random() * 4)]
          }} />
        ))}
      </div>}

      <div className="pdf-box">
        <div className="pdf-icon-container">
          <span className="pdf-icon">🚀</span>
        </div>
        
        <h2 className="pdf-title">Convert Blog to PDF</h2>
        <p className="pdf-subtitle">Transform any blog into a beautiful PDF document</p>

        <div className="input-container">
          <input
            aria-label="Blog URL Input"
            type="text"
            placeholder="Paste any blog URL here..."
            value={url}
            disabled={loading}
            onChange={(e) => setUrl(e.target.value)}
            onKeyPress={handleKeyPress}
            className={isValidUrl && url ? "valid" : ""}
          />
          <button 
            className="paste-btn" 
            onClick={handlePaste}
            disabled={loading}
            title="Paste from clipboard (Ctrl+V)"
          >
            📋
          </button>
          {isValidUrl && url && (
            <span className="valid-indicator">✓</span>
          )}
        </div>

        <div className="mode-toggle">
          <button 
            className={`toggle-btn ${convertMode === 'text' ? 'active' : ''}`}
            onClick={() => {
              setConvertMode('text');
              if (!url.trim()) {
                setMsg("⚠️ Please enter a valid blog URL!");
              } else {
                handleConvert('text');
              }
            }}
            disabled={loading}
          >
            <span className="toggle-icon">📝</span>
            <span>Fast Text PDF</span>
          </button>
          <button 
            className={`toggle-btn ${convertMode === 'full' ? 'active' : ''}`}
            onClick={() => setConvertMode('full')}
            disabled={loading}
          >
            <span className="toggle-icon">🖼️</span>
            <span>Full Render</span>
          </button>
        </div>

        <button 
          className="convert-btn" 
          disabled={loading || !isValidUrl || !url}
          onClick={() => handleConvert(convertMode)}
        >
          {loading ? (
            <>
              <span className="btn-spinner"></span>
              Converting...
            </>
          ) : (
            <>
              <span>Convert to PDF</span>
              <span className="btn-icon">→</span>
            </>
          )}
        </button>

        {msg && (
          <div aria-live="polite" className={`status-msg ${msg.includes('✓') ? 'success' : 'error'}`}>
            {msg}
          </div>
        )}

        {recentUrls.length > 0 && !loading && (
          <div className="recent-section">
            <h3 className="recent-title">Recent Conversions</h3>
            <div className="recent-list">
              {recentUrls.map((recentUrl, idx) => (
                <div 
                  key={idx} 
                  className="recent-item"
                  onClick={() => setUrl(recentUrl)}
                  title={recentUrl}
                >
                  <span className="recent-icon">🔗</span>
                  <span className="recent-url">{recentUrl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="keyboard-hint">
          <span>💡 Press <kbd>Enter</kbd> to convert • <kbd>Ctrl+V</kbd> to paste</span>
        </div>
      </div>

      {/* Floating particles */}
      <div className="particles">
        <div className="particle" style={{top: '10%', left: '10%', animationDelay: '0s'}}>📄</div>
        <div className="particle" style={{top: '20%', left: '80%', animationDelay: '2s'}}>📝</div>
        <div className="particle" style={{top: '70%', left: '15%', animationDelay: '4s'}}>📋</div>
        <div className="particle" style={{top: '80%', left: '85%', animationDelay: '6s'}}>📑</div>
      </div>
    </div>
  );
}