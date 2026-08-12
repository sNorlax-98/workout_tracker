import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Exercise from '../models/Exercise.js';
import seedExercises from '../data/exercises.js';

let memoryServer = null;

// Data directory used when no MONGODB_URI is set. The embedded mongod writes
// its data files here, so workouts/accounts survive backend restarts on this
// machine. Override the location with the MONGOMS_DB_PATH env var.
function defaultDbPath() {
  const serverRoot = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
  return process.env.MONGOMS_DB_PATH || path.join(serverRoot, '.data', 'mongodb');
}

// Connect to MongoDB. Prefers MONGODB_URI from the environment (Atlas / local
// install); otherwise boots an embedded mongod via mongodb-memory-server with
// a persistent dbPath so data lives on disk. First start downloads the mongod
// binary (~600MB), needs internet once.
export async function connectDB() {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    const dbPath = defaultDbPath();
    fs.mkdirSync(dbPath, { recursive: true });
    console.log(`MONGODB_URI not set — starting local MongoDB, data persisted to: ${dbPath}`);
    memoryServer = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: 'wiredTiger' },
    });
    uri = memoryServer.getUri();
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName: 'workout_tracker' });
  console.log(`MongoDB connected: ${uri.split('@').pop()}`);

  await seedIfEmpty();
  return { uri };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

// Idempotent: only inserts the library if the Exercise collection is empty.
// insertMany runs with ordered:false and duplicate-key errors are swallowed —
// a unique {name, createdBy} index means a concurrent/previous seed can never
// pile up duplicate exercises, even after an unclean restart.
async function seedIfEmpty() {
  const count = await Exercise.estimatedDocumentCount();
  if (count > 0) {
    console.log(`Exercise library already seeded (${count} exercises).`);
    return;
  }
  try {
    await Exercise.insertMany(seedExercises, { ordered: false });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
  console.log(`Seeded exercise library: ${seedExercises.length} exercises.`);
}
