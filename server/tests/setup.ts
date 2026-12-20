import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll } from 'vitest';

const mongod = await MongoMemoryServer.create();

process.env.DB_URI = mongod.getUri('tracker-test');
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MAX_SUBSCRIPTIONS_PER_USER = '3';

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});