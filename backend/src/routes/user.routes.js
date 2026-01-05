import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { updateProfileController } from '../controllers/user.controller.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

router.patch('/profile', updateProfileController);

export default router;

