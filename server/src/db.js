import mongoose from 'mongoose';
import { config, isProd } from './config.js';

let memoryServer;

// Connects to MONGODB_URI. In development without a URI, starts an in-memory MongoDB
// so the project runs without installing a database.
export async function connectDb() {
  let uri = config.mongoUri;
  if (!uri) {
    if (isProd) throw new Error('MONGODB_URI must be set in production');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('vfr-olympia');
    console.log('!  No MONGODB_URI set - using in-memory MongoDB (data is lost on restart)');
  }
  await mongoose.connect(uri);
  console.log('✓ MongoDB connected');
  return { inMemory: Boolean(memoryServer) };
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
