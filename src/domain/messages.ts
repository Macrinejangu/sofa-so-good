// Reminder copy. Rule: roast the effort, never the body — no weight, food or
// appearance jokes. Starter set; Sprint 2 grows it to ~40 lines per tone.

import type { ReminderKind } from './reminders';
import type { SavageLevel } from './types';

type Lines = Record<ReminderKind, string[][]>; // [intensity][variants]

const SAVAGE: Lines = {
  workout: [
    ["{day} day. Those muscles won't train themselves.", '{day} today. The gym misses you. Weirdly.'],
    ["Still in bed? The dumbbells don't snooze.", 'Your sofa is winning. Again.'],
    [
      'Your excuses are getting heavier than your weights.',
      'KES 5,000 says you show up. Prove it right.',
    ],
    ['30 minutes. Your MMF is licking its lips.', 'Window closing. So is my patience.'],
  ],
  final_call: [[], [], [], ['Last call. Check in, give a real reason, or pay up.']],
  steps: [['{steps} steps today. The sofa has had enough of you.']],
  weekly_checkin: [['Sunday check-in: weight, measurements, photos. Two minutes.']],
};

const SPICY: Lines = {
  workout: [
    ["{day} day. Let's go.", 'Training day: {day}.'],
    ['Gym window is open. You coming?', "Don't let the morning slip away."],
    ['Time is ticking on today’s session.', 'Remember the KES 5,000.'],
    ['Last stretch of the window. Get moving.'],
  ],
  final_call: [[], [], [], ['Final reminder: check in or log your reason today.']],
  steps: [['Step target today: {steps}. A walk will do it.']],
  weekly_checkin: [['Weekly check-in time: weight, measurements, photos.']],
};

const MILD: Lines = {
  workout: [
    ['Today is {day}. Whenever you’re ready.'],
    ['Gentle nudge: {day} is on the plan today.'],
    ['Still time for {day} today.'],
    ['Not feeling it? You can log a reason instead.'],
  ],
  final_call: [[], [], [], ['Today’s window closes soon. Check in or log a reason.']],
  steps: [['Step goal today: {steps}. Be kind to yourself.']],
  weekly_checkin: [['Weekly check-in whenever you’re ready this morning.']],
};

const BY_TONE: Record<SavageLevel, Lines> = { savage: SAVAGE, spicy: SPICY, mild: MILD };

export function reminderText(
  tone: SavageLevel,
  kind: ReminderKind,
  intensity: number,
  vars: { day?: string; steps?: number },
  /** pass a stable number (e.g. minutes since midnight) to rotate variants */
  seed = 0,
): string {
  const tiers = BY_TONE[tone][kind];
  // Use the closest tier at or below the requested intensity that has lines.
  let tier: string[] = [];
  for (let i = Math.min(intensity, tiers.length - 1); i >= 0 && tier.length === 0; i--) {
    tier = tiers[i];
  }
  const line = tier[seed % tier.length] ?? '';
  return line
    .replace('{day}', vars.day ?? 'Training')
    .replace('{steps}', vars.steps?.toLocaleString('en-KE') ?? '');
}
