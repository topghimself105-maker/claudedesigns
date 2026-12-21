# Trading knowledge base (owner's own)

Living document. Sources: the owner's Miro board (3 screenshots, 2026-12-21), the Notion page
"Trading notes", the Notion "Track record" (technical log) and "Emotions Log" databases.
Everything here is the owner's wording, sorted. Nothing is invented. Anything unclear is listed
under **Open questions**: ask the owner before building on it.

Data: `data/track_record.csv` (93 trades, 2025-11-03 to 2026-10-27), `data/emotions_log.csv` (22 sessions).
Overview spreadsheet: `trading_overview.xlsx` (rebuild with `python3 build_overview.py`).
Backtest: `backtest/backtest.xlsx` (plan in `backtest/BACKTEST_PLAN.md`).

---

## 1. The protocol, A to B (from the Miro board)

### Step 0: Day filter (AM session)
1. Is it the first week of the month?
   - **Yes:** is there NFP this week?
     - Yes: do not trade if there isn't any news, and don't trade prior to NFP.
     - No: **do not trade no-news Mondays, and every LR day.**
   - **No:** every day is valid, except no-news Monday.
2. Is there a high-impact news driver? (list: NFP, Unemployment Rate, Average Hourly Earnings,
   CPI core and headline, Core PCE, FOMC rate decision, FOMC statement and press conference,
   Powell speaks, GDP advance, ISM manufacturing PMI, ISM services PMI, Retail Sales core and headline)
   - **Yes, and is it prior to 9:30?**
     - Yes: the news will likely manipulate. If not, 9:30 will likely manipulate.
     - No: see if 9:30 manipulates. If it does, the news will likely distribute.
   - **No:** wait for 9:30, and see if there is clear one-sided order flow (OF) and manipulation.
3. **If 9:45 till 10:15 is choppy, leave for the rest of the AM session.**
4. Read the day as an AMD cycle (accumulation, manipulation, distribution).

### Step 1: Higher-timeframe bias
1. Look at the HTF OF, from the weekly chart down to the 1H. Look at PD arrays, and whether there
   is support or resistance at these key levels.
2. On the 1H chart, have the PWX and PDX on your chart. Align these with your HTF PD arrays.
3. Find your DOL, and see if there are any HTF SMTs. If there is an HTF SMT against your bias,
   it will likely be used to reprice against your bias before eventually expanding towards the DOL.
4. Is there an HTF SMT?
   - **Yes, against your bias:** wait for an HTF **displacement** (the Miro board says "despair"; the owner
     means displacement), or wait for a key level to be reached and leaving an HTF SMT.
     Only after the HTF displacement do we look at the lower timeframes. **Otherwise, DO NOT TRADE.**
   - **Yes, with your bias:** anticipate clear one-sided OF, using AMD cycles, also on the higher timeframes.
   - **No:** wait for a session SMT to appear; a 90M cycle would be nice.

### Step 2: Entry
1. Key POI is hit in the TOI, together with a PO3 range level: 243 or 81 on the intraday charts,
   729 or 2187 on the higher timeframes. (Goldbach levels such as 47/53 are no longer used.)
   TOI = the ICT macros, Eastern time (xx:42 to xx:15 windows, e.g. 8:42-9:15, 9:42-10:15, 10:42-11:15,
   12:45-13:15, 13:42-14:15, 14:45-15:15). London macros are not part of the owner's TOI.
   - Didn't give support or resistance, broke right through it: **still have patience, don't trade
     until more confirmation.**
   - Gave support or resistance: look for an RB or CSD on the 1m chart.
2. Is there a 1m MSS with a body close after the sweep? No: patience, no trade.
3. Did the MSS leave behind a clear 1m/15s Breaker Block? No: patience, no trade.
4. **Yes: EXECUTE TRADE.**
   - **Current rule (owner decision, 2026-12-22): risk EUR 150 per trade** on a EUR 2,000 max drawdown,
     for the coming weeks (simulated ruin chance ~4% vs ~48% at EUR 500).
   - Previous practice (owner, 2026-12-21), on a EUR 2,000 max drawdown:
     **evaluation account: EUR 400-500 per trade** (owner calls it "5% of 50k"; EUR 500 is 1% of 50k);
     **funded account: EUR 200-300 per trade**.
     Note: this differs from the Miro board ("max 5-10% of max drawdown" = EUR 100-200). The owner's
     current practice is recorded here; the Miro line is kept as the original rule. Owner to decide.
   - Hard stop-loss goes strictly behind the sweep high/low.

