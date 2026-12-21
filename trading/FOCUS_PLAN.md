# Focus plan, the coming days (from 2026-12-22)

Based on the owner's own data (`data/track_record.csv`, 93 trades) and protocol (`KNOWLEDGE.md`).
Nothing here is a new trading rule: it is a test of the owner's own rules and data. The owner decides what becomes a rule.

## The two numbers behind this plan
1. **Filter test on your own past trades:** remove trades that were (a) entered in the manipulation phase,
   (b) on a Monday, or (c) with a neutral HTF IOF. What is left: **36 trades, 63% win rate, +$11,694**,
   against all 93 trades: 38%, +$2,709. Same trader, same setups, fewer trades.
2. **Account survival (simulation, simplified):** with your real win rate (38%) and win/loss size (2.0x),
   chance of losing a EUR 2,000 drawdown within 40 trades:
   **EUR 150 risk: ~4%, EUR 250: ~19%, EUR 500: ~48%.**
   (Assumes a static drawdown and your historical stats. Real trailing drawdowns are stricter.)

## Day 1: Decide and write down (no trading needed)
- [ ] Read the two numbers above. Decide your risk per trade for the coming weeks, and write it in KNOWLEDGE.md.
- [ ] Decide whether to test the 3 filters (no manipulation entries, no Monday, no neutral HTF) as rules for the next 20 trades.
- [ ] Fix the Notion data errors (2026-04-22, 2026-03-04, 2026-02-23, the empty row on 2026-07-06).
- [ ] Add a column "Protocol followed? Y/N" to the Notion Track record.

## Day 2-3: Backtest, round 1 (chart replay, NQ, AM macros)
- [ ] Read backtest/BACKTEST_PLAN.md once.
- [ ] Goal: 15-20 rows per day, including NO TRADE rows. Blue columns before the outcome, always.
- [ ] Pay extra attention to the AMD column: how do you know, *at the moment of entry*, that you are in distribution and not in manipulation? Write what you see in Note. This is the skill your data says is worth the most.

## Day 4: First check-in with Claude
- [ ] Send backtest.xlsx (even with 30-40 rows). We look at the Summary tab together: is the protocol holding, and where does it fail?
- [ ] Write the AMD notes from day 2-3 into one short "how I recognise distribution" description (your words).

## Day 5 onward: Live / funded, smaller and stricter
- [ ] Only trade when PROTOCOL = TRADE would say yes. Pre-market: run the Protocol tab checklist.
- [ ] Before every session, emotions check from your own log: headache, "want to make it back", FOMO = no trade that day.
  (Every "Bad" session in your log had greed, FOMO, revenge or overtrading.)
- [ ] Max 1 trade per AM session until the backtest is done. (Your notes: "overtraded", "rushed and re-entered".)
- [ ] Keep logging both Notion logs after every session, including LR/HR in the recap.

## Keep doing in parallel
- Backtest until 50+ TRADE rows. Then we decide the SL-to-BE rule with data and freeze Step 3.
- New lessons from videos and the book go into the Growth log of KNOWLEDGE.md, with the date and the source.
