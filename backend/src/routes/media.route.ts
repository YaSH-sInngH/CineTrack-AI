import { Router } from 'express';
import { MediaController } from '../controllers/media.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// All media routes require authentication
router.use(authenticateToken);

// Add media
router.post('/add/movie', MediaController.addMovie);
router.post('/add/tv', MediaController.addTV);
router.post('/add/anime', MediaController.addAnime);

// Get lists by status
router.get('/my-list', MediaController.getMyList);
router.get('/watching', MediaController.getWatching);
router.get('/completed', MediaController.getCompleted);
router.get('/watchlist', MediaController.getWatchlist);
router.get('/dropped', MediaController.getDropped);
router.get('/favorites', MediaController.getFavorites);

// Stats
router.get('/stats', MediaController.getStats);

// Search
router.get('/search', MediaController.searchMedia);

// Media details
router.get('/:id', MediaController.getMediaDetails);

// Update media
router.put('/:id/status', MediaController.updateStatus);
router.put('/:id/progress', MediaController.updateProgress);

// Remove media
router.delete('/:id', MediaController.removeMedia);

// Episode progress
router.post('/:userMediaId/episode', MediaController.markEpisodeWatched);
router.get('/:userMediaId/progress', MediaController.getEpisodeProgress);

export default router;