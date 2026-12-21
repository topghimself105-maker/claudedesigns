"""Build trading_overview.xlsx from the CSV logs. Run: python3 build_overview.py"""
import csv, collections, statistics
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.formatting.rule import CellIsRule

T = list(csv.DictReader(open('data/track_record.csv')))
E = list(csv.DictReader(open('data/emotions_log.csv')))
HEAD = Font(bold=True, color='FFFFFF'); FILL = PatternFill('solid', fgColor='1B1B1B')
GREEN = PatternFill('solid', fgColor='C6EFCE'); RED = PatternFill('solid', fgColor='FFC7CE')

def header(ws, cols, widths=None):
    ws.append(cols)
    for i, c in enumerate(ws[ws.max_row], 1):
        c.font, c.fill = HEAD, FILL
        ws.column_dimensions[c.column_letter].width = (widths or {}).get(i, 16)
    ws.freeze_panes = ws.cell(row=ws.max_row + 1, column=1)

def stats(rows):
    w = [r for r in rows if r['outcome'] == 'Win']; l = [r for r in rows if r['outcome'] == 'Loss']
    pw = [float(r['pnl']) for r in w if float(r['pnl']) > 0]; pl = [float(r['pnl']) for r in l]
    aw = sum(pw) / len(pw) if pw else 0; al = sum(pl) / len(pl) if pl else 0
    return [len(rows), len(w), len(l), round(len(w) / max(len(w) + len(l), 1), 3),
            round(sum(float(r['pnl']) for r in rows)), round(aw), round(al),
            round(aw / -al, 2) if al else None]

wb = Workbook()

# 1. Protocol checklist
ws = wb.active; ws.title = 'Protocol'
header(ws, ['Step', 'Check', 'If NO', 'If YES'], {1: 8, 2: 70, 3: 45, 4: 45})
P = [
 ('0.1', 'First week of the month?', 'Every day valid, except no-news Monday', 'Go to 0.2'),
 ('0.2', 'NFP this week?', "Don't trade no-news Mondays and every LR day", "Don't trade without news, and not prior to NFP"),
 ('0.3', 'High-impact news driver today?', 'Wait for 9:30: clear one-sided OF and manipulation?', 'Go to 0.4'),
 ('0.4', 'Is the news prior to 9:30?', 'See if 9:30 manipulates; if so, news likely distributes', 'News likely manipulates (if not, 9:30 will)'),
 ('0.5', 'Was 9:45-10:15 clean (not choppy)?', 'LEAVE for the rest of the AM session', 'Continue'),
 ('1.1', 'HTF OF read Weekly to 1H; PD arrays and S/R at key levels', 'No trade', 'Continue'),
 ('1.2', '1H chart: PWX and PDX aligned with HTF PD arrays', 'No trade', 'Continue'),
 ('1.3', 'DOL found; any HTF SMT?', 'Wait for a session SMT (90M cycle nice)', 'Go to 1.4'),
 ('1.4', 'HTF SMT is WITH your bias?', 'Wait for HTF displacement or key level reached; otherwise DO NOT TRADE', 'Anticipate one-sided OF with AMD cycles'),
 ('2.1', 'Key POI hit in the TOI (ICT macro, ET) with a PO3 level (243/81; HTF 729/2187), and it gave S/R?', 'Patience, no trade until more confirmation', 'Look for RB or CSD on 1m'),
 ('2.2', '1m MSS with body close after the sweep?', 'Patience, no trade', 'Continue'),
 ('2.3', 'MSS left a clear 1m/15s Breaker Block?', 'Patience, no trade', 'EXECUTE'),
 ('2.4', 'Size (EUR 2,000 DD): eval EUR 400-500, funded EUR 200-300 (Miro rule: 5-10% of DD); hard SL behind sweep high/low', '', ''),
 ('3.1', 'TP1: ~2R at equilibrium or 81 fractal + time cycle', '', ''),
 ('3.2', 'TP2: range high/low + time cycle (BSL/SSL)', '', ''),
]
for p in P: ws.append(p)
for row in ws.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')

# 2. Track record
ws = wb.create_sheet('Track record')
cols = list(T[0].keys())
header(ws, cols)
for r in T:
    ws.append([float(r[c]) if c in ('pnl', 'rr1', 'rr2') and r[c] else r[c] for c in cols])
