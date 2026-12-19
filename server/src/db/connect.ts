import mongoose from 'mongoose';
import { env, isProd } from '../config/env';
import dns from 'node:dns';

if (env.DNS_SERVERS) {
  dns.setServers(
    env.DNS_SERVERS.split(',').map((server) => server.trim()),
  );
}

mongoose.set('strictQuery', true);
mongoose.set('autoIndex', !isProd);

const g = globalThis as typeof globalThis & {
  __mongo?: { promise: Promise<unknown> | null };
};

const cache = (g.__mongo ??= { promise: null });

export async function connectDB(): Promise<void> {
  const state = mongoose.connection.readyState;

  if (state === 1) return;
  if (state === 0) cache.promise = null;

  cache.promise ??= mongoose
    .connect(env.DB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    })
    .catch((err) => {
      cache.promise = null;
      throw err;
    });

  await cache.promise;
}

export const pingDB = () => mongoose.connection.db!.admin().ping();