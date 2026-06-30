import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Check, AlertTriangle, XCircle, Plus, Minus, Trash2,
  Search, ShoppingCart, ArrowLeft, Loader2, Package,
  Upload, ChevronDown, ChevronUp, Sparkles
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SearchModal from '../components/SearchModal';

const API_BASE_URL = 'http://localhost:3333';

export default function CartPage({ onCartUpdate }) {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchModal, setSearchModal] = useState({ open: false, query: '', notFoundId: null });
  const [expandedAmbiguous, setExpandedAmbiguous] = useState({});
  const [animatingItems, setAnimatingItems] = useState(new Set());

  // Fetch cart data
  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${sessionId}`);
      if (!res.ok) throw new Error('Cart not found.');
      const data = await res.json();
      setCart(data);
      if (onCartUpdate) {
        onCartUpdate(sessionId, data.summary.totalUniqueItems);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [sessionId]);

  // ─── Cart Actions ─────────────────────────────
  const updateQuantity = async (itemId, newQuantity) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/item/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity })
      });
      const data = await res.json();
      setCart(data);
      if (onCartUpdate) onCartUpdate(sessionId, data.summary.totalUniqueItems);
    } catch (err) {
      console.error('Update quantity failed:', err);
    }
  };

  const removeItem = async (itemId) => {
    setAnimatingItems(prev => new Set(prev).add(itemId));
    setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/item/${itemId}`, {
          method: 'DELETE'
        });
        const data = await res.json();
        setCart(data);
        if (onCartUpdate) onCartUpdate(sessionId, data.summary.totalUniqueItems);
      } catch (err) {
        console.error('Remove item failed:', err);
      }
      setAnimatingItems(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }, 300);
  };

  const selectProduct = async (ambiguousId, product, quantity) => {
    setAnimatingItems(prev => new Set(prev).add(ambiguousId));
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/select`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ambiguousId, product, quantity })
      });
      const data = await res.json();
      setTimeout(() => {
        setCart(data);
        if (onCartUpdate) onCartUpdate(sessionId, data.summary.totalUniqueItems);
        setAnimatingItems(prev => {
          const next = new Set(prev);
          next.delete(ambiguousId);
          return next;
        });
      }, 400);
    } catch (err) {
      console.error('Select product failed:', err);
    }
  };

  const addFromSearch = async (product, notFoundId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, quantity: 1, notFoundId })
      });
      const data = await res.json();
      setCart(data);
      if (onCartUpdate) onCartUpdate(sessionId, data.summary.totalUniqueItems);
    } catch (err) {
      console.error('Add from search failed:', err);
    }
  };

  const toggleAmbiguousExpand = (id) => {
    setExpandedAmbiguous(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ─── Rendering ────────────────────────────────
  if (isLoading) {
    return (
      <div className="cart-page">
        <div className="cart-loading">
          <Loader2 size={40} className="spin" />
          <p>Loading your smart cart...</p>
        </div>
      </div>
    );
  }

  if (error || !cart) {
    return (
      <div className="cart-page">
        <div className="cart-error glass-card">
          <XCircle size={48} color="#f43f5e" />
          <h2>Cart Not Found</h2>
          <p>{error || 'This cart session has expired.'}</p>
          <Link to="/" className="btn-primary">
            <ArrowLeft size={16} /> Go to Home
          </Link>
        </div>
      </div>
    );
  }

  const { exactMatches, ambiguousMatches, notFound, summary } = cart;

  return (
    <div className="cart-page">
      {/* Cart Header */}
      <div className="cart-header">
        <div>
          <h1>
            <ShoppingCart size={28} />
            Smart Cart
          </h1>
          <p className="cart-header-sub">
            AI-matched products from your uploaded document
          </p>
        </div>
        <Link to="/" className="btn-outline">
          <Upload size={16} />
          Upload Another
        </Link>
      </div>

      <div className="cart-layout">
        {/* Main Content */}
        <div className="cart-main">

          {/* ═══ Section 1: Exact Matches (Auto-Added) ═══ */}
          {exactMatches.length > 0 && (
            <section className="cart-section cart-section-exact animate-slide-up">
              <div className="cart-section-header">
                <div className="cart-section-title">
                  <div className="section-icon section-icon-success">
                    <Check size={18} />
                  </div>
                  <div>
                    <h2>Auto-Added to Cart</h2>
                    <p>{exactMatches.length} products matched and added</p>
                  </div>
                </div>
              </div>

              <div className="cart-items-list">
                {exactMatches.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`cart-item cart-item-exact ${animatingItems.has(item.id) ? 'cart-item-removing' : ''}`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="cart-item-image"
                    />
                    <div className="cart-item-details">
                      <h4>{item.product.name}</h4>
                      <p className="cart-item-sku">SKU: {item.product.sku}</p>
                      <div className="cart-item-match-badge">
                        <Sparkles size={12} />
                        Matched from: "{item.searchTerm}"
                      </div>
                    </div>
                    <div className="cart-item-price">
                      ₹{item.product.price}
                    </div>
                    <div className="cart-item-quantity">
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="cart-item-total">
                      ₹{item.product.price * item.quantity}
                    </div>
                    <button
                      className="btn-remove"
                      onClick={() => removeItem(item.id)}
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ═══ Section 2: Ambiguous Matches (Select Product) ═══ */}
          {ambiguousMatches.length > 0 && (
            <section className="cart-section cart-section-ambiguous animate-slide-up">
              <div className="cart-section-header">
                <div className="cart-section-title">
                  <div className="section-icon section-icon-warning">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <h2>Select the Right Product</h2>
                    <p>{ambiguousMatches.length} items need your selection</p>
                  </div>
                </div>
              </div>

              <div className="ambiguous-list">
                {ambiguousMatches.map((amb) => (
                  <div
                    key={amb.id}
                    className={`ambiguous-panel ${animatingItems.has(amb.id) ? 'ambiguous-resolving' : ''}`}
                  >
                    <div
                      className="ambiguous-header"
                      onClick={() => toggleAmbiguousExpand(amb.id)}
                    >
                      <div className="ambiguous-info">
                        <span className="ambiguous-search-term">
                          From your list: "<strong>{amb.searchTerm}</strong>"
                        </span>
                        <span className="ambiguous-qty">
                          Qty: {amb.quantity} • {amb.options.length} options found
                        </span>
                      </div>
                      {expandedAmbiguous[amb.id] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>

                    <div className={`ambiguous-options ${expandedAmbiguous[amb.id] !== false ? 'expanded' : 'collapsed'}`}>
                      {amb.options.map((opt) => (
                        <ProductCard
                          key={opt.id}
                          product={opt}
                          showMatchScore={true}
                          compact={true}
                          onAddToCart={() => selectProduct(amb.id, opt, amb.quantity)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ═══ Section 3: Not Found ═══ */}
          {notFound.length > 0 && (
            <section className="cart-section cart-section-notfound animate-slide-up">
              <div className="cart-section-header">
                <div className="cart-section-title">
                  <div className="section-icon section-icon-error">
                    <XCircle size={18} />
                  </div>
                  <div>
                    <h2>Not Found</h2>
                    <p>{notFound.length} items couldn't be matched</p>
                  </div>
                </div>
              </div>

              <div className="notfound-list">
                {notFound.map((nf) => (
                  <div key={nf.id} className="notfound-item">
                    <div className="notfound-info">
                      <Package size={18} color="#f43f5e" />
                      <span>"{nf.searchTerm}"</span>
                      <span className="notfound-qty">Qty: {nf.quantity}</span>
                    </div>
                    <button
                      className="btn-search-manual"
                      onClick={() => setSearchModal({
                        open: true,
                        query: nf.searchTerm,
                        notFoundId: nf.id
                      })}
                    >
                      <Search size={14} />
                      Search Manually
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Empty State */}
          {exactMatches.length === 0 && ambiguousMatches.length === 0 && notFound.length === 0 && (
            <div className="cart-empty glass-card">
              <ShoppingCart size={48} color="#475569" />
              <h3>Your cart is empty</h3>
              <Link to="/" className="btn-primary">
                <Upload size={16} /> Upload a List
              </Link>
            </div>
          )}
        </div>

        {/* ═══ Cart Summary Sidebar ═══ */}
        <aside className="cart-sidebar">
          <div className="cart-summary glass-card">
            <h3>Order Summary</h3>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Products</span>
                <span>{summary.totalUniqueItems} items</span>
              </div>
              <div className="summary-row">
                <span>Total Quantity</span>
                <span>{summary.totalItems} units</span>
              </div>
              {summary.pendingSelections > 0 && (
                <div className="summary-row summary-row-warning">
                  <span>⚠️ Pending selections</span>
                  <span>{summary.pendingSelections}</span>
                </div>
              )}
              {summary.notFoundCount > 0 && (
                <div className="summary-row summary-row-error">
                  <span>❌ Not matched</span>
                  <span>{summary.notFoundCount}</span>
                </div>
              )}
              <div className="summary-divider" />
              <div className="summary-row summary-row-total">
                <span>Estimated Total</span>
                <span>₹{summary.totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              className="btn-primary btn-checkout"
              disabled={summary.totalUniqueItems === 0}
            >
              <ShoppingCart size={18} />
              Proceed to Checkout
            </button>

            <Link to="/" className="btn-outline btn-upload-another">
              <Upload size={16} />
              Upload Another List
            </Link>
          </div>
        </aside>
      </div>

      {/* Search Modal */}
      <SearchModal
        isOpen={searchModal.open}
        onClose={() => setSearchModal({ open: false, query: '', notFoundId: null })}
        initialQuery={searchModal.query}
        onAddProduct={(product) => addFromSearch(product, searchModal.notFoundId)}
      />
    </div>
  );
}
