import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// All chat routes require authentication
router.use(authenticateToken);

// Send message
router.post('/message', ChatController.sendMessage);

// Get history
router.get('/history', ChatController.getHistory);

// Clear history
router.delete('/history', ChatController.clearHistory);

// Get summary
router.get('/summary', ChatController.getSummary);

export default router;