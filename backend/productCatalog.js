/**
 * Mock Product Catalog for SnapSmart IdeaFest Demo
 * Simulates Znode's product catalog with fuzzy matching
 */

const catalog = [
  // ─── Dairy ────────────────────────────────────────
  { id: 1,  sku: 'AMUL-BTR-500',   name: 'Amul Butter 500g',              category: 'Dairy',          price: 270,  image: 'https://placehold.co/200x200/1e1b4b/818cf8?text=Butter',      description: 'Amul pasteurized butter 500g pack', inStock: true },
  { id: 2,  sku: 'AMUL-MLK-1L',    name: 'Amul Full Cream Milk 1L',       category: 'Dairy',          price: 68,   image: 'https://placehold.co/200x200/1e1b4b/818cf8?text=Milk',        description: 'Amul full cream toned milk 1 litre', inStock: true },
  { id: 3,  sku: 'AMUL-CHSE-200',  name: 'Amul Cheese Slices 200g',       category: 'Dairy',          price: 120,  image: 'https://placehold.co/200x200/1e1b4b/818cf8?text=Cheese',      description: 'Amul processed cheese slices 200g', inStock: true },
  { id: 4,  sku: 'MTH-PNR-200',    name: 'Mother Dairy Paneer 200g',      category: 'Dairy',          price: 90,   image: 'https://placehold.co/200x200/1e1b4b/818cf8?text=Paneer',      description: 'Fresh paneer cubes 200g', inStock: true },
  { id: 5,  sku: 'AMUL-CRD-400',   name: 'Amul Masti Curd 400g',          category: 'Dairy',          price: 35,   image: 'https://placehold.co/200x200/1e1b4b/818cf8?text=Curd',        description: 'Amul masti dahi 400g cup', inStock: true },
  { id: 6,  sku: 'AMUL-GHE-1L',    name: 'Amul Pure Ghee 1L',             category: 'Dairy',          price: 610,  image: 'https://placehold.co/200x200/1e1b4b/818cf8?text=Ghee',        description: 'Amul pure cow ghee 1 litre', inStock: true },

  // ─── Beverages ────────────────────────────────────
  { id: 7,  sku: 'TAT-TEA-500',    name: 'Tata Tea Gold 500g',            category: 'Beverages',      price: 295,  image: 'https://placehold.co/200x200/1e1b4b/22d3ee?text=Tea',         description: 'Tata tea gold premium blend 500g', inStock: true },
  { id: 8,  sku: 'NES-COF-200',    name: 'Nescafe Classic Coffee 200g',   category: 'Beverages',      price: 525,  image: 'https://placehold.co/200x200/1e1b4b/22d3ee?text=Coffee',      description: 'Nescafe classic instant coffee 200g jar', inStock: true },
  { id: 9,  sku: 'BRN-HOL-600',    name: 'Bournvita Health Drink 500g',   category: 'Beverages',      price: 250,  image: 'https://placehold.co/200x200/1e1b4b/22d3ee?text=Bournvita',   description: 'Cadbury Bournvita chocolate health drink 500g', inStock: true },
  { id: 10, sku: 'PPS-COL-2L',     name: 'Pepsi Cola 2L Bottle',          category: 'Beverages',      price: 90,   image: 'https://placehold.co/200x200/1e1b4b/22d3ee?text=Pepsi',       description: 'Pepsi soft drink 2 litre bottle', inStock: true },
  { id: 11, sku: 'CCA-COL-2L',     name: 'Coca Cola 2L Bottle',           category: 'Beverages',      price: 90,   image: 'https://placehold.co/200x200/1e1b4b/22d3ee?text=Coke',        description: 'Coca-Cola classic soft drink 2L', inStock: true },
  { id: 12, sku: 'RLR-MZA-1L',     name: 'Real Mango Juice 1L',           category: 'Beverages',      price: 115,  image: 'https://placehold.co/200x200/1e1b4b/22d3ee?text=Juice',       description: 'Real fruit power mango juice 1L', inStock: true },

  // ─── Grains & Staples ────────────────────────────
  { id: 13, sku: 'IND-BST-5KG',    name: 'India Gate Basmati Rice 5kg',   category: 'Grains & Staples', price: 450, image: 'https://placehold.co/200x200/1e1b4b/f472b6?text=Rice',       description: 'India Gate classic basmati rice 5kg pack', inStock: true },
  { id: 14, sku: 'AAR-ATT-5KG',    name: 'Aashirvaad Atta 5kg',           category: 'Grains & Staples', price: 290, image: 'https://placehold.co/200x200/1e1b4b/f472b6?text=Atta',       description: 'Aashirvaad whole wheat atta 5kg', inStock: true },
  { id: 15, sku: 'TOR-DL-1KG',     name: 'Toor Dal 1kg',                  category: 'Grains & Staples', price: 170, image: 'https://placehold.co/200x200/1e1b4b/f472b6?text=ToorDal',    description: 'Premium unpolished toor dal 1kg', inStock: true },
  { id: 16, sku: 'MNG-DL-1KG',     name: 'Moong Dal 1kg',                 category: 'Grains & Staples', price: 150, image: 'https://placehold.co/200x200/1e1b4b/f472b6?text=MoongDal',   description: 'Split yellow moong dal 1kg', inStock: true },
  { id: 17, sku: 'CHN-DL-1KG',     name: 'Chana Dal 1kg',                 category: 'Grains & Staples', price: 120, image: 'https://placehold.co/200x200/1e1b4b/f472b6?text=ChanaDal',   description: 'Premium chana dal 1kg', inStock: true },
  { id: 18, sku: 'SGR-WHT-1KG',    name: 'Sugar White 1kg',               category: 'Grains & Staples', price: 48,  image: 'https://placehold.co/200x200/1e1b4b/f472b6?text=Sugar',      description: 'Refined white sugar 1kg pack', inStock: true },

  // ─── Cooking Essentials ───────────────────────────
  { id: 19, sku: 'FRT-OIL-1L',     name: 'Fortune Sunflower Oil 1L',      category: 'Cooking Essentials', price: 145, image: 'https://placehold.co/200x200/1e1b4b/fbbf24?text=Oil',       description: 'Fortune sunlite refined sunflower oil 1L', inStock: true },
  { id: 20, sku: 'SFR-OIL-1L',     name: 'Saffola Gold Oil 1L',           category: 'Cooking Essentials', price: 195, image: 'https://placehold.co/200x200/1e1b4b/fbbf24?text=SfflOil',   description: 'Saffola gold refined cooking oil 1L', inStock: true },
  { id: 21, sku: 'MDH-GLM-100',    name: 'MDH Garam Masala 100g',         category: 'Cooking Essentials', price: 85,  image: 'https://placehold.co/200x200/1e1b4b/fbbf24?text=Masala',     description: 'MDH deggi mirch garam masala 100g', inStock: true },
  { id: 22, sku: 'EVR-SLT-1KG',    name: 'Tata Salt 1kg',                 category: 'Cooking Essentials', price: 28,  image: 'https://placehold.co/200x200/1e1b4b/fbbf24?text=Salt',       description: 'Tata iodized vacuum evaporated salt 1kg', inStock: true },
  { id: 23, sku: 'MDH-TRM-100',    name: 'MDH Turmeric Powder 100g',      category: 'Cooking Essentials', price: 48,  image: 'https://placehold.co/200x200/1e1b4b/fbbf24?text=Turmeric',   description: 'MDH haldi turmeric powder 100g', inStock: true },
  { id: 24, sku: 'MDH-CHL-100',    name: 'MDH Red Chilli Powder 100g',    category: 'Cooking Essentials', price: 60,  image: 'https://placehold.co/200x200/1e1b4b/fbbf24?text=Chilli',     description: 'MDH lal mirch red chilli powder 100g', inStock: true },

  // ─── Snacks ───────────────────────────────────────
  { id: 25, sku: 'LAY-CLX-52',     name: 'Lays Classic Salted Chips 52g', category: 'Snacks',         price: 20,   image: 'https://placehold.co/200x200/1e1b4b/10b981?text=Lays',       description: 'Lays classic salted potato chips 52g', inStock: true },
  { id: 26, sku: 'KRK-BHJ-200',    name: 'Kurkure Masala Munch 100g',     category: 'Snacks',         price: 20,   image: 'https://placehold.co/200x200/1e1b4b/10b981?text=Kurkure',    description: 'Kurkure puffcorn masala munch 100g', inStock: true },
  { id: 27, sku: 'HAL-BHJ-150',    name: 'Haldiram Bhujia 150g',          category: 'Snacks',         price: 55,   image: 'https://placehold.co/200x200/1e1b4b/10b981?text=Bhujia',     description: 'Haldiram aloo bhujia namkeen 150g', inStock: true },
  { id: 28, sku: 'MAG-2MN-560',    name: 'Maggi 2-Minute Noodles Pack of 8', category: 'Snacks',     price: 108,  image: 'https://placehold.co/200x200/1e1b4b/10b981?text=Maggi',      description: 'Maggi 2 minute masala noodles family pack 8pcs', inStock: true },
  { id: 29, sku: 'PGT-MRA-200',    name: 'Parle-G Biscuits 200g',         category: 'Snacks',         price: 22,   image: 'https://placehold.co/200x200/1e1b4b/10b981?text=ParleG',     description: 'Parle-G original glucose biscuits 200g', inStock: true },
  { id: 30, sku: 'BRB-CRM-150',    name: 'Britannia Good Day Biscuit 150g', category: 'Snacks',       price: 35,   image: 'https://placehold.co/200x200/1e1b4b/10b981?text=GoodDay',    description: 'Britannia good day cashew cookies 150g', inStock: true },
  { id: 31, sku: 'ORO-BIS-120',    name: 'Oreo Chocolate Biscuit 120g',   category: 'Snacks',         price: 30,   image: 'https://placehold.co/200x200/1e1b4b/10b981?text=Oreo',       description: 'Cadbury Oreo vanilla creme filled biscuit 120g', inStock: true },

  // ─── Personal Care ────────────────────────────────
  { id: 32, sku: 'DVE-SHP-340',    name: 'Dove Shampoo 340ml',            category: 'Personal Care',  price: 310,  image: 'https://placehold.co/200x200/1e1b4b/d946ef?text=Shampoo',    description: 'Dove daily moisture shampoo 340ml', inStock: true },
  { id: 33, sku: 'CLG-TPT-150',    name: 'Colgate MaxFresh Toothpaste 150g', category: 'Personal Care', price: 110, image: 'https://placehold.co/200x200/1e1b4b/d946ef?text=Toothpaste', description: 'Colgate maxfresh blue gel toothpaste 150g', inStock: true },
  { id: 34, sku: 'DET-SPP-500',    name: 'Dettol Handwash 200ml',         category: 'Personal Care',  price: 68,   image: 'https://placehold.co/200x200/1e1b4b/d946ef?text=Handwash',   description: 'Dettol original liquid handwash 200ml pump', inStock: true },
  { id: 35, sku: 'LUX-SPP-150',    name: 'Lux Soap Bar 150g',            category: 'Personal Care',  price: 48,   image: 'https://placehold.co/200x200/1e1b4b/d946ef?text=Soap',       description: 'Lux soft touch soap bar 150g', inStock: true },
  { id: 36, sku: 'HHK-OIL-300',    name: 'Parachute Coconut Oil 300ml',   category: 'Personal Care',  price: 165,  image: 'https://placehold.co/200x200/1e1b4b/d946ef?text=HairOil',    description: 'Parachute pure coconut hair oil 300ml', inStock: true },
  { id: 37, sku: 'NIV-CRM-100',    name: 'Nivea Moisturizing Cream 100ml', category: 'Personal Care', price: 210,  image: 'https://placehold.co/200x200/1e1b4b/d946ef?text=Cream',     description: 'Nivea soft moisturizing cream 100ml', inStock: true },

  // ─── Household ────────────────────────────────────
  { id: 38, sku: 'SRF-XL-1KG',     name: 'Surf Excel Detergent 1kg',      category: 'Household',      price: 220,  image: 'https://placehold.co/200x200/1e1b4b/f43f5e?text=Detergent',  description: 'Surf excel easy wash detergent powder 1kg', inStock: true },
  { id: 39, sku: 'VIM-BAR-200',    name: 'Vim Dishwash Bar 200g',         category: 'Household',      price: 25,   image: 'https://placehold.co/200x200/1e1b4b/f43f5e?text=Vim',        description: 'Vim lemon dishwash bar 200g', inStock: true },
  { id: 40, sku: 'HIT-SPR-200',    name: 'Hit Cockroach Spray 200ml',     category: 'Household',      price: 165,  image: 'https://placehold.co/200x200/1e1b4b/f43f5e?text=Hit',        description: 'Godrej hit cockroach killer spray 200ml', inStock: true },
  { id: 41, sku: 'CLN-PHY-1L',     name: 'Lizol Floor Cleaner 1L',        category: 'Household',      price: 210,  image: 'https://placehold.co/200x200/1e1b4b/f43f5e?text=Lizol',      description: 'Lizol disinfectant surface cleaner 1L citrus', inStock: true },
  { id: 42, sku: 'COL-BRM-1PC',    name: 'Colin Glass Cleaner 500ml',     category: 'Household',      price: 110,  image: 'https://placehold.co/200x200/1e1b4b/f43f5e?text=Colin',      description: 'Colin glass and household cleaner 500ml spray', inStock: true },

  // ─── Fruits & Vegetables ──────────────────────────
  { id: 43, sku: 'FRU-BAN-12',     name: 'Fresh Bananas (1 dozen)',       category: 'Fruits & Vegs',  price: 50,   image: 'https://placehold.co/200x200/1e1b4b/4ade80?text=Bananas',    description: 'Fresh yellow bananas 12 pieces', inStock: true },
  { id: 44, sku: 'FRU-APL-1KG',    name: 'Fresh Apples 1kg',             category: 'Fruits & Vegs',  price: 180,  image: 'https://placehold.co/200x200/1e1b4b/4ade80?text=Apples',     description: 'Fresh red apples 1kg pack', inStock: true },
  { id: 45, sku: 'VEG-ONI-1KG',    name: 'Onions 1kg',                   category: 'Fruits & Vegs',  price: 35,   image: 'https://placehold.co/200x200/1e1b4b/4ade80?text=Onions',     description: 'Fresh red onions 1kg', inStock: true },
  { id: 46, sku: 'VEG-TMT-1KG',    name: 'Tomatoes 1kg',                 category: 'Fruits & Vegs',  price: 40,   image: 'https://placehold.co/200x200/1e1b4b/4ade80?text=Tomatoes',   description: 'Fresh red tomatoes 1kg', inStock: true },
  { id: 47, sku: 'VEG-PTT-1KG',    name: 'Potatoes 1kg',                 category: 'Fruits & Vegs',  price: 30,   image: 'https://placehold.co/200x200/1e1b4b/4ade80?text=Potatoes',   description: 'Fresh aloo potatoes 1kg', inStock: true },

  // ─── Bakery ───────────────────────────────────────
  { id: 48, sku: 'BKR-BRD-400',    name: 'Britannia Bread 400g',          category: 'Bakery',         price: 40,   image: 'https://placehold.co/200x200/1e1b4b/fb923c?text=Bread',      description: 'Britannia premium white bread 400g', inStock: true },
  { id: 49, sku: 'BKR-PAV-6PC',    name: 'Pav Buns Pack of 6',           category: 'Bakery',         price: 35,   image: 'https://placehold.co/200x200/1e1b4b/fb923c?text=PavBun',     description: 'Fresh pav buns 6 pieces pack', inStock: true },
  { id: 50, sku: 'BKR-CAK-500',    name: 'Britannia Fruit Cake 250g',    category: 'Bakery',         price: 80,   image: 'https://placehold.co/200x200/1e1b4b/fb923c?text=Cake',       description: 'Britannia mixed fruit cake 250g', inStock: true },

  // ─── Frozen Foods ─────────────────────────────────
  { id: 51, sku: 'FRZ-PEA-500',    name: 'Frozen Green Peas 500g',       category: 'Frozen Foods',   price: 85,   image: 'https://placehold.co/200x200/1e1b4b/38bdf8?text=FrzPeas',    description: 'Quick frozen green peas 500g pack', inStock: true },
  { id: 52, sku: 'FRZ-ICE-500',    name: 'Amul Ice Cream Vanilla 500ml', category: 'Frozen Foods',   price: 140,  image: 'https://placehold.co/200x200/1e1b4b/38bdf8?text=IceCream',   description: 'Amul vanilla ice cream 500ml tub', inStock: true },

  // ─── Health & Wellness ────────────────────────────
  { id: 53, sku: 'HLT-HNY-500',    name: 'Dabur Honey 500g',             category: 'Health',         price: 235,  image: 'https://placehold.co/200x200/1e1b4b/a78bfa?text=Honey',      description: 'Dabur pure honey 500g jar', inStock: true },
  { id: 54, sku: 'HLT-OAT-1KG',    name: 'Quaker Oats 1kg',              category: 'Health',         price: 195,  image: 'https://placehold.co/200x200/1e1b4b/a78bfa?text=Oats',       description: 'Quaker rolled oats 1kg pack', inStock: true },
  { id: 55, sku: 'HLT-ALM-200',    name: 'Almonds 200g',                 category: 'Health',         price: 280,  image: 'https://placehold.co/200x200/1e1b4b/a78bfa?text=Almonds',    description: 'California almonds premium 200g', inStock: true },

  // ─── Sauces & Condiments ──────────────────────────
  { id: 56, sku: 'KIS-KET-500',    name: 'Kissan Tomato Ketchup 500g',   category: 'Condiments',     price: 115,  image: 'https://placehold.co/200x200/1e1b4b/ef4444?text=Ketchup',    description: 'Kissan fresh tomato ketchup squeeze bottle 500g', inStock: true },
  { id: 57, sku: 'MGG-SCE-200',    name: 'Maggi Hot & Sweet Sauce 500g', category: 'Condiments',     price: 135,  image: 'https://placehold.co/200x200/1e1b4b/ef4444?text=Sauce',      description: 'Maggi hot and sweet tomato chilli sauce 500g', inStock: true },
  { id: 58, sku: 'VNG-APL-500',    name: 'Apple Cider Vinegar 500ml',    category: 'Condiments',     price: 250,  image: 'https://placehold.co/200x200/1e1b4b/ef4444?text=Vinegar',    description: 'Organic apple cider vinegar with mother 500ml', inStock: true },
];

