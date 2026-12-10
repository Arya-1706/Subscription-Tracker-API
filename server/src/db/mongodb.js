import mongoose from 'mongoose';
import dns from 'node:dns';
import { env } from '../config/env.js';

// Preserve custom DNS configuration for development.
if (env.NODE_ENV !== 'production' && env.DNS_SERVERS) {
    dns.setServers(
        env.DNS_SERVERS.split(',').map(server => server.trim())
    );
}

// Reuse the connection across serverless invocations.
let cached = globalThis._mongoose ||
    (globalThis._mongoose = {
        conn: null,
        promise: null,
    });

export async function connectDB() {
    if (cached.conn) {
        return cached.conn;
    }

    cached.promise ||= mongoose.connect(env.DB_URI, {
        bufferCommands: false,
    });

    try {
        cached.conn = await cached.promise;
        console.log(`Connected to DB in ${env.NODE_ENV} mode`);
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        throw error;
    }
}

// Preserve compatibility with the existing index.js import.
export default connectDB;