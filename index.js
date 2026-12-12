// 10k bot: your original accountability messages plus the trading study, side income
// and reset plans, and a nightly check-in. No libraries needed. Node 18 or newer.
//   BOT_TOKEN  your bot token from BotFather (required)
//   CHAT_ID    your Telegram chat ID; the bot only talks to this chat (send /chatid to get it)
//   DATA_DIR   folder for data.json (default ./data); point it at a Render disk to keep history
//   START_DATE day 1 of the run for the day counter (default 2026-08-01)
//   TIMEZONE   default America/New_York
// Preview a day without Telegram:  node index.js --preview 2026-12-14
const os = require('os');
const path = require('path');
const P = require('./plan');
const { JOBS, workoutText, checklistText, challengeFor, RULES, randomFrom } = require('./jobs');
const D = require('./data');
const { esc, nyNow, addDays, daysBetween, dowOf } = require('./util');
const { Store } = require('./store');

const TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID ? String(process.env.CHAT_ID).trim() : '';
const START_DATE = process.env.START_DATE || '2026-08-01';
const PREVIEW = process.argv.indexOf('--preview');
const store = new Store(PREVIEW > -1 ? path.join(os.tmpdir(), 'tenk-preview') : (process.env.DATA_DIR || path.join(__dirname, 'data')));

// ---------- Telegram ----------
async function tg(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body || {}),
    signal: AbortSignal.timeout(70000),
  });
  const json = await res.json();
  if (!json.ok) { const e = new Error(`${method}: ${json.description}`); e.code = json.error_code; throw e; }
  return json.result;
}
const send = (text, extra = {}) => tg('sendMessage', { chat_id: CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });

// ---------- Day context ----------
function context(date) {
  const d = daysBetween(P.TRADING_START, date);
  const n = Math.floor(d / 7) + 1;
  const tradingWeek = d >= 0 && n <= P.TRADING_WEEKS.length ? { ...P.TRADING_WEEKS[n - 1], n } : null;
  const s = daysBetween(P.SIDE_START, date);
  return { date, dow: dowOf(date), dayNumber: Math.max(daysBetween(START_DATE, date) + 1, 1), tradingWeek, sideWeek: s >= 0 ? Math.floor(s / 7) + 1 : 0, store };
}

function runsOn(job, date) {
  if (job.date) return job.date === date;
  if (!job.days.includes(dowOf(date))) return false;
  if (job.from && date < job.from) return false;
  if (job.until && date > job.until) return false;
  return true;
}

function render(job, ctx) {
  if (job.action === 'checkin') return `✅ <b>Nightly check-in</b>, ${P.CHECKIN_QUESTIONS.length} yes or no questions`;
  return job.text(ctx);
}

function jobsFor(date) {
  const ctx = context(date);
  return JOBS.filter((j) => runsOn(j, date))
    .map((j) => ({ job: j, text: render(j, ctx) }))
    .filter((x) => x.text)
    .sort((a, b) => a.job.time.localeCompare(b.job.time));
}

// ---------- Check-in ----------
function checkinKeyboard(date, idx) {
  return { inline_keyboard: [[
    { text: 'Yes', callback_data: `ci:${date}:${idx}:y` },
    { text: 'No', callback_data: `ci:${date}:${idx}:n` },
  ]] };
}
function questionText(idx) {
  return `✅ <b>Nightly check-in</b> (${idx + 1}/${P.CHECKIN_QUESTIONS.length})\n\n${esc(P.CHECKIN_QUESTIONS[idx])}`;
}

async function startCheckin(date) {
  // Answers live in "pending" until the last question, so a half-done redo never wipes a finished day.
  const msg = await send(questionText(0), { reply_markup: checkinKeyboard(date, 0) });
  store.data.pending = { date, idx: 0, msgId: msg.message_id, answers: P.CHECKIN_QUESTIONS.map(() => null) };
  store.save();
}

function scoreOf(c) { return c.answers.filter((a) => a === true).length; }

function repeatedNos(date) {
  const out = [];
  P.CHECKIN_QUESTIONS.forEach((q, i) => {
    const three = [0, 1, 2].every((k) => {
      const c = store.data.checkins[addDays(date, -k)];
      return c && c.done && c.answers[i] === false;
    });
    if (three) out.push(P.CHECKIN_SHORT[i]);
  });
  return out;
}

