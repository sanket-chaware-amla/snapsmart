const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { searchCatalog, classifyMatch, getAllProducts } = require('./productCatalog');
const cartStore = require('./cartStore');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3333;

// Enable CORS so the React app can communicate with the backend
app.use(cors());
app.use(express.json());

// ─── Supported MIME types ───────────────────────────
const SUPPORTED_MIME_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/tiff',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv', 'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (SUPPORTED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
  }
});

// ─── Gemini AI helper ───────────────────────────────
function getGeminiModel(apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    }
  });
}

async function extractProductsFromFile(model, fileBuffer, mimeType) {
  const prompt = `Analyze the uploaded file. It may be an image of a handwritten shopping list, a printed product list, a receipt, a bill, an invoice, a PDF document, an Excel spreadsheet, a CSV file, or any other document containing product information.

Extract only the product names and their quantities.

Rules:
- If quantity is not specified, default to 1
- Expand abbreviations (e.g., 'btr' → 'butter', 'mlk' → 'milk')
- Clean up product names to be searchable (e.g., 'Amul Btr 500g' → 'Amul Butter 500g')
- Ignore prices, totals, taxes, dates, addresses, phone numbers
- Set confidence: "high" (clear text), "medium" (partially readable), "low" (guessing)

Return JSON in this exact format:
{
  "items": [
    {"product_name": "full product name", "quantity": 1, "confidence": "high"},
    {"product_name": "another product", "quantity": 2, "confidence": "medium"}
  ]
}`;

  const filePart = {
    inlineData: {
      data: fileBuffer.toString('base64'),
      mimeType: mimeType
    }
  };

  const result = await model.generateContent([prompt, filePart]);
  let responseText = result.response.text().trim();

  // Clean markdown code fences if present
  if (responseText.startsWith('```')) {
    responseText = responseText.replace(/^```json?\s*/i, '').replace(/```\s*$/, '').trim();
  }

  const parsed = JSON.parse(responseText);
  return parsed.items || parsed;
}

async function identifyProductFromImage(model, fileBuffer, mimeType) {
  const prompt = `Analyze this product image. Identify what product this is.

Return JSON in this exact format:
{
  "product_name": "the product name",
  "category": "product category",
  "description": "brief description of the product",
  "search_terms": ["term1", "term2", "term3"]
}

If you cannot identify a specific product, provide your best guess with general search terms.`;

  const filePart = {
    inlineData: {
      data: fileBuffer.toString('base64'),
      mimeType: mimeType
    }
  };

  const result = await model.generateContent([prompt, filePart]);
  let responseText = result.response.text().trim();

  if (responseText.startsWith('```')) {
    responseText = responseText.replace(/^```json?\s*/i, '').replace(/```\s*$/, '').trim();
  }

  return JSON.parse(responseText);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// API ENDPOINTS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * POST /api/image-to-cart
 * Main pipeline: upload file → extract with AI → match catalog → create cart
 */
app.post('/api/image-to-cart', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    console.log(`\n═══ Image-to-Cart Pipeline ═══`);
    console.log(`File: ${req.file.originalname} (${req.file.mimetype}), ${(req.file.size / 1024).toFixed(1)}KB`);

    // Step 1: Extract products from image/file using Gemini
    console.log('Step 1: Extracting products with Gemini...');
    const model = getGeminiModel(apiKey);
    const extractedItems = await extractProductsFromFile(model, req.file.buffer, req.file.mimetype);
    console.log(`  → Extracted ${extractedItems.length} items:`, extractedItems.map(i => i.product_name));

    // Step 2: Create cart session
    const cart = cartStore.createCart();
    console.log(`Step 2: Cart created: ${cart.sessionId}`);

    // Step 3: Match each item against catalog
    console.log('Step 3: Matching against product catalog...');
    for (const item of extractedItems) {
      const match = classifyMatch(item.product_name, item.quantity || 1);

      switch (match.type) {
        case 'exact':
          console.log(`  ✅ "${item.product_name}" → EXACT: ${match.product.name} (score: ${match.product.matchScore.toFixed(2)})`);
          cartStore.addExactMatch(cart.sessionId, {
            searchTerm: item.product_name,
            product: match.product,
            quantity: match.quantity
          });
          break;

        case 'ambiguous':
          console.log(`  ⚠️ "${item.product_name}" → AMBIGUOUS: ${match.options.length} options`);
          cartStore.addAmbiguousMatch(cart.sessionId, {
            searchTerm: item.product_name,
            quantity: match.quantity,
            options: match.options
          });
          break;

        case 'not_found':
          console.log(`  ❌ "${item.product_name}" → NOT FOUND`);
          cartStore.addNotFound(cart.sessionId, {
            searchTerm: item.product_name,
            quantity: match.quantity
          });
          break;
      }
    }

    // Step 4: Return result summary
    const summary = cartStore.getCartSummary(cart.sessionId);
    console.log(`\nPipeline complete!`);
    console.log(`  Exact: ${summary.exactMatches.length}, Ambiguous: ${summary.ambiguousMatches.length}, Not Found: ${summary.notFound.length}`);

    res.json({
      sessionId: cart.sessionId,
      extractedItems,
      exactMatchCount: summary.exactMatches.length,
      ambiguousCount: summary.ambiguousMatches.length,
      notFoundCount: summary.notFound.length,
    });

  } catch (error) {
    console.error('Image-to-Cart error:', error);
    res.status(500).json({ error: error.message || 'Processing failed.' });
  }
});

