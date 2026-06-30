import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye, Upload, Camera, Loader2, X, Search,
  ShoppingCart, ArrowRight, Sparkles
} from 'lucide-react';
import ProductCard from '../components/ProductCard';

const API_BASE_URL = 'http://localhost:3333';

export default function VisualSearchPage() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    setError(null);
    setResults(null);
    setFile(selectedFile);
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const clearSelection = () => {
    setFile(null);
    setFilePreview(null);
    setResults(null);
    setError(null);
  };

  const performSearch = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/visual-search`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Visual search failed.');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message || 'Failed to identify product.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="visual-search-page">
      {/* Header */}
      <section className="vs-hero">
        <Eye size={40} color="#22d3ee" style={{ marginBottom: '1rem' }} />
        <h1>
          Visual Product <span className="text-gradient">Search</span>
        </h1>
        <p>
          See a product you like? Take a photo — our AI will identify it
          and find matches in our catalog.
        </p>
      </section>

      <div className="vs-layout">
        {/* Upload Panel */}
        <div className="vs-upload-panel glass-card">
          <h3>Upload Product Photo</h3>

          {!filePreview && (
            <div
              className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={48} color="#22d3ee" style={{ marginBottom: '1rem', opacity: 0.8 }} />
              <p className="upload-zone-title">Drop a product photo here</p>
              <p className="upload-zone-subtitle">
                Take a photo of any product to find it in our store
              </p>
              <button type="button" className="btn-browse">Browse Photos</button>
            </div>
          )}

          {filePreview && (
            <div className="vs-preview">
              <div className="vs-preview-header">
                {!isLoading && (
                  <button className="btn-clear" onClick={clearSelection}>
                    <X size={16} /> Remove
                  </button>
                )}
              </div>
              <div className="scanner-container">
                <img src={filePreview} alt="Product preview" className="scanner-image" />
                {isLoading && (
                  <div className="scanner-overlay">
                    <div className="scanner-line" />
                  </div>
                )}
              </div>

              {isLoading && (
                <div className="processing-overlay">
                  <Loader2 size={24} className="spin" />
                  <p>🔍 AI is identifying the product...</p>
                </div>
              )}

              {!isLoading && !results && (
                <button className="btn-primary" onClick={performSearch} style={{ marginTop: '1rem', width: '100%' }}>
                  <Search size={18} />
                  Identify Product
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            style={{ display: 'none' }}
          />

          {error && (
            <div className="error-banner" style={{ marginTop: '1rem' }}>
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="vs-results-panel">
          {!results && !isLoading && (
            <div className="vs-empty glass-card">
              <Eye size={48} color="#334155" />
              <h3>No search yet</h3>
              <p>Upload a product photo on the left to get started</p>
            </div>
          )}

          {results && (
            <div className="vs-results animate-slide-up">
              {/* AI Identification */}
              <div className="vs-identification glass-card">
                <div className="vs-id-header">
                  <Sparkles size={20} color="#818cf8" />
                  <h3>AI Identified</h3>
                </div>
                <h2 className="vs-id-name">{results.identification.product_name}</h2>
                <p className="vs-id-category">{results.identification.category}</p>
                <p className="vs-id-desc">{results.identification.description}</p>
                {results.identification.search_terms && (
                  <div className="vs-id-tags">
                    {results.identification.search_terms.map((term, i) => (
                      <span key={i} className="format-badge">{term}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Matched Products */}
              <div className="vs-matched">
                <h3>
                  {results.results.length > 0
                    ? `${results.results.length} Products Found in Catalog`
                    : 'No Matches in Catalog'}
                </h3>
                <div className="vs-products-grid">
                  {results.results.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      showMatchScore={true}
                      onAddToCart={() => {
                        // For visual search, we could create a quick cart
                        alert(`Added "${product.name}" to cart! (In the full IdeaFest demo, this would add to a Znode cart)`);
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Search Again */}
              <button className="btn-outline" onClick={clearSelection} style={{ width: '100%' }}>
                <Search size={16} />
                Search Another Product
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