### Step 3: Trade management
- **TP1:** usually at 2R, at an equilibrium or an 81 fractal, combined with time cycles.
- **TP2:** usually at the range high or range low, together with a time cycle (buyside or sellside liquidity).
- **After TP1 is hit:** the owner moves the SL up. Whether this helps RR and win rate is **not known yet**:
  test it in the backtest (columns "Result if SL to BE at TP1" and "Result if held").

### Timeframe pairing (from the notes)
1m chart uses 15m PD arrays; 5m uses 1H; 15m uses 4H; 1H uses 4H; 4H uses weekly.

---

## 2. Concepts (from "Trading notes", condensed)

| Concept | Owner's definition |
|---|---|
| Buyside / sellside liquidity | Stops above old highs / below old lows. Under SSL smart money buys, above BSL smart money sells. |
| MMSM / MMBM | Market maker sell / buy model. Starts with an original consolidation; 1 to 3 retracements on the left side; "the left side of the curve determines how the right side will deliver". Completed when price trades beyond the original consolidation. |
| SIBI / BISI | Bearish / bullish 3-candle fair value gap. Not to be traded alone; use after confirmation such as an MSS. SL above the 1st candle high (SIBI) / below the 1st candle low (BISI). |
| ITL / ITH | Lows/highs that rebalance a fair value gap. Price breaking the ITL means bearish delivery. |
| Breaker, BPR-IOFED, order block, mitigation block | Entry types, bullish and bearish examples in Notion. |
| BPR | Balanced price range; institutional OF entry only works when there is a balanced price range. |
| SMT | When NQ makes a lower low and ES/YM a higher low (or the reverse). |
| Judas swing | Line at the lowest low and highest high before 9:30, line at 9:45 NY; price beyond them = Judas swing. |
| 90-min cycles | 07:00, 08:30, 10:00, 11:30 (lunch), 13:00, 14:30, 16:00. PCH/PCL = previous cycle high/low. A 90m cycle closing above the PCH will likely expand higher. |
| Kill zones | London open, London close, New York open, New York close. |
| Real IFVG (Frank livestream 11-1-26) | Forms in the POI and in an HTF box; extend the previous 90m cycle high/low. |
| Premium / discount | Above an open = premium, below = discount. |
| PO3 numbers | Powers of 3 (9, 27, 81, 243, 729...). Swings, order blocks and gaps tend to be PO3-sized. |
| Goldbach levels (no longer used) | Prime pairs that sum to 100 (3/97, 11/89, 17/83, 29/71, 41/59, 47/53); non-Goldbach 23/77, 35/65. Dealing range anchored on the CME settlement/fix price. |
| QT theory | 4 quarters per year/week/day/session. Q1 expands means Q2 likely consolidates, and vice versa. True open = start of Q2; a time filter for Judas swings and stop hunts. |
| No-daily-bias plan | Bullish: draw to a low key level, expand with a BISI, retrace into the BISI, POI = old SIBI on the leg lower. Bearish: mirror image. |

---

## 3. What the data says so far (real logged trades, NQ/ES futures)

**Overall:** 93 trades, 34 wins, 55 losses, 4 BE. **Win rate 38%** (wins / (wins + losses)).
Total PnL **+$2,709**. Average win **+$740**, average loss **-$373**: an average win is about **2.0x**
an average loss. Planned RR target 1 is logged on 26 trades only (positive values), median 2.8R.

Strongest patterns (sample size in brackets; small samples are a hint, not proof):

