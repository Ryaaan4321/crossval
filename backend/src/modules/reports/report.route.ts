import { Router } from 'express';
import { reportController } from './report.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { reportQuerySchema } from './report.validation.js';

const reportRoutes = Router();
reportRoutes.use(authMiddleware);

reportRoutes.get('/summary', validate(reportQuerySchema), reportController.summary);

export default reportRoutes;