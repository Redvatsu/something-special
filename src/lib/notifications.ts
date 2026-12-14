import type { IncomingTrackEvent } from '../db/queries.ts';

interface EmailPayload {
  subject: string;
  text: string;
  html: string;
}

function formatReadableTime(date: Date): string {
  return date.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }) + ' UTC';
}

function buildEmailForEvent(ev: IncomingTrackEvent, sessionId: string): EmailPayload | null {
  const timestamp = formatReadableTime(
    ev.clientTimestamp ? new Date(ev.clientTimestamp) : new Date(),
  );

  if (ev.eventName === 'website_opened' || ev.eventName === 'session_started') {
    return {
      subject: 'Deval opened your surprise! 💌',
      text: `Deval has opened Somewhere Between Us.\n\nSession: ${sessionId}\nTime: ${timestamp}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 28px; border-radius: 16px; color: #493746; max-width: 520px; border: 1px solid #F2B8C6;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 12px; font-size: 24px; color: #493746;">Deval opened your surprise! 💌</h2>
          <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; color: #8A7477; margin: 0 0 16px;">
            Deval has just opened Somewhere Between Us. You can follow along live in your private dashboard.
          </p>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${timestamp}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'proposal_revealed') {
    return {
      subject: 'Deval reached the proposal! ❤️',
      text: `Deval has reached the final proposal screen.\n\nSession: ${sessionId}\nTime: ${timestamp}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FCE8EC; padding: 28px; border-radius: 16px; color: #493746; max-width: 520px; border: 1px solid #D98598;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 12px; font-size: 24px; color: #493746;">Deval reached the proposal! ❤️</h2>
          <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; color: #493746; margin: 0 0 16px;">
            She made it through every chapter and is looking at the final question right now.
          </p>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${timestamp}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'proposal_button_selected') {
    const selected =
      typeof ev.eventData?.['response'] === 'string'
        ? ev.eventData['response']
        : 'YES!';
    return {
      subject: 'YOU GOT A RESPONSE! 🥹',
      text: `Deval has responded to your proposal.\n\nSelected response: ${selected}\nTimestamp: ${timestamp}\nSession: ${sessionId}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 32px; border-radius: 16px; color: #493746; max-width: 520px; border: 2px solid #D98598;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 14px; font-size: 26px; color: #493746;">YOU GOT A RESPONSE! 🥹</h2>
          <p style="font-family: sans-serif; font-size: 15px; color: #493746; margin: 0 0 12px;">
            Deval has responded to your proposal!
          </p>
          <div style="background: #FCE8EC; padding: 14px 18px; border-radius: 12px; font-family: sans-serif; font-size: 16px; font-weight: 600; color: #493746; margin-bottom: 16px;">
            Selected response: ${selected}
          </div>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Timestamp: ${timestamp}</p>
        </div>
      `,
    };
  }

  return null;
}

export async function dispatchMilestoneNotifications(
  sessionId: string,
  insertedEvents: Array<{
    eventId: string;
    eventName: string;
    stage: string;
    eventData: Record<string, unknown>;
    createdAt: Date;
  }>,
): Promise<void> {
  const apiKey = process.env['RESEND_API_KEY']?.trim();
  const toEmail =
    process.env['NOTIFICATION_TO_EMAIL']?.trim() ||
    process.env['ADMIN_EMAIL']?.trim();
  const fromEmail =
    process.env['NOTIFICATION_FROM_EMAIL']?.trim() ||
    'Somewhere Between Us <onboarding@resend.dev>';

  if (!apiKey || !toEmail) {
    return;
  }

  const notifiedTypes = new Set<string>();

  for (const ev of insertedEvents) {
    const dedupeType =
      ev.eventName === 'session_started' ? 'website_opened' : ev.eventName;
    if (notifiedTypes.has(dedupeType)) continue;

    const payload = buildEmailForEvent(
      {
        eventId: ev.eventId,
        eventName: ev.eventName,
        stage: ev.stage,
        eventData: ev.eventData,
        clientTimestamp: ev.createdAt.toISOString(),
      },
      sessionId,
    );

    if (!payload) continue;
    notifiedTypes.add(dedupeType);

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject: payload.subject,
          text: payload.text,
          html: payload.html,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.error('Resend notification failed:', response.status, errBody);
      }
    } catch (err) {
      console.error('Email notification request failed:', err);
    }
  }
}
