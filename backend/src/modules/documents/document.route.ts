import { Router } from 'express';
import { documentController } from './document.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  createDocumentSchema,
  updateDocumentSchema,
  documentIdSchema,
} from './document.validation.js';

const documentroutes = Router();
documentroutes .use(authMiddleware);

documentroutes .post('/', validate(createDocumentSchema), documentController.create);
documentroutes .get('/', documentController.list);
documentroutes .get('/:id', validate(documentIdSchema), documentController.getById);
documentroutes .patch('/:id', validate(updateDocumentSchema), documentController.update);
documentroutes .delete('/:id', validate(documentIdSchema), documentController.remove);
documentroutes .post('/:id/finalize', validate(documentIdSchema), documentController.finalize);
documentroutes .post('/:id/duplicate', validate(documentIdSchema), documentController.duplicate);

export default documentroutes;