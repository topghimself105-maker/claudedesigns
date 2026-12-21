# Backtest plan (owner's protocol, KNOWLEDGE.md)

GOAL: measure win rate and average R of the protocol, and decide SL-to-BE-after-TP1 with data.

SETUP
- Market: NQ (switch to ES in the Market column if you test ES). Chart replay in TradingView.
- Session: AM, ICT macros in Eastern time. Add PM macros as rows too if you trade them.
- Period: start with the last 3 months, go back further until you have 50+ rows where the protocol says TRADE.
- One row per day per macro where a POI is hit, also when the protocol says NO TRADE.
  Those skipped rows show whether the filters save you money.

HOW TO FILL A ROW
1. Blue columns: answer every protocol step with the dropdown (Y/N etc.) BEFORE you move the replay forward.
   The column PROTOCOL = TRADE then says TRADE or NO TRADE by itself.
2. Green columns: play the replay forward and fill in what happened (also for NO TRADE rows, as if you took it).
   - SL points: distance from entry to the stop behind the sweep high/low. 1R = that distance.
   - Max R reached: the furthest price went in your favour before the SL or the end of the session, in R.
   - R if held (no BE): +R at TP2 if TP2 was hit before the SL, otherwise -1. Not hit either by the end of
     the AM session: the R where price is at that moment.
   - R if SL to BE at TP1: same, but once TP1 is hit the stop moves to entry. Price comes back to entry: 0.
   - Whole position to TP2 in both columns. (Partials are not in the protocol yet: tell Claude if you use them.)
3. Orange columns: recap afterwards. LR/HR, screenshot link, note.

DON'T
- Don't skip losing days. Don't fill in the blue columns after you've seen the outcome.
- Don't change the protocol during the backtest. Write ideas in Note and add them later.

AFTER 50+ TRADE ROWS
Send backtest.xlsx to Claude. The Summary tab already shows: win rate, total R, avg win/loss R for BE vs held,
R per AMD phase and per HTF direction, and what skipped setups would have done.
Then we decide the SL-to-BE rule and update Step 3 in KNOWLEDGE.md.
