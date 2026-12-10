import app from './src/app.js';
import { PORT, NODE_ENV } from './src/config/env.js';

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(
            `Subscription Tracking API is running on http://localhost:${PORT}`
        );
        console.log(`Running in ${NODE_ENV} mode`);
    });
}

export default app;