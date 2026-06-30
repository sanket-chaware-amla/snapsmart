import React from 'react';
import { ShoppingCart } from 'lucide-react';

export default function ProductCard({ product, onAddToCart, showMatchScore, compact }) {
  const scoreColor = product.matchScore >= 0.85
    ? '#10b981'
    : product.matchScore >= 0.60
      ? '#f59e0b'
      : '#f43f5e';

  return (
    <div className={`product-card ${compact ? 'product-card-compact' : ''}`}>
      <div className="product-card-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
      </div>
      <div className="product-card-body">
        <p className="product-card-category">{product.category}</p>
        <h4 className="product-card-name">{product.name}</h4>
        <p className="product-card-sku">SKU: {product.sku}</p>
        <div className="product-card-footer">
          <span className="product-card-price">₹{product.price}</span>
          {onAddToCart && (
            <button
              className="btn-add-to-cart"
              onClick={() => onAddToCart(product)}
            >
              <ShoppingCart size={14} />
              <span>{compact ? 'Select' : 'Add'}</span>
            </button>
          )}
        </div>
        {showMatchScore && product.matchScore != null && (
          <div className="match-score-bar">
            <div className="match-score-label">
              <span>Match</span>
              <span style={{ color: scoreColor }}>{Math.round(product.matchScore * 100)}%</span>
            </div>
            <div className="match-score-track">
              <div
                className="match-score-fill"
                style={{
                  width: `${Math.round(product.matchScore * 100)}%`,
                  background: scoreColor
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
