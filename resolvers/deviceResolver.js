const deviceService = require('../services/deviceService');

module.exports = {
  device: async ({ id }) => deviceService.getDeviceById(id),
  devices: async () => deviceService.getAllDevices(),
  devicesByUser: async ({ userId }) => deviceService.getDevicesByUserId(userId),
  addDevice: async ({ userId, name, type, serialNumber, status }) => 
    deviceService.createDevice({ userId, name, type, serialNumber, status }),
  updateDevice: async ({ id, ...data }) => deviceService.updateDevice(id, data),
  deleteDevice: async ({ id }) => deviceService.deleteDevice(id)
};