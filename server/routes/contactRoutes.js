import express from 'express';
import { 
  submitContactMessage, 
  getAllMessages, 
  markAsRead 
} from '../controllers/contactController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public/Voter route to submit message
router.post('/submit', submitContactMessage);

// Admin routes
router.get('/all', protect, admin, getAllMessages);
router.put('/read/:id', protect, admin, markAsRead);

export default router;
