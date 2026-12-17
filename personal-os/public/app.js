// Personal OS front end: a canvas of draggable glass windows.
// Window kinds: terminal (shell / claude / codex over /pty), pipeline and trading (data from /api/data).
(() => {
  const $ = s => document.querySelector(s);
  const canvas = $('#canvas');
  const tpl = $('#tpl-window');
  const LS = 'personal-os.layout.v1';
  const wins = new Map();          // id -> {el, kind, title, onResize, dispose}
  let zTop = 20, seq = 0, zoom = 1;

  // ---------------------------------------------------------------- chrome
  const clock = () => { $('#clock').textContent = new Date().toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  clock(); setInterval(clock, 15000);
  $('#theme').onclick = () => document.body.classList.toggle('light');
  $('#fullscreen').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  const setZoom = v => { zoom = v / 100; $('#zrange').value = v; $('#zval').textContent = v + '%'; canvas.style.transform = `scale(${zoom})`; canvas.style.width = 100 / zoom + '%'; canvas.style.height = 100 / zoom + '%'; wins.forEach(w => w.onResize && w.onResize()); };
  $('#zrange').oninput = e => setZoom(+e.target.value);
  $('#zin').onclick = () => setZoom(Math.min(130, +$('#zrange').value + 10));
  $('#zout').onclick = () => setZoom(Math.max(60, +$('#zrange').value - 10));
  $('#find').oninput = () => renderWorkspaces();

  // ---------------------------------------------------------------- layout persistence
  const saveLayout = () => {
    const list = [...wins.values()].map(w => ({ kind: w.kind, cmd: w.cmd, x: w.el.offsetLeft, y: w.el.offsetTop, w: w.el.offsetWidth, h: w.el.offsetHeight }));
    try { localStorage.setItem(LS, JSON.stringify(list)); } catch (e) { /* storage unavailable: layout just won't persist */ }
  };
  const loadLayout = () => { try { return JSON.parse(localStorage.getItem(LS)) || null; } catch (e) { return null; } };

  // ---------------------------------------------------------------- windows
  function focusWin(el) { wins.forEach(w => w.el.classList.remove('focus')); el.classList.add('focus'); el.style.zIndex = ++zTop; }

  function makeWindow({ kind, title, sub, icon, x, y, w, h }) {
    const id = 'w' + (++seq);
    const el = tpl.content.firstElementChild.cloneNode(true);
    el.dataset.id = id;
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    el.querySelector('.win-icon').textContent = icon || '';
    el.querySelector('.win-title').textContent = title;
    el.querySelector('.win-sub').textContent = sub || '';
    canvas.appendChild(el);
    const rec = { el, kind, title, body: el.querySelector('.win-body'), onResize: null, dispose: null };
    wins.set(id, rec);

    el.addEventListener('pointerdown', () => focusWin(el));
    // drag by the header
    const head = el.querySelector('.win-head');
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
      const move = ev => { el.style.left = ox + (ev.clientX - sx) / zoom + 'px'; el.style.top = Math.max(34, oy + (ev.clientY - sy) / zoom) + 'px'; };
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); saveLayout(); };
      addEventListener('pointermove', move); addEventListener('pointerup', up);
    });
    // resize from the corner
    el.querySelector('.win-resize').addEventListener('pointerdown', e => {
      e.stopPropagation();
      const sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight;
      const move = ev => { el.style.width = Math.max(280, ow + (ev.clientX - sx) / zoom) + 'px'; el.style.height = Math.max(180, oh + (ev.clientY - sy) / zoom) + 'px'; rec.onResize && rec.onResize(); };
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); saveLayout(); };
      addEventListener('pointermove', move); addEventListener('pointerup', up);
    });
    el.querySelector('.w-close').onclick = () => closeWindow(id);
    el.querySelector('.w-max').onclick = () => {
      if (el.dataset.prev) { Object.assign(el.style, JSON.parse(el.dataset.prev)); delete el.dataset.prev; }
      else { el.dataset.prev = JSON.stringify({ left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height }); Object.assign(el.style, { left: '330px', top: '84px', width: (innerWidth / zoom - 350) + 'px', height: (innerHeight / zoom - 100) + 'px' }); }
      rec.onResize && rec.onResize(); saveLayout();
    };
    focusWin(el);
    return { id, rec };
  }

  function closeWindow(id) {
    const w = wins.get(id); if (!w) return;
    w.dispose && w.dispose(); w.el.remove(); wins.delete(id); renderWorkspaces(); saveLayout();
  }

  function renderWorkspaces() {
    const q = $('#find').value.toLowerCase(), box = $('#workspaces');
    box.innerHTML = '';
    const list = [...wins.entries()].filter(([, w]) => w.title.toLowerCase().includes(q));
    list.forEach(([id, w]) => {
      const row = document.createElement('div');
      row.className = 'ws-row' + (w.live ? ' live' : '');
      row.innerHTML = `<span class="ws-dot"></span><span class="ws-name"></span><span class="ws-meta"></span>`;
      row.querySelector('.ws-name').textContent = w.title;
      row.querySelector('.ws-meta').textContent = w.kind === 'terminal' ? (w.live ? 'live' : 'offline') : 'card';
      row.onclick = () => focusWin(w.el);
      box.appendChild(row);
    });
    $('#active-count').textContent = `· ${wins.size} actief`;
    $('#cardcount').textContent = `Canvas · ${wins.size} cards`;
  }

  // ---------------------------------------------------------------- terminal windows
  const TERM_META = { shell: ['Shell', '▭'], claude: ['Claude Code', '✳'], codex: ['Codex', '◇'] };
  function openTerminal(cmd, pos) {
    const [name, icon] = TERM_META[cmd];
    const { id, rec } = makeWindow({ kind: 'terminal', title: name, sub: '— Personal OS', icon, ...pos });
    rec.cmd = cmd;
    rec.body.innerHTML = `<div class="term-wrap"></div><div class="talk"><span class="avatar">${icon}</span><input placeholder="Talk to ${name === 'Shell' ? 'shell' : name.split(' ')[0]}"><span class="chip">↵</span></div>`;
    const wrap = rec.body.querySelector('.term-wrap');
    const term = new Terminal({
      fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5, lineHeight: 1.25, allowTransparency: true, cursorBlink: true,
      theme: { background: 'rgba(0,0,0,0)', foreground: '#f3efe6', cursor: '#f3efe6', selectionBackground: 'rgba(255,255,255,0.25)',
               black: '#2b2b2b', brightBlack: '#8a8a8a', white: '#e8e4dc', brightWhite: '#ffffff' },
    });
    const fit = new FitAddon.FitAddon();
    term.loadAddon(fit); term.open(wrap);
    try { fit.fit(); } catch (e) { /* not laid out yet */ }
    const ws = new WebSocket(`${location.origin.replace('http', 'ws')}/pty?cmd=${cmd}&cols=${term.cols}&rows=${term.rows}`);
    ws.onopen = () => { rec.live = true; renderWorkspaces(); };
    ws.onmessage = e => term.write(e.data);
    ws.onclose = () => { rec.live = false; renderWorkspaces(); term.write('\r\n\x1b[2m[sessie gesloten · sluit het venster of open een nieuwe terminal]\x1b[0m\r\n'); };
    ws.onerror = () => term.write('\x1b[33mGeen verbinding met de lokale server. Start Personal OS met "npm start".\x1b[0m\r\n');
    term.onData(d => ws.readyState === 1 && ws.send(d));
    const talk = rec.body.querySelector('.talk input');
    talk.addEventListener('keydown', e => { if (e.key === 'Enter' && talk.value) { ws.readyState === 1 && ws.send(talk.value + '\r'); talk.value = ''; } });
    rec.onResize = () => { try { fit.fit(); ws.readyState === 1 && ws.send(`\u0000resize:${term.cols}x${term.rows}`); } catch (e) { /* ignore */ } };
    new ResizeObserver(() => rec.onResize()).observe(wrap);
    rec.dispose = () => { try { ws.close(); } catch (e) { /* closed */ } term.dispose(); };
    renderWorkspaces(); saveLayout();
    return id;
  }

  // ---------------------------------------------------------------- data cards
  let DATA = null;
  const getData = async () => DATA || (DATA = await fetch('/api/data').then(r => r.json()).catch(() => ({ error: 'Geen data (server niet gestart?)' })));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function areaChart(values, w = 520, h = 110) {
    if (!values || values.length < 2) return '';
    const max = Math.max(...values, 1), min = Math.min(...values, 0), pad = 6;
    const pts = values.map((v, i) => [pad + i * (w - 2 * pad) / (values.length - 1), h - pad - (v - min) / (max - min || 1) * (h - 2 * pad)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs><linearGradient id="ga${seq}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.35)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient></defs>
      <path d="${line} L ${pts.at(-1)[0]} ${h} L ${pts[0][0]} ${h} Z" fill="url(#ga${seq})"/>
      <path d="${line}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
  }

  async function openPipeline(pos) {
    const { rec } = makeWindow({ kind: 'pipeline', title: 'Pipeline', sub: '— Sales', icon: '▤', ...pos });
    const d = (await getData()).pipeline;
    if (!d || d.error) { rec.body.innerHTML = `<div class="pad warn">${esc(d ? d.error : 'Geen pipeline-data')}</div>`; return; }
    const count = st => d.deals.filter(x => x.stage === st).length;
    const max = Math.max(1, ...d.stages.map(count));
    rec.body.innerHTML = `<div class="pad">
      <div class="kpis">${d.stages.map(st => `<div class="kpi"><div class="k-l">${esc(st)}</div><div class="k-v">${count(st)}</div></div>`).join('')}</div>
      <div class="sec-t"><span>Funnel</span>${d.sample ? '<span class="badge">voorbeelddata</span>' : ''}</div>
      <div class="stages">${d.stages.map(st => `<div class="stage"><span>${esc(st)}</span><span class="bar"><b style="width:${count(st) / max * 100}%"></b></span><span class="n">${count(st)}</span></div>`).join('')}</div>
      <div class="sec-t"><span>Nieuwe leads per week</span></div>${areaChart(d.weekly)}
    </div>`;
    renderWorkspaces(); saveLayout();
  }

  async function openTrading(pos) {
    const { rec } = makeWindow({ kind: 'trading', title: 'Trading journal', sub: '— NQ', icon: '◫', ...pos });
    const d = (await getData()).trades;
    if (!d || d.error) { rec.body.innerHTML = `<div class="pad warn">${esc(d ? d.error : 'Geen trades')}</div>`; return; }
    const t = d.trades, wins_ = t.filter(x => x.r > 0), total = t.reduce((s, x) => s + x.r, 0);
    const avgWin = wins_.length ? wins_.reduce((s, x) => s + x.r, 0) / wins_.length : 0;
    let eq = 0; const curve = [0, ...t.map(x => (eq += x.r))];
    rec.body.innerHTML = `<div class="pad">
      <div class="kpis" style="grid-template-columns:repeat(4,1fr)">
        <div class="kpi"><div class="k-l">Trades</div><div class="k-v">${t.length}</div></div>
        <div class="kpi"><div class="k-l">Win rate</div><div class="k-v">${t.length ? Math.round(wins_.length / t.length * 100) : 0}%</div></div>
        <div class="kpi"><div class="k-l">Gem. win</div><div class="k-v">${avgWin.toFixed(1)}R</div></div>
        <div class="kpi"><div class="k-l">Totaal</div><div class="k-v ${total >= 0 ? 'up' : 'down'}">${total >= 0 ? '+' : ''}${total.toFixed(1)}R</div></div>
      </div>
      <div class="sec-t"><span>Equity (R)</span>${d.sample ? '<span class="badge">voorbeelddata · simulated</span>' : ''}</div>${areaChart(curve)}
      <div class="sec-t"><span>Laatste trades</span></div>
      <table class="tbl"><tr><th>Datum</th><th>Side</th><th>News</th><th>DOL</th><th>POI</th><th>Entry</th><th style="text-align:right">R</th></tr>
      ${t.slice().reverse().map(x => `<tr><td>${esc(x.date)}</td><td>${esc(x.side)}</td><td>${esc(x.news)}</td><td>${esc(x.dol)}</td><td>${esc(x.poi)}</td><td>${esc(x.entry)}</td><td class="r ${x.r > 0 ? 'up' : 'down'}">${x.r > 0 ? '+' : ''}${x.r}R</td></tr>`).join('')}</table>
    </div>`;
    renderWorkspaces(); saveLayout();
  }

  // ---------------------------------------------------------------- default layout: Claude and Codex side by side, cards below
  function defaultLayout() {
    const W = innerWidth, H = innerHeight, x0 = 330, gap = 16, colW = (W - x0 - 24 - gap) / 2;
    const topH = Math.round((H - 100) * 0.56);
    openTerminal('claude', { x: x0, y: 84, w: colW, h: topH });
    openTerminal('codex', { x: x0 + colW + gap, y: 84, w: colW, h: topH });
    openPipeline({ x: x0, y: 84 + topH + gap, w: colW, h: H - 84 - topH - gap - 16 });
    openTrading({ x: x0 + colW + gap, y: 84 + topH + gap, w: colW, h: H - 84 - topH - gap - 16 });
  }
  const OPEN = { pipeline: openPipeline, trading: openTrading };

  function restore() {
    const saved = loadLayout();
    if (!saved || !saved.length) return defaultLayout();
    saved.forEach(s => {
      const pos = { x: s.x, y: s.y, w: s.w, h: s.h };
      if (s.kind === 'terminal') openTerminal(s.cmd || 'shell', pos); else OPEN[s.kind] && OPEN[s.kind](pos);
    });
  }

  document.querySelectorAll('[data-term]').forEach(b => b.onclick = () => {
    const n = wins.size;
    openTerminal(b.dataset.term, { x: 360 + n * 28, y: 110 + n * 24, w: 640, h: 420 });
  });
  document.querySelector('[data-act="new-chat"]').onclick = () => openTerminal('claude', { x: 380, y: 120, w: 640, h: 440 });
  document.querySelector('[data-act="reset"]').onclick = () => { [...wins.keys()].forEach(closeWindow); try { localStorage.removeItem(LS); } catch (e) { /* ignore */ } defaultLayout(); };
  $('#tile').onclick = () => document.querySelector('[data-act="reset"]').click();

  // ---------------------------------------------------------------- wallpaper: drop an image anywhere to set it
  const setWall = f => { if (f) $('#wallpaper').style.backgroundImage = `url('/${f}?v=${Date.now()}'), linear-gradient(160deg, #8f8a7c 0%, #5f6a74 35%, #6b5a43 70%, #3a3328 100%)`; };
  fetch('/api/wallpaper').then(r => r.json()).then(d => setWall(d.file)).catch(() => {});
  addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('dropping'); });
  addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dropping'); });
  addEventListener('drop', async e => {
    e.preventDefault(); document.body.classList.remove('dropping');
    const file = [...e.dataTransfer.files].find(f => /^image\/(jpeg|png|webp)$/.test(f.type));
    if (!file) return;
    const r = await fetch('/api/wallpaper', { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
    const d = await r.json().catch(() => ({}));
    if (d.ok) setWall(d.file);
  });

  // ---------------------------------------------------------------- glass: how see-through the windows are
  const GKEY = 'personal-os.glass.v1';
  const setGlass = v => {
    const t = v / 100, root = document.documentElement.style;
    root.setProperty('--win-alpha', (0.36 - 0.33 * t).toFixed(3));
    root.setProperty('--win-blur', (26 - 25 * t).toFixed(1) + 'px');
    $('#grange').value = v; $('#gval').textContent = v + '%';
    try { localStorage.setItem(GKEY, v); } catch (e) { /* storage off */ }
  };
  $('#grange').oninput = e => setGlass(+e.target.value);
  let g0 = 70; try { const s = localStorage.getItem(GKEY); if (s !== null) g0 = +s; } catch (e) { /* storage off */ }
  setGlass(g0);

  setZoom(100);
  restore();
})();
