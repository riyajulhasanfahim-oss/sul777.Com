import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { BONUS_SET, type BonusSpot } from './src/components/games/royalSpinConfig.ts';
import { RoyalSpinError, RoyalSpinService } from './server/royalSpinService.ts';

const INITIAL_ADMIN_EMAIL = 'frofficialbd1@gmail.com';

let firebaseProjectId = '';
try {
  const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
    if (typeof parsed.projectId === 'string') firebaseProjectId = parsed.projectId;
  }
} catch {
  firebaseProjectId = '';
}

const adminApp = firebaseProjectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseProjectId })
  : null;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

const royalSpin = new RoyalSpinService();

async function verifyFirebaseIdTokenHeader(req: Request): Promise<{ uid: string; email?: string; emailVerified: boolean } | null> {
  const raw = req.headers['x-firebase-id-token'];
  if (typeof raw !== 'string' || !raw.trim() || !adminApp) return null;
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(raw.trim());
    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
    throw new RoyalSpinError(401, 'MISSING_TOKEN', 'Missing Authorization Bearer token.');
  }
  const token = header.slice(7).trim();
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    throw new RoyalSpinError(401, 'INVALID_TOKEN', 'Malformed session token.');
  }
  return token;
}

function handleApiError(res: Response, err: unknown): void {
  if (err instanceof RoyalSpinError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  res.status(500).json({ error: 'Internal server error.', code: 'INTERNAL_ERROR' });
}

app.use('/api/royal-spin', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.get('/api/royal-spin/config', (_req: Request, res: Response) => {
  res.json({ config: royalSpin.getConfig() });
});

app.post('/api/royal-spin/config', async (req: Request, res: Response) => {
  try {
    const verified = await verifyFirebaseIdTokenHeader(req);
    if (
      !verified ||
      !verified.emailVerified ||
      verified.email?.toLowerCase() !== INITIAL_ADMIN_EMAIL.toLowerCase()
    ) {
      throw new RoyalSpinError(403, 'ADMIN_REQUIRED', 'Verified administrator authentication required.');
    }
    res.json({ config: royalSpin.updateConfig(req.body ?? {}) });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/session', async (req: Request, res: Response) => {
  try {
    const verified = await verifyFirebaseIdTokenHeader(req);
    res.status(201).json(royalSpin.createSession(verified?.uid));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.get('/api/royal-spin/state', (req: Request, res: Response) => {
  try {
    res.json({ state: royalSpin.getState(extractBearerToken(req)) });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/bet', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    const body = req.body ?? {};
    res.json({
      state: royalSpin.placeBet(token, {
        roundId: body.roundId,
        spot: body.spot,
        amount: body.amount,
        idempotencyKey: body.idempotencyKey,
      }),
    });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/bet/group', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    const body = req.body ?? {};
    res.json({
      state: royalSpin.placeGroupBet(token, {
        roundId: body.roundId,
        spots: body.spots,
        amountEach: body.amountEach,
        idempotencyKey: body.idempotencyKey,
      }),
    });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.delete('/api/royal-spin/bet/last', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    const roundId = req.body?.roundId ?? req.query?.roundId;
    res.json({ state: royalSpin.undoLastBet(token, roundId) });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/bet/double', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    const body = req.body ?? {};
    res.json({
      state: royalSpin.doubleBets(token, {
        roundId: body.roundId,
        idempotencyKey: body.idempotencyKey,
      }),
    });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/bet/repeat', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    const body = req.body ?? {};
    res.json({
      state: royalSpin.repeatPreviousBets(token, {
        roundId: body.roundId,
        idempotencyKey: body.idempotencyKey,
      }),
    });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/spin', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    res.json({ state: royalSpin.spinRound(token, req.body?.roundId) });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/bonus/play', (req: Request, res: Response) => {
  try {
    const token = extractBearerToken(req);
    const body = req.body ?? {};
    res.json(royalSpin.playBonus(token, { bonusId: body.bonusId, choice: body.choice }));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/bonus/practice', (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    if (typeof body.bonusType !== 'string' || !BONUS_SET.has(body.bonusType)) {
      throw new RoyalSpinError(400, 'INVALID_BONUS_TYPE', 'Invalid bonus type.');
    }
    res.json({
      resolution: royalSpin.generatePracticeBonus(body.bonusType as BonusSpot, String(body.choice ?? '')),
    });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/round/next', (req: Request, res: Response) => {
  try {
    res.json({ state: royalSpin.nextRound(extractBearerToken(req)) });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/royal-spin/reset-demo', (req: Request, res: Response) => {
  try {
    res.json({ state: royalSpin.resetDemoCredits(extractBearerToken(req)) });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'status' in err) {
    res.status(400).json({ error: 'Malformed JSON body.', code: 'BAD_JSON' });
    return;
  }
  next(err);
});

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
