import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// All user routes are protected
router.use(authenticateToken);

router.get('/profile', UserController.getProfile);
router.get('/preferences', UserController.getPreferences);
router.put('/preferences', UserController.updatePreferences);

export default router;