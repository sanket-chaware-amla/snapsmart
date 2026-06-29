const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3333;

// Enable CORS so the React app can communicate with the backend
app.use(cors());
app.use(express.json());

// Set up multer to store uploaded files in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // Limit to 10MB
  },
  fileFilter: (req, file, cb) => {
    // Only accept common image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed (JPEG, PNG, WEBP, etc.)'));
    }
  }
});

// Endpoint to analyze image and extract products
app.post('/api/extract', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY environment variable is not configured on the server.'
      });
    }

    console.log(`Received file: ${req.file.originalname} (${req.file.mimetype}), size: ${req.file.size} bytes`);

    // Initialize the Gemini API client
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Use gemini-1.5-flash which is standard, fast, and multimodal
    const model = genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
      // Configure the generation to return structured JSON
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'ARRAY',
          description: 'A list of products extracted from the image.',
          items: {
            type: 'OBJECT',
            properties: {
              name: {
                type: 'STRING',
                description: 'The standard/clean name of the product. Do not include price details or extraneous adjectives.'
              },
              quantity: {
                type: 'INTEGER',
                description: 'The number of units of this product. Default to 1 if not explicitly specified.'
              }
            },
            required: ['name', 'quantity']
          }
        }
      }
    });

    const prompt = `Analyze the uploaded image. It may contain a handwritten shopping list, printed product list, receipt, bill, or invoice. Extract only the product names and their quantities. Ignore prices, totals, taxes, dates, addresses, phone numbers, and all other metadata. Return only valid JSON in the specified format without any additional text or explanation.`;

    // Convert the uploaded buffer to a Gemini-compatible format
    const imagePart = {
      inlineData: {
        data: req.file.buffer.toString('base64'),
        mimeType: req.file.mimetype
      }
    };

    console.log('Sending request to Gemini Vision API...');
    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();
    console.log('Received response from Gemini:', responseText);

    // Clean up responseText (just in case the model returns markdown code block fences)
    let cleanedText = responseText.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    }

    // Parse to verify it is valid JSON
    const parsedData = JSON.parse(cleanedText);
    
    res.json(parsedData);
  } catch (error) {
    console.error('Error extracting products:', error);
    res.status(500).json({
      error: error.message || 'An error occurred during image analysis.'
    });
  }
});

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'SnapSmart API is running.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Express Error Handler:', err.message);
  res.status(err.status || 500).json({ error: err.message });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
