"""Build backtest.xlsx: one row per setup the protocol considers, filled by hand during chart replay.
Run from trading/backtest: python3 build_backtest.py  (overwrites the empty template only if it does not exist)"""
import os, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation

OUT = 'backtest.xlsx'
if os.path.exists(OUT) and '--force' not in sys.argv:
    sys.exit(f'{OUT} exists (it may hold your backtest). Use --force to overwrite.')

HEAD = Font(bold=True, color='FFFFFF'); DARK = PatternFill('solid', fgColor='1B1B1B')
STEP = PatternFill('solid', fgColor='DDE6F4'); RES = PatternFill('solid', fgColor='E2F0D9'); REC = PatternFill('solid', fgColor='FCE4D6')
N = 500  # rows prepared

COLS = [  # (header, width, fill, dropdown or None)
 ('#', 5, None, None), ('Date', 11, None, None), ('Weekday', 9, None, 'Mon,Tue,Wed,Thu,Fri'),
 ('Market', 8, None, 'NQ,ES'), ('Macro (ET)', 12, None, '8:42-9:15,9:42-10:15,10:42-11:15,12:45-13:15,13:42-14:15,14:45-15:15'),
 ('News driver', 14, None, None),
 ('0 Day filter OK', 9, STEP, 'Y,N'), ('0 9:45-10:15 clean', 9, STEP, 'Y,N'),
 ('1 HTF IOF', 10, STEP, 'Bullish,Bearish,Neutral'), ('1 PWX/PDX aligned', 9, STEP, 'Y,N'),
 ('1 HTF SMT', 12, STEP, 'With bias,Against bias,None'), ('1 Against: HTF displacement/key level', 11, STEP, 'Y,N,n/a'),
 ('1 None: session SMT', 9, STEP, 'Y,N,n/a'),
 ('2 POI in TOI + PO3 level', 11, STEP, 'Y,N'), ('PO3 level', 9, STEP, '243H,243L,243EQ,81H,81L,81 fractal,729,2187'),
 ('2 Gave S/R', 8, STEP, 'Y,N'), ('2 RB or CSD 1m', 8, STEP, 'RB,CSD,None'),
 ('2 1m MSS body close', 9, STEP, 'Y,N'), ('2 1m/15s Breaker', 9, STEP, 'Y,N'),
 ('PROTOCOL = TRADE', 11, DARK, None),
 ('AMD phase at entry', 12, None, 'Accumulation,Manipulation,Distribution'),
 ('Direction', 8, None, 'Long,Short'), ('SL points', 8, RES, None), ('TP1 target', 12, RES, 'Equilibrium,81 fractal,2R'),
 ('TP2 target', 12, RES, 'Range high,Range low,BSL,SSL'),
 ('Hit TP1?', 7, RES, 'Y,N'), ('Hit TP2?', 7, RES, 'Y,N'), ('Max R reached', 8, RES, None),
 ('R if SL to BE at TP1', 9, RES, None), ('R if held (no BE)', 9, RES, None),
 ('LR/HR (recap)', 8, REC, 'LR,HR'), ('Screenshot', 18, REC, None), ('Note', 30, REC, None),
]
L = {h: chr(65 + i) if i < 26 else 'A' + chr(65 + i - 26) for i, (h, *_ ) in enumerate(COLS)}

wb = Workbook(); ws = wb.active; ws.title = 'Backtest'
ws.append([c[0] for c in COLS])
for i, (h, w, fill, dd) in enumerate(COLS, 1):
    c = ws.cell(1, i); c.font = HEAD; c.fill = DARK; c.alignment = Alignment(wrap_text=True, vertical='center')
    ws.column_dimensions[c.column_letter].width = w
    if dd:
        dv = DataValidation(type='list', formula1=f'"{dd}"', allow_blank=True); ws.add_data_validation(dv)
        dv.add(f'{c.column_letter}2:{c.column_letter}{N+1}')
    if fill and fill is not DARK:
        for r in range(2, N + 2): ws.cell(r, i).fill = fill
