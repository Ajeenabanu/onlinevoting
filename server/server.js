import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import connectDB from './db.js';
import authRoutes from './routes/authRoutes.js';
import symbolRoutes from './routes/symbolRoutes.js';
import electionRoutes from './routes/electionRoutes.js';
import electionCandidateRoutes from './routes/electionCandidateRoutes.js';
import voteRoutes from './routes/voteRoutes.js';
import verificationRoutes from './routes/verificationRoutes.js';
import campaignRoutes from './routes/campaignRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

console.log('[ GATEWAY ]: Security handshake initiated. URI Status:', process.env.MONGO_URI ? 'AUTHENTICATED' : 'NOT_FOUND');

const app = express();
const port = process.env.PORT || 5000;
import fs from 'fs';
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
  console.log('[ GATEWAY ]: Institutional uploads directory initialized.');
}
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static('uploads'));
connectDB();
app.use('/api/auth', authRoutes);
app.use('/api/symbols', symbolRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/participation', electionCandidateRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/verify', verificationRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (req, res) => {
    res.send('Sovereign Voting API: ONLINE');
});

app.listen(port, () => {
    console.log(`[ GATEWAY ]: Institutional sync active on port ${port}`);
});