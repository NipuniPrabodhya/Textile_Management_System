import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';

export async function connectDatabase() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is missing from backend/.env');
    }

    if (process.env.DNS_SERVERS) {
        dns.setServers(process.env.DNS_SERVERS.split(',').map(value => value.trim()));
    }

    await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 15000
    });

    console.log('Connected to MongoDB. Database:', mongoose.connection.name);
}
