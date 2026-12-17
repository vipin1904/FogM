import cors from 'cors';
import express from 'express';
import { DemoTrainDataProvider } from './providers/demoTrainProvider.js';
import { getDataStore } from './services/dataStore.js';
import { logEvent } from './utils/logger.js';
import { FogmRouter } from './functions/routerCore.js';

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

const store = getDataStore();
const demoProvider = new DemoTrainDataProvider();
const router = new FogmRouter(store, demoProvider);

app.all('/api/*', async (req, res) => {
  try {
    const result = await router.handle({
      method: req.method,
      path: req.path,
      authHeader: req.headers.authorization,
      body: req.body,
    });
    if (result.statusCode === 204) {
      res.status(204).send();
      return;
    }
    res.status(result.statusCode).json(result.body);
  } catch (err) {
    logEvent('ERROR', 'LOCAL_SERVER_ERROR', {
      path: req.path,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  logEvent('INFO', 'FOGM_LOCAL_SERVER_STARTED', {
    port: PORT,
    mode: process.env.FOGM_MODE || 'demo',
    url: `http://localhost:${PORT}/api/health`,
  });
});
