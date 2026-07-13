import express from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import router from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';

export const createApp = () => {
  const app = express();

  app.use(pinoHttp());

  // ============================================================
  // SECURITY FIX:
  // Restrict CORS to trusted frontend origins instead of allowing
  // every origin. Configure allowed origins using WEB_ORIGIN.
  //
  // Example:
  // WEB_ORIGIN=http://localhost:3000,https://myapp.com
  // ============================================================
  const allowedOrigins = (process.env.WEB_ORIGIN ?? '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests without Origin (Postman, curl, server-to-server)
        if (!origin) {
          return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new Error('CORS policy: Origin not allowed'));
      },

      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) =>
    res.json({
      success: true,
      message: 'Healthy',
      data: {
        status: 'ok',
      },
    }),
  );

  const swagger = swaggerJsdoc({
    definition: {
      openapi: '3.0.0',

      info: {
        title: 'BugForge API',
        version: '1.0.0',
      },

      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
          },
        },
      },
    },

    apis: [],
  });

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swagger));

  app.use('/api/v1', router);

  app.use(notFound);

  app.use(errorHandler);

  return app;
};