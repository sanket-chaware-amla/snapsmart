import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, Camera, X, Loader2,
  FileText, FileSpreadsheet, File, FileImage,
  Sparkles, ShoppingCart, Eye, ArrowRight, Zap
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:3333';

export default function HomePage({ onCartCreated }) {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [fileName, setFileName] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff', '.pdf', '.xlsx', '.xls', '.csv', '.txt', '.doc', '.docx'];
  const SUPPORTED_MIME_PREFIXES = ['image/', 'application/pdf', 'application/vnd.openxmlformats', 'application/vnd.ms-excel', 'application/msword', 'text/csv', 'text/plain'];

  const isFileSupported = (f) => {
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    return SUPPORTED_EXTENSIONS.includes(ext) || SUPPORTED_MIME_PREFIXES.some(prefix => f.type.startsWith(prefix));
  };

  const getFileIcon = (mimeType) => {
    if (mimeType === 'application/pdf') return FileText;
    if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel') || mimeType === 'text/csv') return FileSpreadsheet;
    if (mimeType?.includes('word') || mimeType === 'application/msword') return FileText;
    if (mimeType === 'text/plain') return FileText;
    if (mimeType?.startsWith('image/')) return FileImage;
    return File;
  };

  // ─── Drag & Drop ──────────────────────────────
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (isFileSupported(droppedFile)) {
        handleFileSelect(droppedFile);
      } else {
        setError('Unsupported file type.');
      }
    }
  };

  const handleFileSelect = (selectedFile) => {
    setError(null);
    setFile(selectedFile);
    setFileName(selectedFile.name);
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setFilePreview(null);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  // ─── Camera ───────────────────────────────────
  const startCamera = async () => {
    setError(null);
    setIsCameraActive(true);
    setFile(null);
    setFilePreview(null);
    setFileName(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setIsCameraActive(false);
      setError('Unable to access camera.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setFilePreview(dataUrl);
      canvas.toBlob((blob) => {
        const capturedFile = new File([blob], 'captured-receipt.jpg', { type: 'image/jpeg' });
        setFile(capturedFile);
        setFileName(capturedFile.name);
      }, 'image/jpeg');
      stopCamera();
    }
  };

  const clearSelection = () => {
    setFile(null);
    setFilePreview(null);
    setFileName(null);
    setError(null);
    stopCamera();
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // ─── Submit to API ────────────────────────────
  const processFile = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);

    const steps = [
      '🤖 AI is reading your document...',
      '🔍 Extracting product names & quantities...',
      '📦 Matching against product catalog...',
      '🛒 Building your smart cart...'
    ];

    let stepIdx = 0;
    setProcessingStep(steps[0]);
    const interval = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, steps.length - 1);
      setProcessingStep(steps[stepIdx]);
    }, 1500);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/image-to-cart`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Processing failed.');
      }

      const data = await response.json();
      clearInterval(interval);

      if (onCartCreated) {
        onCartCreated(data.sessionId, data.exactMatchCount + data.ambiguousCount);
      }

      // Navigate to cart
      navigate(`/cart/${data.sessionId}`);

    } catch (err) {
      clearInterval(interval);
      setError(err.message || 'Failed to process file.');
    } finally {
      setIsLoading(false);
      setProcessingStep('');
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge">
          <Zap size={14} />
          <span>Powered by Google Gemini AI</span>
        </div>
        <h1 className="hero-title">
          Turn any list into a
          <span className="text-gradient"> Smart Cart</span>
        </h1>
        <p className="hero-subtitle">
          Upload a handwritten list, receipt, invoice, PDF, or spreadsheet — our AI extracts products
          and instantly matches them to our catalog.
        </p>
      </section>

      {/* Main Upload Area */}
      <section className="upload-section glass-card">
        <div className="upload-header">
          <h2>📸 Quick Order from Image</h2>
          <div className="upload-actions">
            <button
              className="btn-outline"
              onClick={startCamera}
              disabled={isLoading}
            >
              <Camera size={16} />
              <span>Camera</span>
            </button>
            <button
              className="btn-outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
            >
              <Upload size={16} />
              <span>Upload</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf,.xlsx,.xls,.csv,.txt,.doc,.docx"
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {/* Camera view */}
        {isCameraActive && (
          <div className="scanner-container" style={{ animation: 'pulse-glow 2s infinite' }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div className="camera-controls">
              <button className="btn-capture" onClick={capturePhoto}>
                <Camera size={18} /> Take Photo
              </button>
              <button className="btn-cancel" onClick={stopCamera}>Cancel</button>
            </div>
          </div>
        )}

        {/* Drag & Drop Zone */}
        {!filePreview && !fileName && !isCameraActive && (
          <div
            className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={48} color="#818cf8" style={{ marginBottom: '1.25rem', opacity: 0.8 }} />
            <p className="upload-zone-title">Drag and drop your file here</p>
            <p className="upload-zone-subtitle">
              Images, PDF, Excel, CSV, Word docs, handwritten bills & more
            </p>
            <div className="format-badges">
              {['JPG', 'PNG', 'PDF', 'XLSX', 'CSV', 'DOCX', 'TXT'].map(fmt => (
                <span key={fmt} className="format-badge">{fmt}</span>
              ))}
            </div>
            <button type="button" className="btn-browse">Browse Files</button>
          </div>
        )}

        {/* File Preview */}
        {(filePreview || fileName) && !isCameraActive && (
          <div className="file-preview-section">
            <div className="file-preview-header">
              <span className="file-name-tag">{fileName}</span>
              {!isLoading && (
                <button className="btn-clear" onClick={clearSelection}>
                  <X size={16} /> Remove
                </button>
              )}
            </div>

            {filePreview ? (
              <div className="scanner-container">
                <img src={filePreview} alt="Preview" className="scanner-image" />
                {isLoading && (
                  <div className="scanner-overlay">
                    <div className="scanner-line" />
                  </div>
                )}
              </div>
            ) : (
              <div className="file-icon-preview">
                {isLoading && (
                  <div className="scanner-overlay">
                    <div className="scanner-line" />
                  </div>
                )}
                {React.createElement(getFileIcon(file?.type), { size: 56, color: '#818cf8', style: { opacity: 0.8 } })}
                <p className="file-type-label">{file?.type || 'Unknown'} • {file ? (file.size / 1024).toFixed(1) + ' KB' : ''}</p>
              </div>
            )}

            {/* Processing State */}
            {isLoading && (
              <div className="processing-overlay">
                <Loader2 size={28} className="spin" />
                <p className="processing-text">{processingStep}</p>
              </div>
            )}

            {/* Extract Button */}
            {!isLoading && (
              <button className="btn-primary btn-extract" onClick={processFile}>
                <Sparkles size={18} />
                Extract & Build Cart
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="error-banner">
            <p>{error}</p>
          </div>
        )}
      </section>

      {/* Feature Cards */}
      <section className="features-grid">
        <div className="feature-card glass-card" onClick={() => navigate('/visual-search')}>
          <Eye size={32} color="#22d3ee" />
          <h3>Visual Product Search</h3>
          <p>Snap a photo of any product — AI identifies it and finds matches in our catalog.</p>
          <span className="feature-link">Try it <ArrowRight size={14} /></span>
        </div>
        <div className="feature-card glass-card">
          <ShoppingCart size={32} color="#10b981" />
          <h3>Smart Cart</h3>
          <p>Auto-matched products go straight to cart. Ambiguous matches let you pick the right one.</p>
        </div>
        <div className="feature-card glass-card">
          <FileText size={32} color="#f472b6" />
          <h3>Any Format</h3>
          <p>Handwritten lists, printed receipts, PDFs, Excel files — we handle them all.</p>
        </div>
      </section>

      {/* How it Works */}
      <section className="how-it-works glass-card">
        <h2>How It Works</h2>
        <div className="steps-grid">
          <div className="step">
            <div className="step-number">1</div>
            <h4>Upload</h4>
            <p>Take a photo or upload any document with product information</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">2</div>
            <h4>AI Extract</h4>
            <p>Gemini reads and extracts product names & quantities</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">3</div>
            <h4>Catalog Match</h4>
            <p>Fuzzy matching finds products in our store catalog</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step">
            <div className="step-number">4</div>
            <h4>Smart Cart</h4>
            <p>Review matched products, resolve ambiguities, and checkout</p>
          </div>
        </div>
      </section>
    </div>
  );
}
