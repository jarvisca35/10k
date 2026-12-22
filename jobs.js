// The daily and weekly schedule: your original 10k messages plus the three plans.
// Each job: id, time (HH:MM, New York), days, optional from/until/date (YYYY-MM-DD),
// and text(ctx) returning the message (or null to skip). action: 'checkin' starts the check-in.
const P = require('./plan');
const D = require('./data');
const { esc, addDays } = require('./util');

const randomFrom = (list) => list[Math.floor(Math.random() * list.length)];

function tradingLine(ctx) {
  const w = ctx.tradingWeek;
  return w ? `Trading week ${w.n} of 12: <b>${esc(w.focus)}</b>` : null;
}

function challengeFor(date) {
  const [y, m, d] = date.split('-').map(Number);
  return D.currentChallenge(new Date(y, m - 1, d));
}

function workoutText(dow) {
  const w = D.workouts[dow];
  return `🏋️ Today's split: <b>${esc(w.title)}</b>\n` + w.exercises.map((e) => `• ${esc(e)}`).join('\n');
}

function checklistText(items, header) {
  return `${header}\n` + items.map((i) => `☐ ${esc(i)}`).join('\n');
}

const RULES = '🎯 <b>Prop Account Rules</b>\n$1,500 total profit target\nNo single day above 50% of total profit\nProcess over profit. Every trade justified before entry.';

function savedIdeas(ctx) {
  const since = addDays(ctx.date, -7);
  const ideas = (ctx.store.data.ideas || []).filter((i) => i.date >= since);
  if (!ideas.length) return 'No ideas saved this week. Use /idea during your research timer.';
  return 'Ideas you saved this week:\n' + ideas.map((i) => `• ${esc(i.text)}`).join('\n');
}

