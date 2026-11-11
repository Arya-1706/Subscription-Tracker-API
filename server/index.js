import app from './src/app.js';
import connectToDataBase from './src/db/mongodb.js';
import { PORT, NODE_ENV } from './src/config/env.js';

const startServer = async () => {
    try {
        await connectToDataBase();

        app.listen(PORT, () => {
            console.log(
                `Subscription Tracking API is running on http://localhost:${PORT}`
            );
            console.log(`Running in ${NODE_ENV} mode`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();