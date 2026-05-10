const express = require('express');
const router = express.Router();
const deviceService = require('../services/deviceService');

// GET /devices
router.get('/', async (req, res) => {
  try {
    const devices = await deviceService.getAllDevices();
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /devices/user/:userId (Helper to get devices by user)
router.get('/user/:userId', async (req, res) => {
  try {
    const devices = await deviceService.getDevicesByUserId(req.params.userId);
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /devices/:id
router.get('/:id', async (req, res) => {
  try {
    const device = await deviceService.getDeviceById(req.params.id);
    if (!device) return res.status(404).json({ error: 'Device not found' });
    res.json(device);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /devices
router.post('/', async (req, res) => {
  try {
    const device = await deviceService.createDevice(req.body);
    res.status(201).json(device);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /devices/:id
router.put('/:id', async (req, res) => {
  try {
    const device = await deviceService.updateDevice(req.params.id, req.body);
    if (!device) return res.status(404).json({ error: 'Device not found' });
    res.json(device);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /devices/:id
router.delete('/:id', async (req, res) => {
  try {
    const success = await deviceService.deleteDevice(req.params.id);
    if (!success) return res.status(404).json({ error: 'Device not found' });
    res.json({ message: 'success' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;