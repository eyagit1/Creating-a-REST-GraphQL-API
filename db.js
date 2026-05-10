const fs = require('fs/promises');
const path = require('path');
const { createHash, randomUUID } = require('crypto');
const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');
const { wrappedValidateAjvStorage } = require('rxdb/plugins/validate-ajv');

const DATA_DIR = path.join(__dirname, 'data');
const SNAPSHOT_FILE = path.join(DATA_DIR, 'users.snapshot.json');


const userSchema = {
  title: 'user schema',
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string', minLength: 1, maxLength: 120 },
    email: { type: 'string', minLength: 3, maxLength: 190 },
    password: { type: 'string', minLength: 1, maxLength: 255 }
  },
  required: ['id', 'name', 'email', 'password'],
  indexes: ['email']
};
// ... existing imports ...

// Add deviceSchema definition after userSchema
const deviceSchema = {
  title: 'device schema',
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    userId: { type: 'string' }, // Foreign key to User
    name: { type: 'string' },
    type: { type: 'string', enum: ['laptop', 'smartphone', 'tablet', 'server'] },
    serialNumber: { type: 'string' },
    status: { type: 'string', enum: ['active', 'inactive', 'maintenance'] }
  },
  required: ['id', 'userId', 'name', 'type', 'serialNumber', 'status'],
  indexes: ['userId']
};

// Update persistUsers and add persistDevices
async function persistData(db) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  
  // Persist Users
  const users = await db.users.find().exec();
  await fs.writeFile(
    path.join(DATA_DIR, 'users.snapshot.json'),
    JSON.stringify(users.map(d => d.toJSON()), null, 2),
    'utf8'
  );

  // Persist Devices
  const devices = await db.devices.find().exec();
  await fs.writeFile(
    path.join(DATA_DIR, 'devices.snapshot.json'),
    JSON.stringify(devices.map(d => d.toJSON()), null, 2),
    'utf8'
  );
}

async function loadDeviceSnapshot() {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, 'devices.snapshot.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

// UPDATE initDatabase function:
async function initDatabase() {
  // ... storage setup same as before ...

  const db = await createRxDatabase({
    name: 'tp7-rxdb-memory',
    storage,
    eventReduce: true,
    multiInstance: false,
    hashFunction
  });

  // UPDATED: Add both collections
  await db.addCollections({
    users: { schema: userSchema },
    devices: { schema: deviceSchema }
  });

  // Load initial data for users
  const initialUsers = await loadSnapshot();
  if (initialUsers.length > 0) {
    await db.users.bulkInsert(initialUsers);
  }

  // Load initial data for devices
  const initialDevices = await loadDeviceSnapshot();
  if (initialDevices.length > 0) {
    await db.devices.bulkInsert(initialDevices);
  }

  return {
    db,
    users: db.users,
    devices: db.devices,
    persistData: () => persistData(db), // Single function to persist all
    createId: () => randomUUID()
  };
}

module.exports = initDatabase();

async function hashFunction(input) {
  if (input instanceof ArrayBuffer) {
    input = Buffer.from(input);
  }
  if (typeof Blob !== 'undefined' && input instanceof Blob) {
    input = Buffer.from(await input.arrayBuffer());
  }
  if (!Buffer.isBuffer(input)) {
    input = Buffer.from(String(input));
  }
  return createHash('sha256').update(input).digest('hex');
}

async function loadSnapshot() {
  try {
    const raw = await fs.readFile(SNAPSHOT_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function persistUsers(collection) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const docs = await collection.find().exec();
  const users = docs.map((doc) => doc.toJSON());
  await fs.writeFile(SNAPSHOT_FILE, JSON.stringify(users, null, 2), 'utf8');
}

async function initDatabase() {
  const storage = wrappedValidateAjvStorage({
    storage: getRxStorageMemory()
  });

  const db = await createRxDatabase({
    name: 'tp7-rxdb-memory',
    storage,
    eventReduce: true,
    multiInstance: false,
    hashFunction
  });

  await db.addCollections({
    users: { schema: userSchema }
  });

  const initialUsers = await loadSnapshot();
  if (initialUsers.length > 0) {
    await db.users.bulkInsert(initialUsers);
  }

  return {
    db,
    users: db.users,
    persistUsers,
    createId: () => randomUUID()
  };
}

module.exports = initDatabase();