function summary(date) {
  const c = store.data.checkins[date];
  const score = scoreOf(c);
  let t = `✅ <b>Check-in done: ${score}/${P.CHECKIN_QUESTIONS.length}</b> ${score >= 5 ? '🔥' : ''}\n\n`;
  t += P.CHECKIN_SHORT.map((s, i) => `${c.answers[i] ? '✅' : '❌'} ${esc(s)}`).join('\n');
  t += score >= 5 ? '\n\nThat hits the aim of 5.' : '\n\nThe aim is 5. A missed day is data, not a failure.';
  const rep = repeatedNos(date);
  if (rep.length) t += `\n\n⚠️ Three no's in a row on: ${rep.map(esc).join(', ')}. Change the setting or habit behind it rather than trying harder.`;
  return t;
}

async function onCallback(cq) {
  const [kind, date, idxStr, ans] = String(cq.data || '').split(':');
  await tg('answerCallbackQuery', { callback_query_id: cq.id }).catch(() => {});
  if (kind !== 'ci') return;
  const pend = store.data.pending;
  const idx = Number(idxStr);
  if (!pend || pend.date !== date || pend.idx !== idx) return;
  pend.answers[idx] = ans === 'y';
  pend.idx += 1;
  const msg = { chat_id: CHAT_ID, message_id: cq.message.message_id, parse_mode: 'HTML' };
  if (pend.idx < P.CHECKIN_QUESTIONS.length) {
    store.save();
    await tg('editMessageText', { ...msg, text: questionText(pend.idx), reply_markup: checkinKeyboard(date, pend.idx) });
  } else {
    store.data.checkins[date] = { answers: pend.answers, done: true };
    store.data.pending = null;
    store.save();
    await tg('editMessageText', { ...msg, text: summary(date) });
  }
}

// ---------- Commands ----------
const HELP = `<b>Commands</b>
/today  everything on today's schedule
/workout  today's gym plan
/checklist  daily checklist
/challenge  this week's challenge
/reflect  tonight's reflection prompt
/rules  trading account rules
/quote  /verse  /goal  /day
/week  this week's trading focus, book and checkpoint
/checkin  start tonight's check-in now
/stats  last 7 days: check-in scores, math scores, checkpoints
/math 42  log your mental math score
/checkpoint  mark this week's trading checkpoint done
/idea text  save a video idea (/ideas lists them)
/pause and /resume  stop or restart reminders
/export  send yourself a backup of your data`;

