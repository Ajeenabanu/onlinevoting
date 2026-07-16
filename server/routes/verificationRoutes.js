import express from 'express';
import { verifyVoterId } from '../controllers/verificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/voter-id', protect, verifyVoterId);

export default router;
