import { Router } from 'express';
import authRoutes from '../modules/auth/auth.route.js';
import documentroutes from '../modules/documents/document.route.js';
import reportRoutes from '../modules/reports/report.route.js';

const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/documents', documentroutes);
routes.use('/document', documentroutes);
routes.use('/reports', reportRoutes);
routes.use('/report', reportRoutes);

export default routes;