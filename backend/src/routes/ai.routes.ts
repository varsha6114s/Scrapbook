import { Router } from 'express';
import { aiController } from '../controllers/ai.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All AI routes require authentication
router.use(authenticateToken);

// Layout generation
router.post('/generate-layout', aiController.generateLayout.bind(aiController));

// Caption generation
router.post('/generate-caption', aiController.generateCaption.bind(aiController));

// Sticker generation
router.post('/generate-sticker', aiController.generateSticker.bind(aiController));

// Smart suggestions
router.post('/suggest', aiController.getSuggestions.bind(aiController));

export default router;

