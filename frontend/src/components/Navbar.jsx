import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Scan, Eye, Sparkles } from 'lucide-react';

export default function Navbar({ cartCount = 0, cartSessionId }) {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <Sparkles size={24} className="brand-icon" />
          <span className="brand-text">
            Snap<span className="text-gradient">Smart</span>
          </span>
        </Link>

        <div className="navbar-links">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            <Scan size={16} />
            <span>Scan List</span>
          </Link>
          <Link
            to="/visual-search"
            className={`nav-link ${location.pathname === '/visual-search' ? 'active' : ''}`}
          >
            <Eye size={16} />
            <span>Visual Search</span>
          </Link>

          {cartSessionId && (
            <Link
              to={`/cart/${cartSessionId}`}
              className={`nav-link cart-link ${location.pathname.startsWith('/cart') ? 'active' : ''}`}
            >
              <div className="cart-icon-wrapper">
                <ShoppingCart size={16} />
                {cartCount > 0 && (
                  <span className="cart-badge">{cartCount}</span>
                )}
              </div>
              <span>Cart</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
