const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');


require('dotenv').config(); // Load environment variables

// --- CORS Configuration ---
// Define your allowed origins
const ALLOWLIST = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5000',
]);

const corsOptions = {
  origin(origin, cb) {
    // Allow requests with no Origin header (curl, Postman, etc.)
    if (!origin) return cb(null, true);

   const normalizedOrigin = origin.replace(/\/$/, '');

    // Now check the normalized origin against the list
    if (ALLOWLIST.has(normalizedOrigin)) {
        return cb(null, true);
    }
    return cb(new Error(`CORS: ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// --- App Initialization ---
const app = express();
const PORT = process.env.PORT || 5000;

// --- Core Middleware ---
app.use(cors(corsOptions)); // Use CORS options *once*
app.use(express.json()); // Parses incoming JSON request bodies
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// --- Static Asset Middleware ---
// This serves your uploaded candidate photos from the 'uploads' folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- MongoDB Connection ---
mongoose.connect('mongodb://localhost:27017/election', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully!'))
.catch(err => console.error('MongoDB connection error:', err));

// --- API Routes ---
// Import the route handlers
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin'); 

const electionsRoutes = require('./routes/elections');
const publicElectionsRoutes = require('./routes/publicElections');
const newsRoutes = require('./routes/news');

// Use the routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes); // All admin logic is here (voters, positions, candidates, elections)


app.use('/api/elections', electionsRoutes);           // now /api/elections/upcoming works
app.use('/api/public-elections', publicElectionsRoutes);
app.use('/api/news', newsRoutes);       
// Simple test route
app.get('/', (req, res) => {
    res.send('Election Portal Backend API is running!');
});

// Start the server
app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});