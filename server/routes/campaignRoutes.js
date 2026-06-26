import express from 'express';
import { protect, candidate } from '../middleware/authMiddleware.js';
import { 
  getMyCampaigns, 
  createCampaign, 
  updateCampaign, 
  deleteCampaign,
  getAllCampaigns,
  toggleLikeCampaign
} from '../controllers/campaignController.js';

const router = express.Router();

// General Routes (Accessible to any authenticated user like voter/candidate)
router.get('/all', protect, getAllCampaigns);
router.post('/:id/like', protect, toggleLikeCampaign);

// Candidate Specific Routes
router.get('/my-campaigns', protect, candidate, getMyCampaigns);
router.post('/create', protect, candidate, createCampaign);
router.put('/:id', protect, candidate, updateCampaign);
router.delete('/:id', protect, candidate, deleteCampaign);

export default router;