async function onMessage(m) {
  const text = (m.text || '').trim();
  const [cmdRaw, ...rest] = text.split(/\s+/);
  const cmd = cmdRaw.toLowerCase().replace(/@.*$/, '');
  const arg = rest.join(' ').trim();
  const today = nyNow().date;

  switch (cmd) {
    case '/start': case '/help':
      return send(`Hi Jarvis. I send your daily 10k messages plus your trading, side income and reset reminders on New York time, and a check-in at 9:35 PM.\n\n${HELP}`);
    case '/quote': return send(`💬 ${esc(randomFrom(D.quotes))}`);
    case '/verse': return send(`🙏 ${esc(randomFrom(D.bibleVerses))}`);
    case '/workout': return send(workoutText(dowOf(today)));
    case '/checklist': return send(checklistText(D.dailyChecklist, `✅ <b>Day ${context(today).dayNumber} Checklist:</b>`));
    case '/rules': return send(RULES);
    case '/goal': return send(`🎯 Day ${context(today).dayNumber} of the run. Target: $10k a month.`);
    case '/day': return send(`📅 Day ${context(today).dayNumber}.`);
    case '/challenge': { const c = challengeFor(today); return send(`🔥 <b>THIS WEEK'S CHALLENGE</b>\n\n${esc(c.title)}\n${esc(c.detail)}`); }
    case '/reflect': return send(`🧠 Reflection:\n${esc(D.reflectionPrompts[dowOf(today)])}`);
    case '/chatid':
      return send(`Your chat ID is <code>${m.chat.id}</code>`);
    case '/today': {
      const list = jobsFor(today);
      return send(`<b>Today, ${today}</b>${store.data.paused ? ' (paused)' : ''}\n\n` +
        list.map((x) => `<b>${to12(x.job.time)}</b>  ${firstLine(x.text)}`).join('\n'));
    }
    case '/week': {
      const ctx = context(today);
      const w = ctx.tradingWeek;
      let t = w
        ? `📈 <b>Trading week ${w.n} of 12: ${esc(w.focus)}</b>\n\nEvenings: ${esc(w.study)}\nReading: ${esc(w.reading)}\nSaturday: ${esc(w.saturday)}\nSunday checkpoint: ${esc(w.checkpoint)} ${store.data.checkpoints[w.n] ? '✅' : ''}`
        : (today < P.TRADING_START ? `📈 Trading week 1 starts Monday, ${P.TRADING_START}.` : '📈 The 12 weeks are finished. Time for plan v2.');
      t += ctx.sideWeek === 1 ? '\n\n🚗 Side income: week one, a different task each day at 8 PM.'
        : ctx.sideWeek > 1 ? '\n\n🚗 Side income: post daily at 8 PM, batch Saturday, numbers Sunday.' : '';
      return send(t);
    }
    case '/checkin':
      return startCheckin(today);
    case '/math': {
      const n = Number(arg);
      if (!arg || Number.isNaN(n)) return send('Send it like this: /math 42');
      store.data.math.push({ date: today, score: n });
      store.save();
      const last = store.data.math.slice(-5).map((x) => x.score);
      return send(`🧠 Logged ${n}. Last ${last.length}: ${last.join(', ')}`);
    }
    case '/checkpoint': {
      const w = context(today).tradingWeek;
      if (!w) return send('No trading week is running right now.');
      store.data.checkpoints[w.n] = true;
      store.save();
      return send(`✅ Week ${w.n} checkpoint marked done: ${esc(w.checkpoint)}`);
    }
    case '/idea':
      if (!arg) return send('Send it like this: /idea Why the M4 has a fake engine sound');
      store.data.ideas.push({ date: today, text: arg.slice(0, 300) });
      store.save();
      return send(`💡 Saved. ${store.data.ideas.filter((i) => i.date === today).length} today.`);
    case '/ideas': {
      const ideas = store.data.ideas.slice(-20);
      return send(ideas.length ? '💡 <b>Saved ideas</b>\n' + ideas.map((i) => `• ${esc(i.text)}`).join('\n') : 'No ideas saved yet.');
    }
    case '/stats':
      return send(stats(today));
    case '/pause':
      store.data.paused = true; store.save();
      return send('⏸️ Reminders paused. /resume to turn them back on.');
    case '/resume':
      store.data.paused = false; store.save();
      return send('▶️ Reminders back on.');
    case '/export': {
      const form = new FormData();
      form.append('chat_id', CHAT_ID);
      form.append('document', new Blob([JSON.stringify(store.data, null, 2)], { type: 'application/json' }), `planbot-${today}.json`);
      const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: form });
      const j = await res.json();
      if (!j.ok) throw new Error(`sendDocument: ${j.description}`);
      return;
    }
    default:
      return send(`I didn't catch that.\n\n${HELP}`);
  }
}

function stats(today) {
  const days = [...Array(7)].map((_, k) => addDays(today, -k));
  const done = days.map((d) => [d, store.data.checkins[d]]).filter(([, c]) => c && c.done);
  let t = '📊 <b>Last 7 days</b>\n\n';
  if (done.length) {
    const scores = done.map(([d, c]) => `${d.slice(5)}: ${scoreOf(c)}/6`);
    const avg = (done.reduce((s, [, c]) => s + scoreOf(c), 0) / done.length).toFixed(1);
    t += `Check-ins: ${done.length} of 7, average ${avg}/6\n${scores.join('\n')}\n`;
    const misses = P.CHECKIN_SHORT.map((s, i) => [s, done.filter(([, c]) => c.answers[i] === false).length]).filter(([, n]) => n > 0);
    if (misses.length) t += `\nMost missed: ${misses.sort((a, b) => b[1] - a[1]).map(([s, n]) => `${esc(s)} (${n})`).join(', ')}\n`;
  } else t += 'No check-ins yet this week.\n';
  const math = store.data.math.filter((x) => x.date >= days[6]);
  if (math.length) t += `\nMental math: ${math.map((x) => x.score).join(', ')}\n`;
  const w = context(today).tradingWeek;
  if (w) t += `\nTrading week ${w.n} of 12. Checkpoints done: ${Object.keys(store.data.checkpoints).length}`;
  return t;
}

