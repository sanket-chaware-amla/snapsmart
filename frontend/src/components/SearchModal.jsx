import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ShoppingCart, Loader2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3333';

export default function SearchModal({ isOpen, onClose, onAddProduct, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (isOpen && initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, [isOpen, initialQuery]);

  const performSearch = async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/catalog/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      setResults(data.results || []);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(val), 300);
  };

  const handleAdd = (product) => {
    onAddProduct(product);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Search Products</h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-search-input">
          <Search size={18} className="search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search by product name, category..."
          />
        </div>

        <div className="modal-results">
          {isSearching && (
            <div className="modal-loading">
              <Loader2 size={24} className="spin" />
              <span>Searching...</span>
            </div>
          )}

          {!isSearching && results.length === 0 && query.length >= 2 && (
            <div className="modal-empty">
              <p>No products found for "{query}"</p>
            </div>
          )}

          {!isSearching && results.length === 0 && query.length < 2 && (
            <div className="modal-empty">
              <p>Type at least 2 characters to search</p>
            </div>
          )}

          {results.map((product) => (
            <div key={product.id} className="modal-result-item">
              <img src={product.image} alt={product.name} />
              <div className="modal-result-info">
                <span className="modal-result-name">{product.name}</span>
                <span className="modal-result-meta">
                  {product.category} • SKU: {product.sku}
                </span>
              </div>
              <div className="modal-result-actions">
                <span className="modal-result-price">₹{product.price}</span>
                <button className="btn-add-small" onClick={() => handleAdd(product)}>
                  <ShoppingCart size={14} />
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
