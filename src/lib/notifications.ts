import {
  getSessionInteractionsForSummary,
  type IncomingTrackEvent,
} from '../db/queries.ts';

interface NotificationPayload {
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatReadableTime(date: Date): string {
  return (
    date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }) + ' UTC'
  );
}

interface SessionSummaryDetails {
  appreciationCards: string[];
  lettersOpened: string[];
  miniGameAnswers: Array<{ question: string; answer: string }>;
  datePreference: string | null;
}

async function buildSessionSummary(sessionId: string): Promise<SessionSummaryDetails> {
  const rows = await getSessionInteractionsForSummary(sessionId);
  const appreciationCards: string[] = [];
  const lettersOpened: string[] = [];
  const miniGameAnswers: Array<{ question: string; answer: string }> = [];
  let datePreference: string | null = null;

  for (const row of rows) {
    if (row.eventName === 'appreciation_card_opened') {
      const title = row.eventData?.['cardTitle'];
      if (typeof title === 'string' && !appreciationCards.includes(title)) {
        appreciationCards.push(title);
      }
    } else if (row.eventName === 'letter_opened') {
      const title = row.eventData?.['letterTitle'];
      if (typeof title === 'string' && !lettersOpened.includes(title)) {
        lettersOpened.push(title);
      }
    } else if (row.eventName === 'minigame_answered') {
      const question = row.eventData?.['question'];
      const answer = row.eventData?.['answer'];
      if (typeof question === 'string' && typeof answer === 'string') {
        miniGameAnswers.push({ question, answer });
      }
    } else if (row.eventName === 'date_preference_selected') {
      const adventure = row.eventData?.['adventureTitle'];
      if (typeof adventure === 'string') {
        datePreference = adventure;
      }
    }
  }

  return { appreciationCards, lettersOpened, miniGameAnswers, datePreference };
}

