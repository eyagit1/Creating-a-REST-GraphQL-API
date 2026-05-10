const dbPromise = require('../db');

const toJson = (doc) => doc ? doc.toJSON() : null;

exports.getAllDevices = async () => {
  const { devices } = await dbPromise;
  const docs = await devices.find().exec();
  return docs.map(toJson);
};

exports.getDeviceById = async (id) => {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return toJson(doc);
};

exports.getDevicesByUserId = async (userId) => {
  const { devices } = await dbPromise;
  const docs = await devices.find({ selector: { userId } }).exec();
  return docs.map(toJson);
};

exports.createDevice = async (data) => {
  const { devices, users, persistData, createId } = await dbPromise;

  // CONSTRAINT: Device cannot exist without a user
  const user = await users.findOne(data.userId).exec();
  if (!user) throw new Error('Referenced User does not exist');

  const inserted = await devices.insert({
    id: createId(),
    ...data
  });

  await persistData();
  return toJson(inserted);
};

exports.updateDevice = async (id, data) => {
  const { devices, users, persistData } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return null;

  // If changing userId, check new user exists
  if (data.userId) {
    const user = await users.findOne(data.userId).exec();
    if (!user) throw new Error('Referenced User does not exist');
  }

  const updated = await doc.incrementalPatch(data);
  await persistData();
  return toJson(updated);
};

exports.deleteDevice = async (id) => {
  const { devices, persistData } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return false;

  await doc.remove();
  await persistData();
  return true;
};