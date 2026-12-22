# 10k Bot

Telegram accountability bot. It keeps every original 10k message (wake-up, quote, breakfast, Monday checklist and weekly challenge, verse, midday and afternoon pushes, gym with today's exercises, dinner, trading rules, reading, daily checklist, reflection, Sunday close-out, sleep) and adds the three plans from December 2026: the 12-week trading study plan, the side income plan and the screen time and food reset, plus a nightly check-in that saves your answers.

No npm packages needed anymore; Node 18 or newer.

## Schedule (New York time)

| Time | Days | Message | New? |
|---|---|---|---|
| 6:20 AM | Daily | Wake up and day count, apps closed for the first hour | added line |
| 6:25 AM | Daily | Quote | |
| 6:30 AM | Daily | Breakfast, with protein | added line |
| 6:32 AM | Mon to Fri | 10-min trading drill: mental math, overnight read, probability problem | new |
| 6:35 AM | Mon | Monday checklist, now with 5 lunches and pre-gym snacks | added items |
| 6:38 AM | Mon | Weekly challenge | |
| 6:40 AM | Daily | Out the door | |
| 9:00 AM | Sat | Side income batch day, with the ideas you saved | new |
| 10:00 AM | Sun | Side income numbers and Screen Time report | new |
| 10 AM / 12:15 PM | Dec 12 to 18 only | Reset week one steps | new |
| 12:00 PM | Daily | Bible verse | |
| 12:30 PM | Daily | Midday challenge | |
| 1:00 PM | Wed | Midweek challenge check | |
| 1:45 PM | Daily from Dec 15 | Caffeine cutoff at 2 | new |
| 2:00 PM | Sat | Trading project of the week | new |
| 3:00 PM | Daily | Afternoon push | |
| 4:30 PM | Mon to Fri | Pre-gym snack and water | new |
| 5:00 PM | Daily | Shift done | |
| 5:30 PM | Daily | Gym with today's exercises | |
| 6:00 PM | Sun | Weekly trading review and checkpoint (monthly review on the last Sunday) | new |
| 7:15 PM | Daily | Dinner (extra carbs on leg day) | added line |
| 7:40 PM | Mon to Fri | Side income: week one task, then "post and close" | new |
| 8:00 PM | Daily | Trading: weekdays get the journal and this week's study block, plus your prop rules | expanded |
| 9:00 PM | Daily | Reading; weekdays name this week's book | moved from 8:45 |
| 9:30 PM | Daily | Daily checklist | |
| 9:35 PM | Daily | Check-in: 6 yes or no buttons, score, warning after 3 no's in a row | new |
| 9:45 PM | Daily | Reflection | |
| 9:50 PM | Sun | Week close-out | |
| 10:15 PM | Daily | Sleep, phone on the charger outside the bedroom | added line |

Trading week 1 starts Monday, Dec 14, 2026 and week 12 ends Sunday, Mar 7, 2027. Side income week one is Dec 14 to 20.

## Commands

```
today - Everything on today's schedule
week - This week's trading focus, book and checkpoint
checkin - Start tonight's check-in now
stats - Last 7 days of check-ins and math scores
math - Log your mental math score, like /math 42
checkpoint - Mark this week's trading checkpoint done
idea - Save a video idea
ideas - List saved ideas
pause - Stop reminders
resume - Turn reminders back on
export - Send yourself a backup of your data
workout - Today's gym plan
checklist - Daily checklist
challenge - This week's challenge
reflect - Tonight's reflection prompt
rules - Trading account rules
quote - Motivational quote
verse - Bible verse
goal - Day count and target
day - Day number
```

To get the command menu in Telegram, send `/setcommands` to BotFather, pick your bot, and paste the block above.

## Deploy on Render

Render settings stay the same as before, except the build no longer installs anything.

1. Put the new code on GitHub: in the `10k` repo, make a branch called `old-bot` from `main` as a backup, then on `main` use Add file, Upload files with `index.js`, `jobs.js`, `plan.js`, `util.js`, `store.js`, `data.js`, `package.json`, `.gitignore` and `README.md`, letting them replace the old ones. Commit.
2. In Render, open the worker, then Settings. Build Command: `npm install` (it installs nothing now, which is fine). Start Command: `node index.js`.
3. Environment stays the same: `BOT_TOKEN`, `CHAT_ID`, and optional `TIMEZONE` and `START_DATE`.
4. Deploy. You should get "10k bot is running with your new plans". Send `/today` to see the day.

### Keeping your check-in history

The bot saves check-ins, math scores, checkpoints and ideas in `data.json`. Render wipes a worker's files on every deploy, so that history resets unless you attach a disk:

- Render worker, Disks, Add Disk, mount path `/var/data` (a paid add-on; Render shows the price)
- Environment: `DATA_DIR=/var/data`

Without a disk, send `/export` before each deploy to keep a copy.

## If a Render deploy fails

Render runs this service as a Web Service, and a Web Service deploy fails when nothing answers on its port (the log says "No open ports detected"). The bot now answers on `$PORT` with a one-line "10k bot ok" page, so it passes that check. It also still works as a Background Worker, which has no port.

If the service shows as suspended in the Render dashboard, open it and press Resume Service before you deploy.

## Change things

- Times, days and wording: `jobs.js`
- Plan content (12 weeks, check-in questions, side income week one, start dates): `plan.js`
- Original content (quotes, verses, workouts, checklists, challenges): `data.js`
- Preview any day without Telegram: `node index.js --preview 2026-12-21`

If the Render logs say another copy of the bot is running, something else is polling with the same token. Stop it.
