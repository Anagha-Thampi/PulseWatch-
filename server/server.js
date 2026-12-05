
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cron from 'node-cron';

import connectDB from './config/db.js';
import websiteRoutes from './routes/websiteRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

import { checkAllWebsites } from './services/monitorService.js';

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json());

// API routes
app.use('/api/websites', websiteRoutes);
app.use('/api/ai', aiRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({
        message: 'Website Uptime Monitor API is running!'
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        // Run the first monitoring cycle
        console.log('Starting initial monitoring cycle...');
        await checkAllWebsites();

        // Run monitoring every 60 seconds
        cron.schedule('* * * * *', async () => {
            console.log('Starting scheduled website checks...');
            await checkAllWebsites();
        });

        console.log('Monitoring scheduler started.');

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
