require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');

const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.set('trust proxy', 1);
const clientOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
    : true;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: clientOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);
  
  socket.on('register', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} registered to room`);
  });

  socket.on('register_admin', () => {
    socket.join('admin_room');
    console.log(`Admin/Manager registered to admin_room`);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

// middleware
// Allow Chromium Private Network Access preflights (e.g. https://shrixtechnologies.com -> http://localhost:5000)
app.use((req, res, next) => {
    if (req.headers['access-control-request-private-network'] === 'true') {
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
    }
    next();
});
app.use(cors({
    origin: clientOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// connect database
connectDB();

// routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

const rootDistPath = path.join(__dirname, '..', 'dist');
const legacyDistPath = path.join(__dirname, '..', 'Shrix', 'dist');
const clientDistPath = fs.existsSync(rootDistPath) ? rootDistPath : legacyDistPath;

if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get(/^\/(?!api).*/, (req, res) => {
        res.sendFile(path.join(clientDistPath, 'index.html'));
    });
}

app.use('/api', (err, req, res, next) => {
    if (err?.type === 'entity.too.large') {
        return res.status(413).json({ message: 'Uploaded payload is too large. Please use a smaller image (under 2MB).' });
    }
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: 'Invalid JSON request payload.' });
    }
    console.error('API middleware error:', err);
    res.status(err?.status || 500).json({ message: err?.message || 'Internal server error' });
});

server.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
});