async function buildNotificationForEvent(
  ev: IncomingTrackEvent,
  sessionId: string,
): Promise<NotificationPayload | null> {
  const timestamp = formatReadableTime(
    ev.clientTimestamp ? new Date(ev.clientTimestamp) : new Date(),
  );

  if (ev.eventName === 'website_opened') {
    const isRevisit = Boolean(ev.eventData?.['revisit']);
    return {
      subject: isRevisit
        ? 'Deval reopened your surprise! 💌'
        : 'Deval opened your surprise! 💌',
      text: `Deval has ${isRevisit ? 'reopened' : 'opened'} Somewhere Between Us.\n\nSession: ${sessionId}\nTime: ${timestamp}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 28px; border-radius: 16px; color: #493746; max-width: 540px; border: 1px solid #F2B8C6;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 12px; font-size: 24px; color: #493746;">Deval ${isRevisit ? 'reopened' : 'opened'} your surprise! 💌</h2>
          <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; color: #8A7477; margin: 0 0 16px;">
            She is starting the journey right now. You can follow along live on /admin.
          </p>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${escapeHtml(timestamp)}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'letter_opened') {
    const letterTitle =
      typeof ev.eventData?.['letterTitle'] === 'string'
        ? ev.eventData['letterTitle']
        : 'A little letter';
    return {
      subject: `Deval opened a letter: "${letterTitle}" ✉️`,
      text: `Deval just opened the envelope "${letterTitle}".\n\nTime: ${timestamp}\nSession: ${sessionId}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 26px; border-radius: 16px; color: #493746; max-width: 540px; border: 1px solid #F2B8C6;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 10px; font-size: 22px; color: #493746;">Deval opened a letter ✉️</h2>
          <p style="font-family: sans-serif; font-size: 15px; color: #493746; margin: 0 0 14px;">
            Envelope: <strong>${escapeHtml(letterTitle)}</strong>
          </p>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${escapeHtml(timestamp)}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'minigame_completed') {
    const summary = await buildSessionSummary(sessionId);
    const quizLines =
      summary.miniGameAnswers.length > 0
        ? summary.miniGameAnswers
            .map((a, idx) => `  ${idx + 1}. ${a.question} -> ${a.answer}`)
            .join('\n')
        : '  (No answers recorded)';
    const quizHtml =
      summary.miniGameAnswers.length > 0
        ? summary.miniGameAnswers
            .map(
              (a) =>
                `<li style="margin-bottom: 6px;"><span style="color: #8A7477;">${escapeHtml(a.question)}</span><br/><strong style="color: #493746;">${escapeHtml(a.answer)}</strong></li>`,
            )
            .join('')
        : '<li style="color: #8A7477;">No answers recorded</li>';

    return {
      subject: 'Deval finished Our Little Game! 🤭',
      text: `Deval completed the This-or-That mini-game.\n\nHer picks:\n${quizLines}\n\nTime: ${timestamp}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 26px; border-radius: 16px; color: #493746; max-width: 540px; border: 1px solid #A99ACB;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #A99ACB; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 12px; font-size: 22px; color: #493746;">Deval finished Our Little Game 🤭</h2>
          <ul style="font-family: sans-serif; font-size: 14px; margin: 0 0 14px; padding-left: 18px;">${quizHtml}</ul>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${escapeHtml(timestamp)}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'date_preference_selected') {
    const adventureTitle =
      typeof ev.eventData?.['adventureTitle'] === 'string'
        ? ev.eventData['adventureTitle']
        : 'First adventure';
    return {
      subject: `Deval picked your first adventure: ${adventureTitle} ✨`,
      text: `Deval selected her favourite idea for your first adventure together!\n\nChoice: ${adventureTitle}\nTime: ${timestamp}\nSession: ${sessionId}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 28px; border-radius: 16px; color: #493746; max-width: 540px; border: 1px solid #D98598;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 12px; font-size: 22px; color: #493746;">She picked your first adventure! ✨</h2>
          <div style="background: #FCE8EC; padding: 12px 16px; border-radius: 12px; font-family: sans-serif; font-size: 16px; font-weight: 600; color: #493746; margin-bottom: 14px;">
            ${escapeHtml(adventureTitle)}
          </div>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${escapeHtml(timestamp)}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'proposal_revealed') {
    return {
      subject: 'Deval reached the proposal! ❤️',
      text: `Deval has reached the final proposal screen.\n\nSession: ${sessionId}\nTime: ${timestamp}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FCE8EC; padding: 28px; border-radius: 16px; color: #493746; max-width: 540px; border: 1px solid #D98598;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 12px; font-size: 24px; color: #493746;">Deval reached the proposal! ❤️</h2>
          <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; color: #493746; margin: 0 0 16px;">
            She made it through every chapter and is looking at the final question right now.
          </p>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Time: ${escapeHtml(timestamp)}</p>
        </div>
      `,
    };
  }

  if (ev.eventName === 'proposal_button_selected') {
    const selected =
      typeof ev.eventData?.['response'] === 'string'
        ? ev.eventData['response']
        : 'YES!';
    const summary = await buildSessionSummary(sessionId);

    const quizText =
      summary.miniGameAnswers.length > 0
        ? summary.miniGameAnswers
            .map((a, idx) => `  ${idx + 1}. ${a.question} -> ${a.answer}`)
            .join('\n')
        : '  (No mini-game answers recorded)';

    const lettersText =
      summary.lettersOpened.length > 0
        ? summary.lettersOpened.join(', ')
        : 'None recorded';

    const cardsText =
      summary.appreciationCards.length > 0
        ? summary.appreciationCards.join(', ')
        : 'None recorded';

    const quizHtml =
      summary.miniGameAnswers.length > 0
        ? summary.miniGameAnswers
            .map(
              (a) =>
                `<li style="margin-bottom: 6px;"><span style="color: #8A7477;">${escapeHtml(a.question)}</span><br/><strong style="color: #493746;">${escapeHtml(a.answer)}</strong></li>`,
            )
            .join('')
        : '<li style="color: #8A7477;">No mini-game answers recorded</li>';

    return {
      subject: 'YOU GOT A RESPONSE! 🥹',
      text: [
        'Deval has responded to your proposal!',
        '',
        `Proposal response: ${selected}`,
        `First adventure choice: ${summary.datePreference ?? 'Not selected'}`,
        `Timestamp: ${timestamp}`,
        '',
        'This or That choices:',
        quizText,
        '',
        `Letters opened: ${lettersText}`,
        `Cards unfolded: ${cardsText}`,
        `Session: ${sessionId}`,
      ].join('\n'),
      html: `
        <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 32px; border-radius: 16px; color: #493746; max-width: 560px; border: 2px solid #D98598;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
          <h2 style="margin: 0 0 14px; font-size: 26px; color: #493746;">YOU GOT A RESPONSE! 🥹</h2>
          <div style="background: #FCE8EC; padding: 14px 18px; border-radius: 12px; font-family: sans-serif; font-size: 16px; font-weight: 600; color: #493746; margin-bottom: 14px;">
            Proposal response: ${escapeHtml(selected)}
          </div>
          <div style="font-family: sans-serif; font-size: 14px; background: #FFFFFF; border: 1px solid #F2B8C6; border-radius: 12px; padding: 16px; margin-bottom: 16px;">
            <p style="margin: 0 0 10px;">
              <strong style="color: #493746;">First adventure choice:</strong>
              <span style="color: #D98598; font-weight: 600;">${escapeHtml(summary.datePreference ?? 'Not selected')}</span>
            </p>
            <p style="margin: 0 0 6px; font-weight: 600; color: #493746;">This-or-That Answers:</p>
            <ul style="margin: 0 0 12px; padding-left: 18px;">${quizHtml}</ul>
            <p style="margin: 0 0 4px; font-size: 13px; color: #8A7477;">
              <strong style="color: #493746;">Letters opened:</strong> ${escapeHtml(lettersText)}
            </p>
            <p style="margin: 0; font-size: 13px; color: #8A7477;">
              <strong style="color: #493746;">Cards unfolded:</strong> ${escapeHtml(cardsText)}
            </p>
          </div>
          <p style="font-family: sans-serif; font-size: 12px; color: #8A7477; margin: 0;">Timestamp: ${escapeHtml(timestamp)}</p>
        </div>
      `,
    };
  }

  return null;
}

function isValidHttpsWebhook(rawUrl: string | undefined): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function deliverPayload(
  payload: NotificationPayload,
  overrideToEmail?: string,
): Promise<{ emailSent: boolean; webhookSent: boolean; error?: string }> {
  const apiKey = process.env['RESEND_API_KEY']?.trim();
  const toEmail =
    overrideToEmail?.trim() ||
    process.env['NOTIFICATION_TO_EMAIL']?.trim() ||
    process.env['ADMIN_EMAIL']?.split(',')[0]?.trim();
  const fromEmail =
    process.env['NOTIFICATION_FROM_EMAIL']?.trim() ||
    'Somewhere Between Us <onboarding@resend.dev>';
  const rawWebhook = process.env['WEBHOOK_URL']?.trim();

  let emailSent = false;
  let webhookSent = false;
  let lastError: string | undefined;

  if (apiKey && toEmail) {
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
      if (response.ok) {
        emailSent = true;
      } else {
        const errBody = await response.text().catch(() => '');
        lastError = `Email failed (${response.status}): ${errBody}`;
        console.error('Resend notification failed:', response.status, errBody);
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Email request failed';
      console.error('Email notification request failed:', err);
    }
  }

  if (isValidHttpsWebhook(rawWebhook)) {
    try {
      const discordSafeContent = `**${payload.subject}**\n\n${payload.text}`.slice(0, 1900);
      const response = await fetch(rawWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: discordSafeContent,
          text: discordSafeContent,
        }),
      });
      if (response.ok) {
        webhookSent = true;
      } else {
        lastError = `Webhook failed (${response.status})`;
        console.error('Webhook notification failed:', response.status);
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Webhook request failed';
      console.error('Webhook notification request failed:', err);
    }
  }

  return { emailSent, webhookSent, error: lastError };
}

