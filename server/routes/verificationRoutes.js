import express from 'express';
import { verifyVoterId } from '../controllers/verificationController.js';

const router = express.Router();

router.post('/voter-id', verifyVoterId);

export default router;