ws.row_dimensions[1].height = 60; ws.freeze_panes = 'C2'
g = L
for r in range(2, N + 2):
    ws[f'A{r}'] = f'=IF(B{r}="","",ROW()-1)'
    smt_ok = f'OR({g["1 HTF SMT"]}{r}="With bias",AND({g["1 HTF SMT"]}{r}="Against bias",{g["1 Against: HTF displacement/key level"]}{r}="Y"),AND({g["1 HTF SMT"]}{r}="None",{g["1 None: session SMT"]}{r}="Y"))'
    ys = ['0 Day filter OK', '0 9:45-10:15 clean', '1 PWX/PDX aligned', '2 POI in TOI + PO3 level', '2 Gave S/R', '2 1m MSS body close', '2 1m/15s Breaker']
    cond = ','.join(f'{g[h]}{r}="Y"' for h in ys)
    ws[f'{g["PROTOCOL = TRADE"]}{r}'] = (f'=IF(B{r}="","",IF(AND({cond},{g["1 HTF IOF"]}{r}<>"Neutral",'
                                        f'{g["2 RB or CSD 1m"]}{r}<>"None",{smt_ok}),"TRADE","NO TRADE"))')

# Summary
s = wb.create_sheet('Summary'); s.column_dimensions['A'].width = 34; s.column_dimensions['B'].width = 14
P, BE, HO, AMD, IOF = (f"Backtest!${g[h]}$2:${g[h]}${N+1}" for h in
    ['PROTOCOL = TRADE', 'R if SL to BE at TP1', 'R if held (no BE)', 'AMD phase at entry', '1 HTF IOF'])
rows = [
 ('Setups logged', f'=COUNTA(Backtest!B2:B{N+1})'),
 ('Protocol says TRADE', f'=COUNTIF({P},"TRADE")'),
 ('', ''),
 ('--- Protocol trades, SL to BE at TP1 ---', ''),
 ('Win rate (R > 0)', f'=IFERROR(COUNTIFS({P},"TRADE",{BE},">0")/COUNTIFS({P},"TRADE",{BE},"<>"),"")'),
 ('Total R', f'=SUMIFS({BE},{P},"TRADE")'),
 ('Avg R per trade', f'=IFERROR(AVERAGEIFS({BE},{P},"TRADE"),"")'),
 ('Avg win R', f'=IFERROR(AVERAGEIFS({BE},{P},"TRADE",{BE},">0"),"")'),
 ('Avg loss R', f'=IFERROR(AVERAGEIFS({BE},{P},"TRADE",{BE},"<0"),"")'),
 ('Break-even exits (R = 0)', f'=COUNTIFS({P},"TRADE",{BE},0)'),
 ('', ''),
 ('--- Protocol trades, held (no BE) ---', ''),
 ('Win rate (R > 0)', f'=IFERROR(COUNTIFS({P},"TRADE",{HO},">0")/COUNTIFS({P},"TRADE",{HO},"<>"),"")'),
 ('Total R', f'=SUMIFS({HO},{P},"TRADE")'),
 ('Avg R per trade', f'=IFERROR(AVERAGEIFS({HO},{P},"TRADE"),"")'),
 ('Avg win R', f'=IFERROR(AVERAGEIFS({HO},{P},"TRADE",{HO},">0"),"")'),
 ('Avg loss R', f'=IFERROR(AVERAGEIFS({HO},{P},"TRADE",{HO},"<0"),"")'),
 ('', ''),
 ('--- Total R (held) by AMD phase at entry ---', ''),
]
for ph in ['Accumulation', 'Manipulation', 'Distribution']:
    rows.append((ph, f'=SUMIFS({HO},{P},"TRADE",{AMD},"{ph}")'))
rows += [('', ''), ('--- Total R (held) by HTF IOF ---', '')]
for d in ['Bullish', 'Bearish']:
    rows.append((d, f'=SUMIFS({HO},{P},"TRADE",{IOF},"{d}")'))
rows += [('', ''), ('--- Skipped setups (NO TRADE): what they would have done, held ---', ''),
         ('Total R', f'=SUMIFS({HO},{P},"NO TRADE")'),
         ('Win rate (R > 0)', f'=IFERROR(COUNTIFS({P},"NO TRADE",{HO},">0")/COUNTIFS({P},"NO TRADE",{HO},"<>"),"")')]
for a, b in rows:
    s.append([a, b])
    if a.startswith('---'): s.cell(s.max_row, 1).font = Font(bold=True)
    if a.startswith('Win rate'): s.cell(s.max_row, 2).number_format = '0%'
    elif b: s.cell(s.max_row, 2).number_format = '0.00'

# How to
h = wb.create_sheet('How to')
for line in open('BACKTEST_PLAN.md').read().splitlines(): h.append([line])
h.column_dimensions['A'].width = 120
wb.move_sheet('How to', -2)
wb.save(OUT); print('saved', OUT)
