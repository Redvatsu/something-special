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
import { dispatchMilestoneNotifications, sendTestNotification } from './src/lib/notifications.ts';
import { requireAdmin, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const PORT = 3000;
const isProd = process.env['NODE_ENV'] === 'production';

const ALLOWED_STAGES = new Set([
  'welcome',
  'introduction',
  'appreciation',
  'letters',
  'minigame',
  'adventure',
  'buildup',
  'proposal',
  'celebration',
]);

const ALLOWED_EVENTS = new Set([
  'website_opened',
  'session_started',
  'website_revisited',
  'envelope_clicked',
  'introduction_viewed',
  'appreciation_viewed',
  'appreciation_card_opened',
  'appreciation_explored',
  'letters_viewed',
  'letter_opened',
  'letters_explored',
  'minigame_started',
  'minigame_answered',
  'minigame_completed',
  'adventure_viewed',
  'date_preference_selected',
  'buildup_opened',
  'proposal_revealed',
  'proposal_button_selected',
  'celebration_opened',
  'website_completed',
]);

function sanitizeEventData(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean: Record<string, unknown> = {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, 12);
  for (const [key, val] of entries) {
    const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40);
    if (!safeKey) continue;
    if (typeof val === 'string') {
      clean[safeKey] = val.slice(0, 300);
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      clean[safeKey] = val;
    } else if (typeof val === 'boolean') {
      clean[safeKey] = val;
    }
  }
  return clean;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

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

      if (
        typeof body?.sessionId !== 'string' ||
        !/^[a-zA-Z0-9_-]{6,120}$/.test(body.sessionId.trim())
      ) {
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

        const eventName = item['eventName'].trim();
        const stage = item['stage'].trim();
        const eventId = item['eventId'].trim();

        if (!ALLOWED_EVENTS.has(eventName) || !ALLOWED_STAGES.has(stage)) {
          continue;
        }
        if (eventId.length < 4 || eventId.length > 160) {
          continue;
        }

        sanitizedEvents.push({
          eventId,
          eventName,
          stage,
          eventData: sanitizeEventData(item['eventData']),
          clientTimestamp:
            typeof item['clientTimestamp'] === 'string'
              ? item['clientTimestamp'].slice(0, 40)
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
            (process.env['NOTIFICATION_TO_EMAIL']?.trim() ||
              process.env['ADMIN_EMAIL']?.split(',')[0]?.trim()),
        ),
        webhookConfigured: Boolean(process.env['WEBHOOK_URL']?.trim()?.startsWith('https://')),
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).json({ error: 'Failed to load dashboard data' });
    }
  });

  app.post('/api/admin/test-notification', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const email = req.adminRecord?.email ?? req.user?.email ?? '';
      const result = await sendTestNotification(email);
      res.json(result);
    } catch (error) {
      console.error('Test notification error:', error);
      res.status(500).json({ error: 'Failed to send test notification' });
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
