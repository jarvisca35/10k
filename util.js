// Small helpers: HTML escaping and New York date math (no libraries).
const TZ = process.env.TIMEZONE || 'America/New_York';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Current date/time parts in New York.
function nyNow(d = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
  }).formatToParts(d);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  const dows = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, dow: dows[p.weekday] };
}

// Calendar math on YYYY-MM-DD strings (done in UTC so DST never shifts a day).
function toUTC(date) { const [y, m, d] = date.split('-').map(Number); return Date.UTC(y, m - 1, d); }
function addDays(date, n) { return new Date(toUTC(date) + n * 86400000).toISOString().slice(0, 10); }
function daysBetween(a, b) { return Math.round((toUTC(b) - toUTC(a)) / 86400000); }
function dowOf(date) { return new Date(toUTC(date)).getUTCDay(); }

module.exports = { TZ, esc, nyNow, addDays, daysBetween, dowOf };
