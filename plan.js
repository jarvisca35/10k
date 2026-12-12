// Content from the three plans (trading study, side income, reset).
// Your original 10k content (quotes, verses, workouts, challenges) stays in data.js.
// Times live in jobs.js. Days: 0 = Sunday ... 6 = Saturday.

const TRADING_START = '2026-12-14'; // Monday of trading week 1 (12 weeks)
const SIDE_START = '2026-12-14';    // Monday of side income week one

const WEEKDAYS = [1, 2, 3, 4, 5];
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

// ---------- Trading: the 12 weeks ----------
const TRADING_WEEKS = [
  { focus: 'Futures mechanics',
    study: 'CME Introduction to Futures, modules 1 to 9. Write down the specs of every contract you trade.',
    reading: 'Harris, Trading and Exchanges: orders and order types',
    saturday: 'Fill in the rule-math table for your evaluation accounts from your firm\'s own site, and convert each limit to ticks.',
    checkpoint: 'You can state tick size, tick value and session hours for each contract, and your daily loss limit in ticks.' },
  { focus: 'Market microstructure',
    study: 'CME modules 10 to 18. Replay one full session and note where volume and spreads change.',
    reading: 'Harris: liquidity, dealers and market makers',
    saturday: 'Replay a full session bar by bar: the open, the midday slowdown, the close.',
    checkpoint: 'One-page note on when your market is most and least liquid.' },
  { focus: 'Probability and expected value',
    study: 'Khan Academy probability units, 2 Mosteller problems, and get Python set up with pandas.',
    reading: 'Douglas, Trading in the Zone',
    saturday: 'Install Python with Jupyter and pandas, load a CSV of daily prices and plot it.',
    checkpoint: 'Your own win rate, average win and average loss computed from past trades.' },
  { focus: 'Statistics for traders',
    study: 'MIT 18.S096 lectures on financial terms, regression and value at risk. Python returns histogram and rolling volatility.',
    reading: 'Douglas, finish the book',
    saturday: 'Compute daily returns, mean, standard deviation and a histogram, then load your journal and compute expectancy.',
    checkpoint: 'Trading plan v1: one setup, with written entry, stop and exit rules.' },
  { focus: 'Define one setup',
    study: 'Sim trade only. Screenshot every entry and exit.',
    reading: 'Bellafiore, The Playbook',
    saturday: 'Review every sim screenshot from the week against your written rules.',
    checkpoint: '20 sim trades logged in the journal.' },
  { focus: 'Honest backtesting',
    study: 'Code the setup\'s rules in Python on historical data, with commissions and slippage. Hold back the last 30% as an untouched test set.',
    reading: 'Chan, Quantitative Trading: backtesting chapters',
    saturday: 'Run the backtest with costs, in-sample and out-of-sample side by side.',
    checkpoint: 'Backtest result with costs, in-sample and out-of-sample side by side.' },
  { focus: 'Risk and sizing',
    study: 'R-multiples, risk of ruin, fractional Kelly. Monte Carlo of your trade results in Python.',
    reading: 'Chan: money management chapter',
    saturday: 'Shuffle your trade results 10,000 times to see how often a losing streak breaks your drawdown limit.',
    checkpoint: 'Your risk rules filled in with your own numbers.' },
  { focus: 'Execution review',
    study: 'Replay every sim trade and grade it A to D.',
    reading: 'Bellafiore, One Good Trade',
    saturday: 'Finish grading all sim trades and compute expectancy after costs.',
    checkpoint: '40+ sim trades, and expectancy after costs is positive, or the setup is revised.' },
  { focus: 'Options theory',
    study: 'Greeks: delta, gamma, theta, vega. Code a Black-Scholes price and delta in Python.',
    reading: 'Hull, Options, Futures, and Other Derivatives: options chapters',
    saturday: 'Price an option with Black-Scholes and compute its delta in Python.',
    checkpoint: 'You can explain each Greek with a QQQ example.' },
  { focus: 'Volatility and spreads',
    study: 'Implied vs realized volatility. Build verticals in thinkorswim paperMoney and log the Greeks at entry.',
    reading: 'Natenberg, Option Volatility and Pricing: first part',
    saturday: 'Log paper spreads and write what moved the price on each.',
    checkpoint: '10 paper spreads logged, with what moved the price on each.' },
  { focus: 'Small live size',
    study: 'Trade only the setup you tested, at the smallest size your account allows, with the risk rules applied as written.',
    reading: 'Re-read your own journal notes',
    saturday: 'Review every live trade from the week against your risk rules.',
    checkpoint: 'Zero rule breaks for the week.' },
  { focus: 'Review and reset',
    study: 'Full stats for weeks 5 to 11 by setup and time of day.',
    reading: 'No book this week. Write instead.',
    saturday: 'Pull the full stats for weeks 5 to 11 by setup and time of day.',
    checkpoint: 'Plan v2: what to keep, what to drop, and what to study in the next 12 weeks.' },
];

// ---------- Side income: week one (Dec 14 to Dec 20), by weekday ----------
const SIDE_WEEK_ONE = {
  1: 'Make one TikTok, one YouTube and one Instagram account under the same car-themed name. Save 20 car videos that went viral and note their first line. (1.5 h)',
  2: 'Write 10 hooks and 3 scripts of 30 to 45 seconds. Set up ElevenLabs and pick one voice to keep. (1.5 h)',
  3: 'Edit and post faceless video 1. Pick 5 car accessories with high sales in TikTok Shop and choose the 2 best to order as samples. (1.5 h)',
  4: 'Post video 2. Reply to every comment. (1 h)',
  5: 'Post video 3. Check which hook held viewers longest. (1 h)',
  6: 'Batch day: script, voice and edit 7 videos for next week. (4 h)',
  0: 'Post video 4. Plan next week\'s hooks from what worked. (1 h)',
};

// ---------- Reset: nightly check-in ----------
const CHECKIN_QUESTIONS = [
  'Did I stay under 30 minutes of TikTok and Instagram scrolling today?',
  'Did I keep the apps closed in bed and for the first hour after waking?',
  'When I opened the apps, was it to post, reply or do timed research?',
  'Did I eat my prepped breakfast and pack lunch?',
  'Did I get protein at every meal and skip sugary drinks?',
  'Did I finish my water bottle and stop caffeine by 2 PM?',
];
const CHECKIN_SHORT = ['Under 30 min', 'Apps closed in bed/morning', 'Creator mode only', 'Breakfast + lunch', 'Protein, no sugary drinks', 'Water + caffeine cutoff'];

module.exports = {
  TRADING_START, SIDE_START, WEEKDAYS, EVERY_DAY, TRADING_WEEKS, SIDE_WEEK_ONE,
  CHECKIN_QUESTIONS, CHECKIN_SHORT,
};
