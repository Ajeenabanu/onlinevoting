import express from 'express';
import {
    createSymbol,
    getAllSymbols,
    updateSymbol,
    deleteSymbol
} from '../controllers/symbolController.js';

const router = express.Router();

router.get('/', getAllSymbols);
router.post('/', createSymbol);
router.put('/:id', updateSymbol);
router.delete('/:id', deleteSymbol);

export default router;
