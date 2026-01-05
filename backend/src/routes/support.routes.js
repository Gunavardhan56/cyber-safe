import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/auth.middleware.js';
import {
  getComplaintMessagesController,
  sendSupportMessageController,
} from '../controllers/support.controller.js';

const router = express.Router();

// Support routes require authentication
// Both USER and SUPPORT can access (users can send messages, support can respond)
router.use(authenticate);

router.get('/complaints/:id/messages', getComplaintMessagesController);
router.post('/complaints/:id/messages', sendSupportMessageController);

export default router;