/**
 * GET /api/cart/:sessionId
 * Get full cart with all sections
 */
app.get('/api/cart/:sessionId', (req, res) => {
  const cart = cartStore.getCartSummary(req.params.sessionId);
  if (!cart) {
    return res.status(404).json({ error: 'Cart session not found or expired.' });
  }
  res.json(cart);
});

/**
 * POST /api/cart/:sessionId/select
 * User selects a product from ambiguous options
 * Body: { ambiguousId, product, quantity }
 */
app.post('/api/cart/:sessionId/select', (req, res) => {
  const { ambiguousId, product, quantity } = req.body;
  const cart = cartStore.resolveAmbiguous(
    req.params.sessionId, ambiguousId, product, quantity
  );
  if (!cart) {
    return res.status(404).json({ error: 'Cart or ambiguous item not found.' });
  }
  res.json(cartStore.getCartSummary(req.params.sessionId));
});

/**
 * POST /api/cart/:sessionId/add
 * Manually add a product to cart
 * Body: { product, quantity, notFoundId? }
 */
app.post('/api/cart/:sessionId/add', (req, res) => {
  const { product, quantity, notFoundId } = req.body;
  const cart = cartStore.addManualItem(
    req.params.sessionId, { product, quantity, notFoundId }
  );
  if (!cart) {
    return res.status(404).json({ error: 'Cart session not found.' });
  }
  res.json(cartStore.getCartSummary(req.params.sessionId));
});

/**
 * PUT /api/cart/:sessionId/item/:itemId
 * Update item quantity
 * Body: { quantity }
 */
app.put('/api/cart/:sessionId/item/:itemId', (req, res) => {
  const { quantity } = req.body;
  const cart = cartStore.updateItemQuantity(
    req.params.sessionId, req.params.itemId, quantity
  );
  if (!cart) {
    return res.status(404).json({ error: 'Cart or item not found.' });
  }
  res.json(cartStore.getCartSummary(req.params.sessionId));
});

/**
 * DELETE /api/cart/:sessionId/item/:itemId
 * Remove item from cart
 */
app.delete('/api/cart/:sessionId/item/:itemId', (req, res) => {
  const cart = cartStore.removeItem(req.params.sessionId, req.params.itemId);
  if (!cart) {
    return res.status(404).json({ error: 'Cart or item not found.' });
  }
  res.json(cartStore.getCartSummary(req.params.sessionId));
});

/**
 * POST /api/visual-search
 * Upload a product photo → AI identifies → search catalog
 */
app.post('/api/visual-search', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    console.log(`\n═══ Visual Product Search ═══`);
    console.log(`File: ${req.file.originalname} (${req.file.mimetype})`);

    const model = getGeminiModel(apiKey);
    const identification = await identifyProductFromImage(model, req.file.buffer, req.file.mimetype);
    console.log('AI identified:', identification.product_name);

    // Search catalog with identified product name and search terms
    let results = searchCatalog(identification.product_name, 6);

    // Also try each search term for more results
    if (identification.search_terms) {
      for (const term of identification.search_terms) {
        const termResults = searchCatalog(term, 3);
        for (const r of termResults) {
          if (!results.find(existing => existing.id === r.id)) {
            results.push(r);
          }
        }
      }
    }

    // Sort by match score and limit
    results = results.sort((a, b) => b.matchScore - a.matchScore).slice(0, 8);

    res.json({
      identification,
      results,
      resultCount: results.length
    });

  } catch (error) {
    console.error('Visual search error:', error);
    res.status(500).json({ error: error.message || 'Visual search failed.' });
  }
});

/**
 * GET /api/catalog/search?q=searchterm
 * Search the product catalog
 */
app.get('/api/catalog/search', (req, res) => {
  const query = req.query.q || '';
  const results = searchCatalog(query, 10);
  res.json({ query, results, resultCount: results.length });
});

/**
 * GET /api/catalog
 * Get all products in the catalog
 */
app.get('/api/catalog', (req, res) => {
  res.json(getAllProducts());
});

// ─── Legacy endpoint (backward compat) ──────────────
app.post('/api/extract', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }
    const model = getGeminiModel(apiKey);
    const extractedItems = await extractProductsFromFile(model, req.file.buffer, req.file.mimetype);
    // Return in legacy format: array of {name, quantity}
    const legacyFormat = (extractedItems || []).map(item => ({
      name: item.product_name,
      quantity: item.quantity || 1
    }));
    res.json(legacyFormat);
  } catch (error) {
    console.error('Extract error:', error);
    res.status(500).json({ error: error.message || 'Extraction failed.' });
  }
});

// ─── Health check ───────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'SnapSmart API is running.', catalog: getAllProducts().length + ' products' });
});

// ─── Error handling middleware ───────────────────────
app.use((err, req, res, next) => {
  console.error('Express Error:', err.message);
  res.status(err.status || 500).json({ error: err.message });
});

app.listen(port, () => {
  console.log(`\n🚀 SnapSmart API running on port ${port}`);
  console.log(`📦 Product catalog: ${getAllProducts().length} products loaded`);
  console.log(`\nEndpoints:`);
  console.log(`  POST /api/image-to-cart    → Full pipeline`);
  console.log(`  GET  /api/cart/:sessionId  → Get cart`);
  console.log(`  POST /api/visual-search    → Visual product search`);
  console.log(`  GET  /api/catalog/search   → Search catalog`);
  console.log(`  GET  /api/catalog          → Browse catalog\n`);
});
