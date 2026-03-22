const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const noteRoutes = require('./routes/noteRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files dari frontend (jika ingin digabung)
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api', noteRoutes);

// Root route - redirect ke frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// API Info route
app.get('/api', (req, res) => {
    res.json({ 
        message: 'Welcome to Notes API',
        endpoints: {
            getAll: 'GET /api/notes',
            getOne: 'GET /api/notes/:id',
            create: 'POST /api/notes',
            update: 'PUT /api/notes/:id',
            delete: 'DELETE /api/notes/:id'
        }
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!'
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📝 API: http://localhost:${PORT}/api`);
    console.log(`🌐 Frontend: http://localhost:${PORT}/`);
    console.log(`📊 Database: MySQL (Laragon)`);
});