const JOBS = [
  // ----- Morning -----
  { id: 'wake', time: '06:20', days: P.EVERY_DAY,
    text: (ctx) => `⏰ 6:20 AM. Feet on the floor.\nDay ${ctx.dayNumber} of the run. $10k a month is the target. Let's work.\nTikTok and Instagram stay closed for the first hour.` },

  { id: 'quote', time: '06:25', days: P.EVERY_DAY,
    text: () => `💬 ${esc(randomFrom(D.quotes))}` },

  { id: 'breakfast', time: '06:30', days: P.EVERY_DAY,
    text: () => '🍳 6:30 AM. Breakfast — stick to what you prepped. Protein with it: eggs, Greek yogurt or a shake.' },

  { id: 'drill', time: '06:32', days: P.WEEKDAYS,
    text: (ctx) => {
      const t = tradingLine(ctx);
      return `🧠 <b>Morning drill, 10 minutes</b>\n` +
        `1. Mental math, 2 min (Zetamac). Send your score with /math 42\n` +
        `2. Overnight read, 5 min: your contract against yesterday's high, low and close, plus today's scheduled news and times\n` +
        `3. One probability problem, 3 min (Mosteller or Zhou). Write the answer, check it tonight` + (t ? `\n\n${t}` : '');
    } },

  { id: 'monday-checklist', time: '06:35', days: [1],
    text: () => checklistText(D.mondayChecklist, '📋 <b>Monday Setup Checklist:</b>') },

  { id: 'monday-challenge', time: '06:38', days: [1],
    text: (ctx) => { const c = challengeFor(ctx.date); return `🔥 <b>THIS WEEK'S CHALLENGE</b>\n\n${esc(c.title)}\n${esc(c.detail)}`; } },

  { id: 'leave', time: '06:40', days: P.EVERY_DAY,
    text: () => '🚪 6:40 AM. Out the door. Focus mode on.' },

  // ----- Reset week one (one-off, dated) -----
  { id: 'reset-d1', time: '10:00', date: '2026-12-12',
    text: () => `📵 <b>Reset day 1</b>\nSet App Limits (30 min a day total for TikTok and Instagram, Block at End of Limit on), Downtime 8:30 PM to 7:00 AM, and a Screen Time passcode a friend types. Move both apps off the Home Screen.` },
  { id: 'reset-d2', time: '10:00', date: '2026-12-13',
    text: () => `📵 <b>Reset day 2</b>\nTurn on the grayscale triple-click shortcut, turn off TikTok and Instagram notifications (keep comments if you're posting), and put your book app where TikTok was.` },
  { id: 'reset-d3', time: '12:15', date: '2026-12-14',
    text: () => `🥗 <b>Reset day 3</b>\nAdd 5 lunches and pre-gym snacks to your meal prep this week.` },
  { id: 'reset-d4', time: '12:15', date: '2026-12-15',
    text: () => `☕ <b>Reset day 4</b>\nThe 2 PM caffeine cutoff starts today. Tonight the phone charges outside the bedroom.` },
  { id: 'reset-d5', time: '12:15', date: '2026-12-16',
    text: () => `⏱️ <b>Reset day 5</b>\nTonight, try your first 20-minute research block for video ideas with a timer on. Goal: 5 ideas, saved with /idea.` },
  { id: 'reset-d7', time: '12:15', date: '2026-12-18',
    text: () => `📊 <b>Reset check</b>\nLook at your Screen Time weekly report and tighten or loosen the 30-minute limit.` },

  // ----- Midday -----
  { id: 'verse', time: '12:00', days: P.EVERY_DAY,
    text: () => `🙏 ${esc(randomFrom(D.bibleVerses))}` },

  { id: 'midday', time: '12:30', days: P.EVERY_DAY,
    text: (ctx) => `⚡ ${esc(D.middayChallenges[ctx.dow])}` },

  { id: 'midweek', time: '13:00', days: [3],
    text: (ctx) => `🔥 Midweek check — still holding it?\n\n${esc(challengeFor(ctx.date).title)}` },

  { id: 'caffeine', time: '13:45', days: P.EVERY_DAY, from: '2026-12-15',
    text: () => '☕ Caffeine cutoff at 2 PM. Water from here on.' },

  { id: 'afternoon', time: '15:00', days: P.EVERY_DAY,
    text: (ctx) => `💪 ${esc(D.afternoonPushes[ctx.dow])}` },

  { id: 'snack', time: '16:30', days: P.WEEKDAYS,
    text: () => '🍌 Pre-gym snack: something light like a banana with yogurt or a protein bar. Finish your water bottle before you clock out.' },

  // ----- Evening -----
  { id: 'off-work', time: '17:00', days: P.EVERY_DAY,
    text: () => '🏁 5:00 PM. Shift done. Do not go home and sit down — go straight to the gym.' },

  { id: 'gym', time: '17:30', days: P.EVERY_DAY,
    text: (ctx) => `🏋️ 5:30 PM. Gym time.\n\n${workoutText(ctx.dow)}\n\nRest 45-60 sec between sets. Keep the pace up. Refill your water bottle.` },

  { id: 'dinner', time: '19:15', days: P.EVERY_DAY,
    text: (ctx) => '🍽️ 7:15 PM. Dinner — from your prep, not a shortcut. Protein first.' +
      (ctx.dow === 3 ? ' Leg day, so add a little more carbs.' : '') },

  { id: 'side-weekday', time: '19:40', days: P.WEEKDAYS,
    text: (ctx) => {
      if (ctx.date < P.SIDE_START) return null;
      if (ctx.sideWeek === 1) return `🚗 <b>Side income, week one</b>\n${esc(P.SIDE_WEEK_ONE[ctx.dow])}`;
      return `🚗 <b>Post and close, 20 min</b>\nPost today's video on each platform, reply to comments, then 15 min of research on a timer. Save ideas with /idea, then close the app.`;
    } },

  { id: 'trading', time: '20:00', days: P.EVERY_DAY,
    text: (ctx) => {
      const w = ctx.tradingWeek;
      if (!w || !P.WEEKDAYS.includes(ctx.dow)) return `📈 8:00 PM. Trading review.\n${RULES}`;
      return `📈 <b>8:00 PM. Trading block, 60 min</b>\n${tradingLine(ctx)}\n\n` +
        `First 15 min: journal every trade from today, grade each A to D on process, write one thing to repeat and one to fix, and check this morning's probability answer.\n\n` +
        `Then: ${esc(w.study)}\n\nNo scrolling during this block.\n\n${RULES}`;
    } },

  { id: 'reading', time: '21:00', days: P.EVERY_DAY,
    text: (ctx) => {
      const w = ctx.tradingWeek;
      return w && P.WEEKDAYS.includes(ctx.dow) ? `📖 9:00 PM. Reading, 30 min.\n${esc(w.reading)}` : '📖 9:00 PM. Reading time.';
    } },

  { id: 'daily-checklist', time: '21:30', days: P.EVERY_DAY,
    text: (ctx) => checklistText(D.dailyChecklist, `✅ <b>Day ${ctx.dayNumber} Checklist:</b>`) },

  { id: 'checkin', time: '21:35', days: P.EVERY_DAY, action: 'checkin' },

  { id: 'reflection', time: '21:45', days: P.EVERY_DAY,
    text: (ctx) => `🧠 Reflection:\n${esc(D.reflectionPrompts[ctx.dow])}` },

  { id: 'week-close', time: '21:50', days: [0],
    text: (ctx) => `🏁 Week's done. Challenge was: ${esc(challengeFor(ctx.date).title)}\n\nDid you hold it? Be honest with yourself.\n\nWhat worked this week?\nWhat cost you?\nWhat changes Monday?` },

  { id: 'sleep', time: '22:15', days: P.EVERY_DAY,
    text: () => '🌙 10:15 PM. Phone down, on the charger outside the bedroom, lights out. Tomorrow depends on tonight.' },

  // ----- Weekends: trading and side income -----
  { id: 'side-saturday', time: '09:00', days: [6],
    text: (ctx) => {
      if (ctx.date < P.SIDE_START) return null;
      if (ctx.sideWeek === 1) return `🚗 <b>Side income, week one</b>\n${esc(P.SIDE_WEEK_ONE[6])}\n\n${savedIdeas(ctx)}`;
      return `🚗 <b>Batch day, 4 hours</b>\nScript, voice and edit next week's 7 faceless videos and 3 product demos. Rewrite every hook in your own words and watch each video once before you queue it.\n\n${savedIdeas(ctx)}`;
    } },

  { id: 'trading-saturday', time: '14:00', days: [6],
    text: (ctx) => {
      const w = ctx.tradingWeek;
      if (!w) return null;
      return `📈 <b>Saturday trading project, 2 to 3 hours</b>\n${tradingLine(ctx)}\n\n${esc(w.saturday)}`;
    } },

  { id: 'side-sunday', time: '10:00', days: [0],
    text: (ctx) => {
      if (ctx.date < P.SIDE_START) return null;
      if (ctx.sideWeek === 1) return `🚗 <b>Side income, week one</b>\n${esc(P.SIDE_WEEK_ONE[0])}`;
      return `🚗 <b>Sunday numbers, 1 hour</b>\nPost today's video, then check:\n` +
        `• Average watch time and % who stay past 3 seconds, per video\n` +
        `• Followers gained per platform\n` +
        `• Clicks to the store or affiliate links, and orders\n` +
        `• Money spent on tools and samples against money made\n\n` +
        `Pick next week's hooks and products. If a format gets under 500 views across 10 posts, change the hook or topic, not the niche.\n\n📱 Also look at your Screen Time weekly report.`;
    } },

  { id: 'trading-review', time: '18:00', days: [0],
    text: (ctx) => {
      const w = ctx.tradingWeek;
      if (!w) return null;
      const done = ctx.store.data.checkpoints && ctx.store.data.checkpoints[w.n];
      const monthly = addDays(ctx.date, 7).slice(5, 7) !== ctx.date.slice(5, 7);
      return `📊 <b>Weekly trading review, 60 to 90 min</b>\n${tradingLine(ctx)}\n\n` +
        `1. Fill in this week's numbers: trades, win rate, average win and loss in R, expectancy, largest losing day, share graded A, rule breaks (15 min)\n` +
        `2. Sort trades by setup and time of day (15 min)\n` +
        `3. Replay your 2 best and 2 worst trades bar by bar (20 min)\n` +
        `4. Checkpoint: ${esc(w.checkpoint)} ${done ? '✅ already marked done' : 'Send /checkpoint when it\'s done.'} (5 min)\n` +
        `5. Next week: one process goal, one study goal, and your size. Size only goes up after a week of zero rule breaks (10 min)` +
        (monthly ? `\n\n🗓️ Last Sunday of the month: add 30 minutes to compare this month with last, and decide which setup to keep and which to drop. Rule breaks or negative expectancy means next month is back in sim.` : '');
    } },
];

module.exports = { JOBS, workoutText, checklistText, challengeFor, RULES, randomFrom };
