/**
 * In-Memory Cart Store for SnapSmart IdeaFest Demo
 * Session-based cart management with exact/ambiguous/not-found classification
 */

const { v4: uuidv4 } = require('uuid');

// In-memory store: sessionId → cart data
const carts = new Map();

// Auto-cleanup after 30 minutes
const CART_TTL = 30 * 60 * 1000;

function createCart() {
  const sessionId = uuidv4();
  const cart = {
    sessionId,
    createdAt: Date.now(),
    exactMatches: [],     // Products auto-added to cart
    ambiguousMatches: [], // Products needing user selection
    notFound: [],         // Items that couldn't be matched
    manuallyAdded: [],    // Items user added via search
  };
  carts.set(sessionId, cart);

  // Auto-cleanup
  setTimeout(() => carts.delete(sessionId), CART_TTL);

  return cart;
}

function getCart(sessionId) {
  return carts.get(sessionId) || null;
}

function addExactMatch(sessionId, { searchTerm, product, quantity }) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  // Check if product already in exact matches
  const existing = cart.exactMatches.find(m => m.product.id === product.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.exactMatches.push({
      id: uuidv4(),
      searchTerm,
      product,
      quantity,
      matchScore: product.matchScore || 1.0
    });
  }
  return cart;
}

function addAmbiguousMatch(sessionId, { searchTerm, quantity, options }) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  cart.ambiguousMatches.push({
    id: uuidv4(),
    searchTerm,
    quantity,
    options: options.map(opt => ({
      ...opt,
      // ensure matchScore is a clean number
      matchScore: Math.round((opt.matchScore || 0) * 100) / 100
    })),
    resolved: false
  });
  return cart;
}

function addNotFound(sessionId, { searchTerm, quantity }) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  cart.notFound.push({
    id: uuidv4(),
    searchTerm,
    quantity
  });
  return cart;
}

/**
 * User selects a product from ambiguous options
 * Moves the item from ambiguousMatches to exactMatches
 */
function resolveAmbiguous(sessionId, ambiguousId, selectedProduct, quantity) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  const ambIdx = cart.ambiguousMatches.findIndex(a => a.id === ambiguousId);
  if (ambIdx === -1) return null;

  const ambiguous = cart.ambiguousMatches[ambIdx];

  // Move to exact matches
  cart.exactMatches.push({
    id: uuidv4(),
    searchTerm: ambiguous.searchTerm,
    product: selectedProduct,
    quantity: quantity || ambiguous.quantity,
    matchScore: selectedProduct.matchScore || 0.8
  });

  // Remove from ambiguous
  cart.ambiguousMatches.splice(ambIdx, 1);

  return cart;
}

/**
 * User manually adds a product (from search modal for not-found items)
 */
function addManualItem(sessionId, { product, quantity, notFoundId }) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  // Add to exact matches
  cart.exactMatches.push({
    id: uuidv4(),
    searchTerm: 'Manual search',
    product,
    quantity,
    matchScore: 1.0
  });

  // Remove from notFound if notFoundId provided
  if (notFoundId) {
    const nfIdx = cart.notFound.findIndex(n => n.id === notFoundId);
    if (nfIdx !== -1) {
      cart.notFound.splice(nfIdx, 1);
    }
  }

  return cart;
}

/**
 * Update quantity of an exact match item
 */
function updateItemQuantity(sessionId, itemId, quantity) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  const item = cart.exactMatches.find(m => m.id === itemId);
  if (item) {
    if (quantity <= 0) {
      // Remove item
      cart.exactMatches = cart.exactMatches.filter(m => m.id !== itemId);
    } else {
      item.quantity = quantity;
    }
  }

  return cart;
}

/**
 * Remove an item from any section
 */
function removeItem(sessionId, itemId) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  cart.exactMatches = cart.exactMatches.filter(m => m.id !== itemId);
  cart.ambiguousMatches = cart.ambiguousMatches.filter(m => m.id !== itemId);
  cart.notFound = cart.notFound.filter(n => n.id !== itemId);
  cart.manuallyAdded = cart.manuallyAdded.filter(m => m.id !== itemId);

  return cart;
}

/**
 * Get cart summary for display
 */
function getCartSummary(sessionId) {
  const cart = carts.get(sessionId);
  if (!cart) return null;

  const totalItems = cart.exactMatches.reduce((sum, m) => sum + m.quantity, 0);
  const totalPrice = cart.exactMatches.reduce((sum, m) => sum + (m.product.price * m.quantity), 0);

  return {
    ...cart,
    summary: {
      totalUniqueItems: cart.exactMatches.length,
      totalItems,
      totalPrice,
      pendingSelections: cart.ambiguousMatches.filter(a => !a.resolved).length,
      notFoundCount: cart.notFound.length
    }
  };
}

module.exports = {
  createCart,
  getCart,
  addExactMatch,
  addAmbiguousMatch,
  addNotFound,
  resolveAmbiguous,
  addManualItem,
  updateItemQuantity,
  removeItem,
  getCartSummary
};