// ─── Levenshtein Distance Calculation ───────────────
function levenshteinDistance(s, t) {
  const m = s.length, n = t.length;
  const d = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  return d[m][n];
}

// ─── Fuzzy Match Scoring ────────────────────────────
function calculateMatchScore(searchTerm, productName) {
  const s = searchTerm.toLowerCase().trim();
  const p = productName.toLowerCase().trim();

  // Exact equality
  if (s === p) return 1.0;

  // Product name fully contains search term
  if (p.includes(s)) return 0.95;

  // Search term fully contains product name
  if (s.includes(p)) return 0.90;

  // Word-level overlap scoring
  const searchWords = s.split(/\s+/);
  const productWords = p.split(/\s+/);
  let wordHits = 0;
  for (const sw of searchWords) {
    if (sw.length < 2) continue;
    for (const pw of productWords) {
      if (pw.includes(sw) || sw.includes(pw)) {
        wordHits++;
        break;
      }
    }
  }
  const wordScore = searchWords.length > 0 ? wordHits / searchWords.length : 0;

  // Levenshtein-based character similarity
  const distance = levenshteinDistance(s, p);
  const maxLen = Math.max(s.length, p.length);
  const charScore = 1.0 - distance / maxLen;

  // Weighted combination: word overlap matters more
  return Math.max(wordScore * 0.7 + charScore * 0.3, charScore);
}

