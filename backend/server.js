const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const authRoutes = require('./routes/auth');
const dataRoutes = require('./routes/data');
const deviceRoutes = require('./routes/devices');

require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/devices', deviceRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Flowmeter API is running',
    timestamp: new Date().toISOString()
  });
});

// Socket.io for real-time data
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send real-time data updates
  const sendDataUpdate = async () => {
    try {
      // You can implement real data fetching here
      const mockData = {
        instantFlow: (Math.random() * 100).toFixed(3),
        totalFlow: (Math.random() * 1000).toFixed(3),
        pulseWidth: (Math.random() * 10).toFixed(3),
        density: (Math.random() * 2).toFixed(3),
        lowAlarm: 10.5,
        highAlarm: 90.5,
        timestamp: new Date().toISOString()
      };
      socket.emit('dataUpdate', mockData);
    } catch (error) {
      console.error('Error sending data update:', error);
    }
  };

  // Send updates every 2 seconds
  const interval = setInterval(sendDataUpdate, 2000);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    clearInterval(interval);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📊 PostgreSQL Database: ${process.env.DB_NAME}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});

module.exports = { app, io };