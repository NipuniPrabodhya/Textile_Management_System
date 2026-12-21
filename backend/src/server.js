import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './config/database.js';
import * as models from './models/index.js';
import authRoutes from './routes/auth.js';
import resourceRoutes from './routes/resources.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Reject cross-origin form-style writes. Vite proxies local JSON API requests.
app.use('/api', (req, res, next) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
        && req.get('X-Textile-Request') !== '1') {
        return res.status(403).json({ message: 'Invalid request.' });
    }
    next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api', resourceRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));

if (process.env.NODE_ENV === 'production') {
    const directory = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
    app.use(express.static(directory));
    app.get('*', (req, res) => res.sendFile(path.join(directory, 'index.html')));
}

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 11000) {
        return res.status(409).json({ message: 'A record with these unique details already exists.' });
    }
    if (['ValidationError', 'CastError'].includes(error.name)) {
        return res.status(400).json({ message: error.message });
    }

    if (error.status && error.status < 500) {
        return res.status(error.status).json({ message: error.message });
    }

    console.error('Request failed:', error.name);
    res.status(500).json({ message: 'Unable to complete the request.' });
});

async function start() {
    const secret = process.env.JWT_SECRET || '';
    if (secret.length < 32 || secret.startsWith('replace_')) {
        throw new Error('Set a strong JWT_SECRET (at least 32 characters) in backend/.env.');
    }

    await connectDatabase();
    await Promise.all(Object.values(models).map(model => model.init()));
    app.listen(Number(process.env.PORT || 5000), () => {
        console.log('API running on port', process.env.PORT || 5000);
    });
}

start().catch(error => {
    console.error('Startup failed:', error.name, error.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/g, '[connection string hidden]'));
    process.exit(1);
});