// ─── Search Catalog ─────────────────────────────────
function searchCatalog(query, maxResults = 5) {
  if (!query || query.trim().length === 0) return [];

  const scored = catalog
    .filter(p => p.inStock)
    .map(product => ({
      ...product,
      matchScore: calculateMatchScore(query, product.name)
    }))
    .filter(p => p.matchScore > 0.25)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, maxResults);

  return scored;
}

// ─── Classify Match Results ─────────────────────────
const EXACT_THRESHOLD = 0.85;
const AMBIGUOUS_THRESHOLD = 0.40;

function classifyMatch(searchTerm, quantity) {
  const results = searchCatalog(searchTerm, 5);

  if (results.length === 0) {
    return { type: 'not_found', searchTerm, quantity };
  }

  // If top result has very high score and stands alone clearly
  if (results[0].matchScore >= EXACT_THRESHOLD &&
      (results.length === 1 || results[0].matchScore - (results[1]?.matchScore || 0) > 0.15)) {
    return {
      type: 'exact',
      searchTerm,
      quantity,
      product: results[0]
    };
  }

  // If there are reasonable matches but not clearly one winner
  if (results[0].matchScore >= AMBIGUOUS_THRESHOLD) {
    return {
      type: 'ambiguous',
      searchTerm,
      quantity,
      options: results.filter(r => r.matchScore >= AMBIGUOUS_THRESHOLD)
    };
  }

  return { type: 'not_found', searchTerm, quantity };
}

// ─── Get full catalog (for browsing) ────────────────
function getAllProducts() {
  return catalog;
}

function getProductById(id) {
  return catalog.find(p => p.id === id) || null;
}

module.exports = {
  searchCatalog,
  classifyMatch,
  getAllProducts,
  getProductById,
  calculateMatchScore
};
