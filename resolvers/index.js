const userResolver = require('./userResolver');
const deviceResolver = require('./deviceResolver');

module.exports = {
  Query: {
    ...userResolver, // Contains user, users
    ...deviceResolver // Contains device, devices, devicesByUser
  },
  Mutation: {
    ...userResolver, // Contains addUser, updateUser, deleteUser
    ...deviceResolver // Contains addDevice, updateDevice, deleteDevice
  }
};