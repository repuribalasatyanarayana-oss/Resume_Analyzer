import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { runPipeline } from './agent.js';

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
    'http://localhost:5173',
    'https://resume-analyzer-theta-nine-26.vercel.app',
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL.replace(/\/+$/, '')] : []),
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        const corsErr = new Error('Not allowed by CORS');
        corsErr.status = 403;
        callback(corsErr);
    },
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).send('API is running');
});

app.post('/api/analyze', async (req, res) => {
    const { resume, jobDescription } = req.body ?? {};

    // 400 if any input is missing or not a non-empty string
    if (
        typeof resume !== 'string' ||
        !resume.trim() ||
        typeof jobDescription !== 'string' ||
        !jobDescription.trim()
    ) {
        return res
            .status(400)
            .json({ error: 'Resume and job description are required' });
    }

    try {
        const { analysis, coverLetter } = await runPipeline(resume, jobDescription);
        return res.status(200).json({ analysis, coverLetter });
    } catch (err) {
        console.error('Pipeline error:', err);
        return res.status(500).json({ error: 'Something went wrong' });
    }
});

// Return JSON for any unmatched route or method
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Ensure all middleware and parsing errors (including malformed JSON) return JSON
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
        return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    console.error('Unhandled server error:', err);
    const status =
        Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
            ? err.status
            : 500;
    return res.status(status).json({ error: err?.message || 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});