| Filter | Win rate | PnL | Note |
|---|---|---|---|
| AMD phase = Distribution (50) | 59% | +$12,628 | The edge sits here |
| AMD phase = Manipulation (36) | 15% | -$8,079 | Main leak |
| AMD phase = Accumulation (9) | 12% | -$2,050 | |
| HTF IOF Bearish (28) | 48% | +$5,441 | |
| HTF IOF Neutral (25) | 25% | -$3,322 | Matches "don't trade without clear OF" |
| Monday (16) | 19% | -$4,271 | Matches the no-news-Monday rule |
| Macro 10:42/11:15 (7) | 29% | -$1,427 | |
| London SMT (16) | 19% | -$5,006 | |
| Entry includes IFVG (57) | 48% | +$10,437 | |
| Entry includes Breaker (22) | 59% | +$3,577 | The protocol's final check |
| Entry SIBI/BISI only-style (14/11) | 29% / 20% | -$2,539 / -$2,810 | Notes say: never trade them alone |
| POI LND High / LND Low (4/8) | 0% / 25% | -$1,450 / -$2,262 | |
| POI 243L / 243H (4/7) | 75% / 57% | +$3,083 / +$2,527 | The protocol's 243 H/L |
| Funded account (10) | 12% | -$2,420 | vs Live 41%, +$5,129 |

**Emotions log (22 sessions):** emotion score A/A+ = +$5,176; B/C = -$1,831.
Trade management "Perfect" = +$5,256; "Bad" = -$2,531. Every "Bad" session had greed, FOMO,
"wanted to make it back" or overtrading. Recurring bad habits: FOMO / forcing trades, taking
profit too early, moving SL to BE too early, increasing risk after a loss.

**Data quality to fix in Notion:** 2026-04-22 is marked Win with PnL -700; 2026-03-04 is BE with
-400; 2026-02-23 appears as both Friday and Monday; one empty row on 2026-07-06; the emotions log
has a few rows where "Win" has a negative PnL (2026-06-10, 2026-02-04, 2025-11-03).

---

## 4. Answered by the owner (2026-12-21)
- "Despair" on the Miro board = **displacement**: wait for an HTF displacement, then look at the lower timeframes.
- 43/53 was a Goldbach pair; Goldbach is **no longer used**. Only PO3 ranges: 243 and 81 intraday, 729 and 2187 on the HTF.
- TOI = the ICT macros in **Eastern time**. No London macros.
- AMD field in the track record = **the phase the owner entered in** (looked at afterwards).
  So the data says: entries in the manipulation phase are the biggest leak (15% win rate, -$8,079),
  entries in distribution are the edge (59%, +$12,628).
- TP1 / TP2 / SL after TP1: see Step 3.
- **LR day = low-resistance day:** price runs straight to the target instead of taking 1 to 2 hours to get there.

## 4b. Still open
1. **Sizing:** DECIDED 2026-12-22: EUR 150 per trade. Earlier practice (EUR 400-500 eval, EUR 200-300 funded on a EUR 2,000 drawdown) is above the
   Miro rule (EUR 100-200). Math, not a rule: at EUR 500 per trade, 4 losses in a row end the account;
   at EUR 250, 8; at EUR 150, 13. The longest losing streak in the track record is 6 trades.
2. **LR / HR day:** the owner can only recognise it **afterwards**, in the trade recap. So it cannot be used
   as a pre-session filter yet. The day-filter line "don't trade every LR day" (NFP week) stays as written
   until the owner decides what replaces it. Keep logging LR/HR in every recap.
3. **SL to BE after TP1:** to be decided by backtesting. Plan: for every backtest trade fill both
   "Result if SL to BE at TP1" and "Result if held"; after 50+ trades compare total R, win rate and
   average R, also split by AMD phase and HTF IOF. Then write the winning rule into Step 3.

## 5. Growth log
Add new lessons here with a date and the source (video, book page, mentor).
- 2026-12-21: knowledge base created from Miro + Notion.
- 2026-12-21: owner answered the first questions (displacement, PO3 only, ICT macros ET, AMD = entry phase, TP1/TP2, LR day).
- 2026-12-21: sizing per account type recorded; LR/HR only known afterwards; SL-to-BE goes to backtest.
- 2026-12-22: owner chose EUR 150 risk per trade (source: sizing simulation in FOCUS_PLAN.md).
