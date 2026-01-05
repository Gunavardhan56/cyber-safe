import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/auth.middleware.js';
import {
  getAllComplaintsController,
  updateComplaintStatusController,
  requestCorrectionController,
  getComplaintAllowedStatusesController,
} from '../controllers/admin.controller.js';

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/complaints', getAllComplaintsController);
router.patch('/complaints/:id/status', updateComplaintStatusController);
router.post('/complaints/:id/request-correction', requestCorrectionController);
router.get('/complaints/:id/allowed-statuses', getComplaintAllowedStatusesController);

export default router;