function firstLine(html) { return html.split('\n')[0]; }
function to12(hhmm) {
  let [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}

// ---------- Scheduler ----------
async function tick() {
  const now = nyNow();
  for (const job of JOBS) {
    if (job.time !== now.time || !runsOn(job, now.date)) continue;
    if (store.data.fired[job.id] === now.date) continue;
    store.data.fired[job.id] = now.date;
    store.save();
    if (store.data.paused) continue;
    try {
      if (job.action === 'checkin') {
        const c = store.data.checkins[now.date];
        if (!(c && c.done)) await startCheckin(now.date);
      } else {
        const text = job.text(context(now.date));
        if (text) await send(text);
      }
    } catch (e) { console.error(`job ${job.id} failed:`, e.message); }
  }
}

// ---------- Polling ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function poll() {
  for (;;) {
    try {
      const updates = await tg('getUpdates', { offset: store.data.lastUpdateId + 1, timeout: 50, allowed_updates: ['message', 'callback_query'] });
      for (const u of updates) {
        store.data.lastUpdateId = u.update_id;
        store.save();
        const chat = u.message ? u.message.chat : u.callback_query && u.callback_query.message && u.callback_query.message.chat;
        if (!chat) continue;
        const mine = CHAT_ID && String(chat.id) === CHAT_ID;
        try {
          if (!mine) {
            // Before CHAT_ID is set, tell whoever writes their chat ID so you can set it. After that, ignore strangers.
            if (!CHAT_ID && u.message) await tg('sendMessage', { chat_id: chat.id, text: `Your chat ID is ${chat.id}. Put it in CHAT_ID on Render, then redeploy.` });
            continue;
          }
          if (u.callback_query) await onCallback(u.callback_query);
          else if (u.message && u.message.text) await onMessage(u.message);
        } catch (e) { console.error('update failed:', e.message); }
      }
    } catch (e) {
      if (e.code === 409) console.error('Telegram says another copy of this bot is running with the same token. Stop the old worker.');
      else console.error('poll error:', e.message);
      await sleep(5000);
    }
  }
}

// ---------- Start ----------
function preview(date) {
  const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  console.log(`=== ${date} (${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dowOf(date)]}) ===\n`);
  for (const x of jobsFor(date)) console.log(`[${to12(x.job.time)}] ${plain(x.text)}\n`);
}

async function main() {
  if (PREVIEW > -1) return preview(process.argv[PREVIEW + 1] || nyNow().date);
  if (!TOKEN) { console.error('Set BOT_TOKEN.'); process.exit(1); }
  if (!CHAT_ID) console.log('CHAT_ID is not set. Message the bot and it will reply with your chat ID.');
  // Render "Web Service" deploys fail unless something listens on $PORT. A background
  // worker has no PORT, so this only runs where it's needed.
  if (process.env.PORT) {
    require('http').createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/plain' }); res.end('10k bot ok'); })
      .listen(Number(process.env.PORT), '0.0.0.0', () => console.log(`Health check listening on port ${process.env.PORT}`));
  }
  await tg('deleteWebhook', {}).catch(() => {});
  if (CHAT_ID) await send(`✅ 10k bot is running with your new plans. Send /today to see today's schedule.`).catch((e) => console.error(e.message));
  setInterval(() => tick().catch((e) => console.error('tick:', e.message)), 20000);
  tick().catch(() => {});
  console.log(`10k bot running. Timezone: ${require('./util').TZ}. Day ${context(nyNow().date).dayNumber}.`);
  await poll();
}

if (require.main === module) main();
module.exports = { jobsFor, context, summary, repeatedNos, stats, store, runsOn, onMessage, onCallback, tick };
