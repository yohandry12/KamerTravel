const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const db = require('./models');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/authRoutes');
const agencyRoutes = require('./routes/agencyRoutes');
const searchRoutes = require('./routes/searchRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const publicRoutes = require('./routes/publicRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/agency', agencyRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/reviews', reviewRoutes);
// Test Route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to KamerTravel API' });
});

// Database Sync
db.sequelize.sync({ alter: true })
    .then(() => {
        console.log('Database synced and altered successfully.');
    })
    .catch((err) => {
        console.error('Failed to sync database:', err.message);
    });

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
