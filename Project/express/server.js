import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase } from './db.js';
import apiRouter from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.join(__dirname, 'public');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/v1', apiRouter);

// Handle unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'API endpoint not found.'
    });
});

// Serve the React frontend
app.use(express.static(publicDirectory));

// Handle unknown routes
app.use((req, res) => {
    res.status(404).send('Page not found.');
});

// Error-handling middleware
app.use((error, req, res, next) => {
    console.error(error);

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500;

    res.status(status).json({
        error: status < 500 ? 'The request could not be processed.' : 'An internal server error occurred.'
    });
});

// Initialize database before starting the server
try {
    await initDatabase();

    app.listen(PORT, () => {
        console.log(`Server listening at http://localhost:${PORT}`);
    });
} catch (error) {
    console.error('Failed to initialize the database:', error);
    process.exit(1);
}
