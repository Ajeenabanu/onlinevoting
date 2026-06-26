import express from 'express';
import { castVote, checkVoteStatus, getElectionResults, getMyVoteCount, getGlobalVoteCount } from '../controllers/voteController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Publicly viewable results
router.get('/results/:electionId', getElectionResults);

// Protected voting actions
router.use(protect);

router.post('/cast', castVote);
router.get('/status/:electionId', checkVoteStatus);
router.get('/my-count', getMyVoteCount);
router.get('/global-count', admin, getGlobalVoteCount);

export default router;
