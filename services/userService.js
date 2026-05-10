const dbPromise = require('../db');

const toJson = (doc) => doc ? doc.toJSON() : null;

exports.getAllUsers = async () => {
  const { users } = await dbPromise;
  const docs = await users.find().exec();
  return docs.map(toJson);
};

exports.getUserById = async (id) => {
  const { users } = await dbPromise;
  const doc = await users.findOne(id).exec();
  return toJson(doc);
};

exports.createUser = async (data) => {
  const { users, persistData, createId } = await dbPromise;
  
  // Check unique email
  const existing = await users.findOne({ selector: { email: data.email } }).exec();
  if (existing) throw new Error('Email already exists');

  const inserted = await users.insert({
    id: createId(),
    ...data
  });

  await persistData();
  return toJson(inserted);
};

exports.updateUser = async (id, data) => {
  const { users, persistData } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return null;

  // Check unique email if changed
  if (data.email) {
    const existing = await users.findOne({ selector: { email: data.email } }).exec();
    if (existing && existing.primary !== id) throw new Error('Email already exists');
  }

  const updated = await doc.incrementalPatch(data);
  await persistData();
  return toJson(updated);
};

exports.deleteUser = async (id) => {
  const { users, devices, persistData } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return false;

  // CASCADE DELETE: Remove all devices associated with this user
  const userDevices = await devices.find({ selector: { userId: id } }).exec();
  for (const deviceDoc of userDevices) {
    await deviceDoc.remove();
  }

  await doc.remove();
  await persistData();
  return true;
};