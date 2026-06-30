import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CartPage from './pages/CartPage';
import VisualSearchPage from './pages/VisualSearchPage';
import './index.css';

function App() {
  const [cartSessionId, setCartSessionId] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  const handleCartCreated = (sessionId, count) => {
    setCartSessionId(sessionId);
    setCartCount(count);
  };

  const handleCartUpdate = (sessionId, count) => {
    setCartSessionId(sessionId);
    setCartCount(count);
  };

  return (
    <>
      <Navbar
        cartCount={cartCount}
        cartSessionId={cartSessionId}
      />
      <main className="app-container">
        <Routes>
          <Route
            path="/"
            element={<HomePage onCartCreated={handleCartCreated} />}
          />
          <Route
            path="/cart/:sessionId"
            element={<CartPage onCartUpdate={handleCartUpdate} />}
          />
          <Route
            path="/visual-search"
            element={<VisualSearchPage />}
          />
        </Routes>
      </main>
      <footer className="app-footer">
        <p>SnapSmart — AI Image-to-Cart for Znode &bull; IdeaFest 2026 &bull; Powered by Google Gemini</p>
      </footer>
    </>
  );
}

export default App;
