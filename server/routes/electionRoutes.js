import express from 'express';
import { createElection, getAllElections, publishResult } from '../controllers/electionController.js';

const router = express.Router();

router.post('/', createElection);
router.get('/', getAllElections);
router.patch('/:id/publish-result', publishResult);

export default router;