n = ws.max_row
ws.conditional_formatting.add(f'F2:F{n}', CellIsRule(operator='greaterThan', formula=['0'], fill=GREEN))
ws.conditional_formatting.add(f'F2:F{n}', CellIsRule(operator='lessThan', formula=['0'], fill=RED))
ws.auto_filter.ref = ws.dimensions

# 3. Stats
ws = wb.create_sheet('Stats')
header(ws, ['Group', 'Value', 'Trades', 'Wins', 'Losses', 'Win rate', 'PnL $', 'Avg win $', 'Avg loss $', 'Win/loss size'], {1: 14, 2: 22})
ws.append(['ALL', 'all trades'] + stats(T))
for key, multi in [('session', 0), ('category', 0), ('day', 0), ('htf_iof', 0), ('mmxm', 0), ('profile', 0),
                   ('macro', 0), ('amd', 1), ('entry', 1), ('poi', 1), ('dol', 1), ('smt', 1), ('news', 1)]:
    g = collections.defaultdict(list)
    for r in T:
        for v in (r[key].split(';') if multi else [r[key]]):
            if v: g[v].append(r)
    for v, rows in sorted(g.items(), key=lambda x: -len(x[1])):
        ws.append([key, v] + stats(rows))
for row in ws.iter_rows(min_row=2, min_col=6, max_col=6):
    row[0].number_format = '0%'
ws.conditional_formatting.add(f'G2:G{ws.max_row}', CellIsRule(operator='greaterThan', formula=['0'], fill=GREEN))
ws.conditional_formatting.add(f'G2:G{ws.max_row}', CellIsRule(operator='lessThan', formula=['0'], fill=RED))
ws.auto_filter.ref = ws.dimensions
rr = [float(r['rr1']) for r in T if r['rr1'] and float(r['rr1']) > 0]
ws.append([]); ws.append(['RR target 1', f'logged on {len(rr)} trades', None, None, None, None, None, None, None, round(statistics.median(rr), 2)])

# 4. Emotions
ws = wb.create_sheet('Emotions')
cols = list(E[0].keys()); header(ws, cols)
for r in E: ws.append([float(r[c]) if c == 'pnl' else r[c] for c in cols])
ws.conditional_formatting.add(f'C2:C{ws.max_row}', CellIsRule(operator='greaterThan', formula=['0'], fill=GREEN))
ws.conditional_formatting.add(f'C2:C{ws.max_row}', CellIsRule(operator='lessThan', formula=['0'], fill=RED))
ws.append([])
ws.append(['Group', 'Value', 'Sessions', 'PnL $'])
for key in ['emotion_score', 'ta_score', 'trade_mgmt', 'risk', 'market']:
    g = collections.defaultdict(list)
    for r in E: g[r[key]].append(float(r['pnl']))
    for v, p in g.items(): ws.append([key, v, len(p), round(sum(p))])

# 5. Backtest template (fill while backtesting)
ws = wb.create_sheet('Backtest')
header(ws, ['Date', 'Session', 'Followed protocol? (Y/N)', 'Failed step', 'HTF IOF', 'AMD phase', 'POI', 'Entry',
            'Risk (R)', 'Result (R)', 'Outcome', 'Result if SL to BE at TP1 (R)', 'Result if held (R)', 'Screenshot link', 'Note'])
ws.append(['', '', '', '', '', '', '', '', 1])
ws['R1'] = 'Win rate'; ws['S1'] = '=IFERROR(COUNTIF(K:K,"Win")/(COUNTIF(K:K,"Win")+COUNTIF(K:K,"Loss")),"")'
ws['R2'] = 'Avg R per trade'; ws['S2'] = '=IFERROR(AVERAGE(J2:J1000),"")'
ws['R3'] = 'Avg win R'; ws['S3'] = '=IFERROR(AVERAGEIF(J2:J1000,">0"),"")'
ws['R4'] = 'Avg loss R'; ws['S4'] = '=IFERROR(AVERAGEIF(J2:J1000,"<0"),"")'
ws['R5'] = 'Total R, SL to BE'; ws['S5'] = '=SUM(L2:L1000)'
ws['R6'] = 'Total R, held'; ws['S6'] = '=SUM(M2:M1000)'
ws['S1'].number_format = '0%'

wb.save('trading_overview.xlsx')
print('saved trading_overview.xlsx')
