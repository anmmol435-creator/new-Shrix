require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
const clientOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
    : true;

// middleware
app.use(cors({
    origin: clientOrigins,
    credentials: true,
}));
app.use(express.json());

// connect database
connectDB();

// routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api/users', require('./routes/userRoutes'));

const clientDistPath = path.join(__dirname, '..', 'Shrix', 'dist');

if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get(/^\/(?!api).*/, (req, res) => {
        res.sendFile(path.join(clientDistPath, 'index.html'));
    });
}

app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
});
