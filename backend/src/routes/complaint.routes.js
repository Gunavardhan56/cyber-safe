import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  analyzeDescriptionController,
  createComplaintController,
  getUserComplaintsController,
  getComplaintByIdController,
  getComplaintStatusController,
} from '../controllers/complaint.controller.js';

const router = express.Router();

// Analyze endpoint (requires auth)
router.post('/analyze', authenticate, analyzeDescriptionController);

// All complaint routes require authentication
router.use(authenticate);

router.post('/', createComplaintController);
router.get('/', getUserComplaintsController);
router.get('/:id', getComplaintByIdController);
router.get('/:id/status', getComplaintStatusController);

export default router;

