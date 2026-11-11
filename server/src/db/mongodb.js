import mongoose from 'mongoose';
import dns from 'node:dns';
import { DB_URI, NODE_ENV, DNS_SERVERS } from '../config/env.js';

// Configure custom DNS servers when provided
if (NODE_ENV !== 'production' && DNS_SERVERS) {
    dns.setServers(
        DNS_SERVERS.split(',').map(server => server.trim())
    );
}
if( !DB_URI) {
    throw new Error('Please define MONGODB_URI in environment variable inside .env.<development/production>.local');
}
 const connectToDataBase = async () => {
    try {
        await mongoose.connect(DB_URI);
        console.log(`Connected to DB  in ${NODE_ENV} mode`);
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1);
    }
}

export default connectToDataBase;