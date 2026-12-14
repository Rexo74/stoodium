import express, { type Request, type Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  handleDeckGenerate,
  handleHealth,
  handleMediaExtract,
  handleStepImage,
  handleStepTransform,
  handleTeacherGenerate,
  handleTutor,
} from './api/_aiService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (req: Request, res: Response) => handleHealth(req, res));
  app.post('/api/media/extract', (req: Request, res: Response) => handleMediaExtract(req, res));
  app.post('/api/deck/generate', (req: Request, res: Response) => handleDeckGenerate(req, res));
  app.post('/api/teacher/generate', (req: Request, res: Response) => handleTeacherGenerate(req, res));
  app.post('/api/step/image', (req: Request, res: Response) => handleStepImage(req, res));
  app.post('/api/step/transform', (req: Request, res: Response) => handleStepTransform(req, res));
  app.post('/api/tutor', (req: Request, res: Response) => handleTutor(req, res));

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`studium.ai server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
