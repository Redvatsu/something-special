import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  getAdminDashboardData,
  recordSessionEvents,
  type IncomingTrackEvent,
} from './src/db/queries.ts';
import { dispatchMilestoneNotifications } from './src/lib/notifications.ts';
import { requireAdmin, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const PORT = 3000;
const isProd = process.env['NODE_ENV'] === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/audio-status', (_req, res) => {
    const audioPath = path.resolve(process.cwd(), 'public', 'audio', 'background-music.mp3');
    res.json({ exists: fs.existsSync(audioPath) });
  });

  app.post('/api/track', async (req, res) => {
    try {
      const body = req.body as {
        sessionId?: unknown;
        events?: unknown;
      };

      if (typeof body?.sessionId !== 'string' || body.sessionId.trim().length < 6 || body.sessionId.length > 120) {
        res.status(400).json({ error: 'Invalid sessionId' });
        return;
      }

      if (!Array.isArray(body.events) || body.events.length === 0 || body.events.length > 50) {
        res.status(400).json({ error: 'Events must be a non-empty array (max 50)' });
        return;
      }

      const sanitizedEvents: IncomingTrackEvent[] = [];
      for (const raw of body.events) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        if (
          typeof item['eventId'] !== 'string' ||
          typeof item['eventName'] !== 'string' ||
          typeof item['stage'] !== 'string'
        ) {
          continue;
        }
        const rawData =
          item['eventData'] && typeof item['eventData'] === 'object' && !Array.isArray(item['eventData'])
            ? (item['eventData'] as Record<string, unknown>)
            : {};

        sanitizedEvents.push({
          eventId: item['eventId'].slice(0, 140),
          eventName: item['eventName'].slice(0, 80),
          stage: item['stage'].slice(0, 50),
          eventData: rawData,
          clientTimestamp:
            typeof item['clientTimestamp'] === 'string'
              ? item['clientTimestamp']
              : undefined,
        });
      }

      if (sanitizedEvents.length === 0) {
        res.status(400).json({ error: 'No valid events provided' });
        return;
      }

      const { session, insertedEvents } = await recordSessionEvents(
        body.sessionId.trim(),
        sanitizedEvents,
      );

      // Fire milestone notifications without ever blocking or failing DB persistence
      void dispatchMilestoneNotifications(body.sessionId.trim(), insertedEvents);

      res.json({
        ok: true,
        recorded: insertedEvents.length,
        sessionStatus: session?.completionStatus ?? 'in_progress',
      });
    } catch (error) {
      console.error('Tracking endpoint error:', error);
      res.status(500).json({ error: 'Unable to save interaction right now' });
    }
  });

  app.get('/api/admin/me', requireAdmin, (req: AuthRequest, res) => {
    res.json({
      email: req.adminRecord?.email ?? req.user?.email ?? '',
      uid: req.user?.uid ?? '',
    });
  });

  app.get('/api/admin/dashboard', requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const data = await getAdminDashboardData();
      res.json({
        ...data,
        emailConfigured: Boolean(
          process.env['RESEND_API_KEY']?.trim() &&
            (process.env['NOTIFICATION_TO_EMAIL']?.trim() || process.env['ADMIN_EMAIL']?.trim()),
        ),
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).json({ error: 'Failed to load dashboard data' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
