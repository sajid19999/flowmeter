const express = require('express');
const SensorData = require('../models/SensorData');
const Device = require('../models/Device');

const router = express.Router();

// Get latest sensor data
router.get('/latest', async (req, res) => {
  try {
    // For now, get the first device (you can modify this based on user's devices)
    const devices = await Device.findAll();
    if (devices.length === 0) {
      return res.status(404).json({ message: 'No devices found' });
    }

    const latestData = await SensorData.getLatest(devices[0].id);
    
    if (!latestData) {
      return res.json({
        instantFlow: 0,
        totalFlow: 0,
        pulseWidth: 0,
        density: 0,
        lowAlarm: 10.5,
        highAlarm: 90.5,
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      instantFlow: parseFloat(latestData.instant_flow),
      totalFlow: parseFloat(latestData.total_flow),
      pulseWidth: parseFloat(latestData.pulse_width),
      density: parseFloat(latestData.density),
      lowAlarm: parseFloat(latestData.low_alarm),
      highAlarm: parseFloat(latestData.high_alarm),
      timestamp: latestData.timestamp
    });

  } catch (error) {
    console.error('Error fetching latest data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get historical data for charts
router.get('/historical', async (req, res) => {
  try {
    const devices = await Device.findAll();
    if (devices.length === 0) {
      return res.status(404).json({ message: 'No devices found' });
    }

    const historicalData = await SensorData.getHistoricalData(devices[0].id, 30);
    
    // If no historical data, generate mock data
    if (historicalData.length === 0) {
      const mockData = Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        avg_instant_flow: (Math.random() * 100).toFixed(3),
        max_flow: (Math.random() * 120).toFixed(3),
        min_flow: (Math.random() * 80).toFixed(3)
      }));
      return res.json(mockData);
    }

    res.json(historicalData);

  } catch (error) {
    console.error('Error fetching historical data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Store sensor data from ESP32
router.post('/sensor-data', async (req, res) => {
  try {
    const { deviceId, instantFlow, totalFlow, pulseWidth, density, lowAlarm, highAlarm } = req.body;

    // Find device
    const device = await Device.findByDeviceId(deviceId);
    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }

    // Store sensor data
    const sensorData = await SensorData.create({
      device_id: device.id,
      instant_flow: instantFlow,
      total_flow: totalFlow,
      pulse_width: pulseWidth,
      density: density,
      low_alarm: lowAlarm,
      high_alarm: highAlarm
    });

    // Update device status
    await Device.updateStatus(device.id, 'online');

    res.status(201).json({ success: true, data: sensorData });

  } catch (error) {
    console.error('Error storing sensor data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;