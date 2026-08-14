import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './routes/index.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import type { Application } from 'express';

export const createApp = (): Application => {
  const app = express();
  app.use(helmet());
  app.use(
    cors({
      origin: (_origin, callback) => callback(null, true),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }
  app.get(['/', '/health'], (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'crossval-backend', timestamp: new Date().toISOString() });
  });
  app.use('/api', routes);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
};