import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Camera, 
  RefreshCw, 
  Check, 
  Copy, 
  Plus, 
  Minus, 
  Trash2, 
  List, 
  Table, 
  Code, 
  AlertCircle, 
  X,
  FileImage,
  Loader2
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000';

function App() {
  const [image, setImage] = useState(null); // stores file or blob object
  const [imagePreview, setImagePreview] = useState(null); // stores data URL for rendering
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [extractedData, setExtractedData] = useState([]);
  const [activeTab, setActiveTab] = useState('cards'); // 'cards' | 'table' | 'json'
  const [isCopied, setIsCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  // Handle Drag Over
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle Drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        handleFileSelect(file);
      } else {
        setError('Please drop an image file (PNG, JPG, WEBP).');
      }
    }
  };

  // Process selected file
  const handleFileSelect = (file) => {
    setError(null);
    setImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // File change handler
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  // Trigger camera activation
  const startCamera = async () => {
    setError(null);
    setIsCameraActive(true);
    setImage(null);
    setImagePreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setIsCameraActive(false);
      setError("Unable to access camera. Please upload an image or check permissions.");
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Capture frame from video stream
  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);

      // Convert to blob for server transmission
      canvas.toBlob((blob) => {
        const file = new File([blob], "captured-receipt.jpg", { type: "image/jpeg" });
        setImage(file);
      }, 'image/jpeg');

      stopCamera();
    }
  };

  // Cancel camera view
  const cancelCamera = () => {
    stopCamera();
  };

  // Clear current image and state
  const clearSelection = () => {
    setImage(null);
    setImagePreview(null);
    setError(null);
    stopCamera();
  };

  // Send request to Express API
  const analyzeImage = async () => {
    if (!image) return;
    
    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', image);

    try {
      const response = await fetch(`${API_BASE_URL}/api/extract`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setExtractedData(data);
      // Automatically switch to card list view on successful load
      setActiveTab('cards');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to extract items from the image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // List editing functions
  const updateQuantity = (index, delta) => {
    const updated = [...extractedData];
    const newQty = Math.max(0, updated[index].quantity + delta);
    if (newQty === 0) {
      // Confirm deletion or just delete
      deleteItem(index);
    } else {
      updated[index].quantity = newQty;
      setExtractedData(updated);
    }
  };

  const updateItemName = (index, newName) => {
    const updated = [...extractedData];
    updated[index].name = newName;
    setExtractedData(updated);
  };

  const deleteItem = (index) => {
    const updated = extractedData.filter((_, i) => i !== index);
    setExtractedData(updated);
  };

  const addItem = () => {
    setExtractedData([...extractedData, { name: 'New Item', quantity: 1 }]);
  };

  // Copy raw JSON to clipboard
  const copyJsonToClipboard = () => {
    const jsonStr = JSON.stringify(extractedData, null, 2);
    navigator.clipboard.writeText(jsonStr)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  };

  // Cleanup camera stream when component unmounts
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Syntax highlighting helper for JSON display
  const highlightJSON = (json) => {
    if (typeof json !== 'string') {
      json = JSON.stringify(json, undefined, 2);
    }
    // Escape HTML
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      function (match) {
        let cls = 'json-value-number';
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'json-key';
          } else {
            cls = 'json-value-string';
          }
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
            Snap<span className="text-gradient">Smart</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Extract shopping lists & bills with Google Gemini Vision
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={startCamera} 
            className="glass-card" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.5rem', 
              cursor: 'pointer',
              background: isCameraActive ? 'rgba(99, 102, 241, 0.15)' : 'var(--card-bg)',
              fontWeight: 500
            }}
            disabled={isLoading}
          >
            <Camera size={18} color={isCameraActive ? '#818cf8' : '#fff'} />
            <span>Use Camera</span>
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="glass-card" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.5rem', 
              cursor: 'pointer',
              fontWeight: 500
            }}
            disabled={isLoading}
          >
            <Upload size={18} />
            <span>Upload Image</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />
        </div>
      </header>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        
        {/* Left Panel: Camera capture / Image preview */}
        <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minHeight: '400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Source Input</h2>
            {imagePreview && !isLoading && (
              <button 
                onClick={clearSelection} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: '#94a3b8', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '0.25rem' 
                }}
              >
                <X size={16} /> Clear
              </button>
            )}
          </div>

          {/* Camera Stream View */}
          {isCameraActive && (
            <div className="scanner-container" style={{ animation: 'pulse-glow 2s infinite' }}>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', bottom: '1rem', display: 'flex', gap: '1rem' }}>
                <button 
                  onClick={capturePhoto} 
                  style={{ 
                    background: '#fff', 
                    color: '#000', 
                    border: 'none', 
                    borderRadius: '9999px', 
                    padding: '0.75rem 1.5rem', 
                    fontWeight: 600, 
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                  }}
                >
                  <Camera size={18} /> Take Photo
                </button>
                <button 
                  onClick={cancelCamera} 
                  style={{ 
                    background: 'rgba(0,0,0,0.6)', 
                    color: '#fff', 
                    border: '1px solid rgba(255,255,255,0.2)', 
                    borderRadius: '9999px', 
                    padding: '0.75rem 1.5rem', 
                    fontWeight: 600, 
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Drag & Drop Upload Zone */}
          {!imagePreview && !isCameraActive && (
            <div 
              className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={48} color="#818cf8" style={{ marginBottom: '1.25rem', opacity: 0.8 }} />
              <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.5rem' }}>
                Drag and drop your image here
              </p>
              <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                Supports receipt photos, handwritten shopping lists, bills
              </p>
              <button 
                type="button" 
                style={{ 
                  marginTop: '1.5rem',
                  background: 'rgba(99, 102, 241, 0.15)',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                  color: '#c7d2fe',
                  padding: '0.5rem 1.25rem',
                  borderRadius: '0.5rem',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Browse Files
              </button>
            </div>
          )}

          {/* Uploaded Image Preview & Scanning Overlay */}
          {imagePreview && !isCameraActive && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="scanner-container">
                <img 
                  src={imagePreview} 
                  alt="List source preview" 
                  className="scanner-image"
                />
                {isLoading && (
                  <div className="scanner-overlay">
                    <div className="scanner-line"></div>
                  </div>
                )}
              </div>
              
              {!isLoading && (
                <button 
                  onClick={analyzeImage}
                  style={{ 
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                  }}
                >
                  <RefreshCw size={18} /> Extract Product List
                </button>
              )}
            </div>
          )}

          {/* Instructions when idle */}
          {!imagePreview && !isCameraActive && (
            <div style={{ color: '#64748b', fontSize: '0.875rem', marginTop: 'auto', borderTop: '1px solid var(--card-border)', paddingTop: '1rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '0.25rem', color: '#94a3b8' }}>How it works:</p>
              <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <li>Take a picture or upload an image of a product list/receipt.</li>
                <li>We process the image using Google Gemini 1.5 Flash Vision.</li>
                <li>Product names and quantities are parsed into dynamic structured JSON!</li>
              </ul>
            </div>
          )}
        </section>

        {/* Right Panel: AI Results display */}
        <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minHeight: '400px' }}>
          
          {/* Header tabs & title */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Extracted Data</h2>
            
            {extractedData.length > 0 && !isLoading && (
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', padding: '0.25rem' }}>
                <button 
                  onClick={() => setActiveTab('cards')}
                  style={{
                    background: activeTab === 'cards' ? 'rgba(255,255,255,0.1)' : 'none',
                    border: 'none',
                    borderRadius: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                  title="Card View"
                >
                  <List size={14} />
                  <span style={{ fontSize: '0.75rem' }}>Cards</span>
                </button>
                <button 
                  onClick={() => setActiveTab('table')}
                  style={{
                    background: activeTab === 'table' ? 'rgba(255,255,255,0.1)' : 'none',
                    border: 'none',
                    borderRadius: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                  title="Table View"
                >
                  <Table size={14} />
                  <span style={{ fontSize: '0.75rem' }}>Table</span>
                </button>
                <button 
                  onClick={() => setActiveTab('json')}
                  style={{
                    background: activeTab === 'json' ? 'rgba(255,255,255,0.1)' : 'none',
                    border: 'none',
                    borderRadius: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                  title="Raw JSON"
                >
                  <Code size={14} />
                  <span style={{ fontSize: '0.75rem' }}>JSON</span>
                </button>
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div style={{ 
              background: 'rgba(244, 63, 94, 0.1)', 
              border: '1px solid rgba(244, 63, 94, 0.2)',
              borderRadius: '0.5rem',
              padding: '1rem',
              color: '#fda4af',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem'
            }}>
              <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '0.125rem' }} />
              <div>
                <p style={{ fontWeight: 600 }}>Extraction Failed</p>
                <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{error}</p>
              </div>
            </div>
          )}

          {/* Loading / Analysing View */}
          {isLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, padding: '3rem 0', gap: '1rem' }}>
              <Loader2 size={36} className="animate-spin" style={{ color: '#818cf8', animation: 'spin 1.5s linear infinite' }} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontWeight: 600 }}>Gemini is scanning the image...</p>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  Locating items & mapping quantities
                </p>
              </div>
            </div>
          )}

          {/* Idle state */}
          {!isLoading && extractedData.length === 0 && !error && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, padding: '3rem 0', color: '#64748b', textAlign: 'center' }}>
              <FileImage size={48} style={{ marginBottom: '1rem', opacity: 0.4 }} />
              <p style={{ fontWeight: 500 }}>No items extracted yet</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Choose an image source on the left to start AI scanning
              </p>
            </div>
          )}

          {/* Extracted content presentation */}
          {!isLoading && extractedData.length > 0 && (
            <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '1.25rem' }}>
              
              {/* Tab 1: Cards list view */}
              {activeTab === 'cards' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                  {extractedData.map((item, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        background: 'rgba(255,255,255,0.03)', 
                        border: '1px solid rgba(255,255,255,0.05)',
                        borderRadius: '0.5rem',
                        padding: '0.75rem 1rem',
                        gap: '1rem'
                      }}
                    >
                      <input 
                        type="text" 
                        value={item.name} 
                        onChange={(e) => updateItemName(idx, e.target.value)}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          color: '#fff', 
                          fontSize: '0.95rem', 
                          fontWeight: 500, 
                          width: '100%',
                          outline: 'none',
                          padding: '0.125rem'
                        }}
                      />
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                        {/* Quantity controls */}
                        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '0.25rem', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <button 
                            onClick={() => updateQuantity(idx, -1)}
                            style={{ background: 'none', border: 'none', color: '#94a3b8', padding: '0.25rem 0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          >
                            <Minus size={12} />
                          </button>
                          <span style={{ fontSize: '0.875rem', fontWeight: 600, minWidth: '1.5rem', textAlign: 'center', padding: '0 0.25rem' }}>
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => updateQuantity(idx, 1)}
                            style={{ background: 'none', border: 'none', color: '#94a3b8', padding: '0.25rem 0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Delete action */}
                        <button 
                          onClick={() => deleteItem(idx)}
                          style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', opacity: 0.7, padding: '0.25rem' }}
                          title="Delete item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 2: Table view */}
              {activeTab === 'table' && (
                <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <th style={{ textAlign: 'left', padding: '0.75rem 0.5rem', color: '#94a3b8', fontWeight: 500 }}>Product Name</th>
                        <th style={{ textAlign: 'right', padding: '0.75rem 0.5rem', color: '#94a3b8', fontWeight: 500, width: '80px' }}>Quantity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {extractedData.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>{item.name}</td>
                          <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right', fontWeight: 600, color: '#c7d2fe' }}>{item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 3: JSON visualizer */}
              {activeTab === 'json' && (
                <div style={{ position: 'relative' }}>
                  <button 
                    onClick={copyJsonToClipboard}
                    style={{ 
                      position: 'absolute', 
                      top: '0.75rem', 
                      right: '0.75rem', 
                      background: 'rgba(255,255,255,0.07)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: isCopied ? '#10b981' : '#fff',
                      padding: '0.375rem 0.75rem',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      backdropFilter: 'blur(4px)'
                    }}
                  >
                    {isCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <pre 
                    dangerouslySetInnerHTML={{ __html: highlightJSON(extractedData) }} 
                    style={{ maxHeight: '420px', overflowY: 'auto' }}
                  />
                </div>
              )}

              {/* Footer action tools */}
              <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.825rem', color: '#94a3b8' }}>
                  Total Items: {extractedData.reduce((sum, item) => sum + item.quantity, 0)} ({extractedData.length} unique)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    onClick={addItem}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#fff',
                      borderRadius: '0.25rem',
                      padding: '0.375rem 0.75rem',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    <Plus size={12} /> Add Item
                  </button>
                </div>
              </div>

            </div>
          )}

        </section>

      </div>
      
      {/* Footer */}
      <footer style={{ marginTop: '4rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', color: '#475569', fontSize: '0.75rem' }}>
        <p>SnapSmart Proof of Concept &bull; Made with React + Express + Google Gemini API</p>
      </footer>
    </div>
  );
}

export default App;
