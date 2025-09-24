const express = require('express');
const Device = require('../models/Device');

const router = express.Router();

// Get all devices
router.get('/', async (req, res) => {
  try {
    const devices = await Device.findAll();
    res.json({ success: true, devices });
  } catch (error) {
    console.error('Error fetching devices:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get device by ID
router.get('/:id', async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);
    if (!device) {
      return res.status(404).json({ message: 'Device not found' });
    }
    res.json({ success: true, device });
  } catch (error) {
    console.error('Error fetching device:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new device
router.post('/', async (req, res) => {
  try {
    const { name, deviceId, ipAddress, location } = req.body;

    if (!name || !deviceId || !ipAddress) {
      return res.status(400).json({ message: 'Name, device ID, and IP address are required' });
    }

    const device = await Device.create({
      name,
      device_id: deviceId,
      ip_address: ipAddress,
      location
    });

    res.status(201).json({ success: true, device });

  } catch (error) {
    console.error('Error creating device:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update device status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const device = await Device.updateStatus(req.params.id, status);
    res.json({ success: true, device });
  } catch (error) {
    console.error('Error updating device status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete device
router.delete('/:id', async (req, res) => {
  try {
    await Device.delete(req.params.id);
    res.json({ success: true, message: 'Device deleted successfully' });
  } catch (error) {
    console.error('Error deleting device:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;