const MILESTONE_EVENT_NAMES = new Set([
  'website_opened',
  'letter_opened',
  'minigame_completed',
  'date_preference_selected',
  'proposal_revealed',
  'proposal_button_selected',
]);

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
    process.env['ADMIN_EMAIL']?.split(',')[0]?.trim();
  const rawWebhook = process.env['WEBHOOK_URL']?.trim();

  if ((!apiKey || !toEmail) && !isValidHttpsWebhook(rawWebhook)) {
    return;
  }

  const notifiedBatchKeys = new Set<string>();

  for (const ev of insertedEvents) {
    if (!MILESTONE_EVENT_NAMES.has(ev.eventName)) continue;
    const dedupeKey =
      ev.eventName === 'letter_opened'
        ? `letter:${String(ev.eventData?.['letterId'] ?? ev.eventId)}`
        : ev.eventName;

    if (notifiedBatchKeys.has(dedupeKey)) continue;

    const payload = await buildNotificationForEvent(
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
    notifiedBatchKeys.add(dedupeKey);

    await deliverPayload(payload);
  }
}

export async function sendTestNotification(adminEmail: string) {
  const payload: NotificationPayload = {
    subject: 'Test Alert: Somewhere Between Us 💌',
    text: `Your milestone alerts are working!\n\nYou'll be notified when Deval opens the surprise, opens a letter, finishes the mini-game, picks her first adventure, reaches the proposal, and answers.`,
    html: `
      <div style="font-family: Georgia, serif; background: #FFF9F3; padding: 28px; border-radius: 16px; color: #493746; max-width: 520px; border: 1px solid #D98598;">
        <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #D98598; margin: 0 0 8px;">Somewhere Between Us</p>
        <h2 style="margin: 0 0 12px; font-size: 22px; color: #493746;">Test Alert Working! 💌</h2>
        <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #493746; margin: 0;">
          You will be notified when Deval opens the surprise, opens a letter, finishes the mini-game, picks her first adventure, reaches the proposal, and answers.
        </p>
      </div>
    `,
  };

  return deliverPayload(
    payload,
    process.env['NOTIFICATION_TO_EMAIL']?.trim() || adminEmail,
  );
}
