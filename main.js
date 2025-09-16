// main.js — Navbar hover, centered hero title, 2×2 cards, mined-success page, footer with © year + credit
const express = require("express");
const Blockchain = require("./blockchain");
const Block = require("./block");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let myChain = new Blockchain(); // difficulty = 3

// ---------- Helpers ----------
const fmtNepal = (tsNum) =>
  new Date(tsNum).toLocaleString("en-US", {
    timeZone: "Asia/Kathmandu",
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

const htmlesc = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ---------- Styles ----------
const cssStyles = `
<style>
:root{
  --bg:#0b1220; --card:#0f172a; --text:#e2e8f0; --muted:#94a3b8; --border:#1f2a44;
  --accent:#7c3aed; --accent-2:#06b6d4; --ok:#10b981; --bad:#ef4444; --chip:#111827;
}
[data-theme="light"]{
  --bg:#f7fafc; --card:#ffffff; --text:#0f172a; --muted:#475569; --border:#e2e8f0;
  --accent:#3b82f6; --accent-2:#06b6d4; --ok:#059669; --bad:#dc2626; --chip:#f1f5f9;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{
  background: radial-gradient(1200px 600px at 10% -10%, rgba(124,58,237,.25), transparent 60%),
              radial-gradient(1000px 500px at 90% -10%, rgba(6,182,212,.18), transparent 60%),
              var(--bg);
  color:var(--text); font-family: ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Inter,Arial; line-height:1.6;
}

/* NAVBAR */
.navbar{
  position:sticky; top:0; z-index:100;
  background:linear-gradient(90deg,var(--accent),var(--accent-2));
  color:#fff; box-shadow:0 6px 20px rgba(0,0,0,.15);
}
.navwrap{max-width:1100px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:10px 16px}
.brand-link{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none}
.logo{inline-size:36px;block-size:36px;border-radius:10px;
  background:linear-gradient(135deg,rgba(255,255,255,.7),rgba(255,255,255,.25));
  box-shadow:inset 0 8px 22px rgba(0,0,0,.18);
}
.brand-title{margin:0;font-size:18px;font-weight:800;letter-spacing:.3px}
.nav-links{display:flex;align-items:center;gap:6px}
.nav-link{
  color:#ffffffd9; text-decoration:none; font-weight:700; padding:10px 12px; border-radius:12px;
  transition:background .2s, color .2s, transform .06s;
}
.nav-link:hover{background:rgba(255,255,255,.18); color:#fff; transform:translateY(-1px)}
.nav-link.active{background:#ffffff; color:#0f172a; box-shadow:0 6px 16px rgba(0,0,0,.15)}
.nav-btn{
  border:0; background:rgba(255,255,255,.14); color:#fff; padding:10px 12px; border-radius:12px; font-weight:800; cursor:pointer;
  transition:background .2s, transform .06s;
}
.nav-btn:hover{background:rgba(255,255,255,.22); transform:translateY(-1px)}
.hamburger{display:none;border:0;background:rgba(255,255,255,.14);color:#fff;padding:10px 12px;border-radius:12px;font-weight:800;cursor:pointer}
@media (max-width: 720px){
  .nav-links{display:none; position:absolute; right:16px; top:56px; background:linear-gradient(90deg,var(--accent),var(--accent-2)); padding:8px; border-radius:12px; box-shadow:0 10px 24px rgba(0,0,0,.25)}
  .nav-links.open{display:flex; flex-direction:column; align-items:stretch; min-width:200px}
  .nav-link,.nav-btn{display:block; text-align:left}
  .hamburger{display:inline-block}
}

/* LAYOUT */
.container{max-width:1100px;margin:0 auto;padding:24px}
.hero{
  border-radius:18px; padding:24px 20px; text-align:center;
  background:
    radial-gradient(900px 300px at 10% 0%, rgba(124,58,237,.22), transparent 40%),
    radial-gradient(900px 300px at 90% 0%, rgba(6,182,212,.18), transparent 45%),
    linear-gradient(180deg, rgba(15,23,42,.55), transparent),
    var(--card);
  border:1px solid var(--border);
}
.hero-title{display:flex;justify-content:center;align-items:center;gap:12px;margin:0 0 8px 0;font-size:28px}
.hero-logo{inline-size:28px;block-size:28px;border-radius:8px;background:linear-gradient(135deg,var(--accent),var(--accent-2));box-shadow:0 8px 18px rgba(124,58,237,.25)}
.subtitle{color:var(--muted); margin:0}

/* forms row centered */
.row{display:flex;flex-wrap:wrap; gap:14px; margin-top:16px; justify-content:center}
.form-row{display:flex; gap:10px; align-items:center; flex-wrap:wrap}
.input, select{
  width:100%; padding:12px 12px; border-radius:12px; border:1px solid var(--border);
  background: var(--bg); color:var(--text); outline:none;
}
.input:focus, select:focus{border-color: var(--accent)}
.btn{
  appearance:none;border:1px solid var(--border); background:var(--chip); color:var(--text);
  padding:10px 14px; border-radius:10px; cursor:pointer; font-weight:600; text-decoration:none; display:inline-flex; align-items:center; gap:8px;
  transition: transform .06s ease, background .2s ease, border-color .2s ease;
}
.btn:hover{transform: translateY(-1px)}
.btn-primary{background: linear-gradient(135deg, var(--accent), var(--accent-2)); color:white; border-color:transparent}
.btn-ok{background:rgba(16,185,129,.12); border-color:rgba(16,185,129,.35); color:var(--ok)}
.btn-bad{background:rgba(239,68,68,.12); border-color:rgba(239,68,68,.35); color:var(--bad)}
.btn-ghost{background:transparent}

/* 2×2 cards grid */
.grid-2{display:grid; grid-template-columns:repeat(2, minmax(280px, 1fr)); gap:16px; margin-top:16px}
@media (max-width: 820px){ .grid-2{grid-template-columns:1fr} }
.card{background:var(--card); border:1px solid var(--border); border-radius:16px; padding:18px; box-shadow:0 10px 30px rgba(2,8,23,.25)}
.card h3{margin:0 0 6px 0; font-size:16px}
.card p{margin:0 0 12px 0; color:var(--muted); font-size:14px}

/* BLOCK LIST */
.block{background:var(--card); border:1px solid var(--border); border-radius:14px; padding:14px; margin-bottom:12px}
.block-hd{display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:8px}
.chip{background:var(--chip); border:1px solid var(--border); color:var(--text); padding:8px 12px; border-radius:999px; font-weight:600; font-size:13px}
.badge{padding:4px 8px; border-radius:999px; font-size:12px; font-weight:700; border:1px solid var(--border)}
.badge-ok{color:var(--ok); background:rgba(16,185,129,.10); border-color:rgba(16,185,129,.25)}
.badge-bad{color:var(--bad); background:rgba(239,68,68,.10); border-color:rgba(239,68,68,.25)}
.kv{display:grid; grid-template-columns: 150px 1fr; gap:6px 8px; font-size:13px}
.k{color:var(--muted); font-weight:600}
.v code{background:rgba(2,8,23,.35); padding:6px 8px; border-radius:8px; word-break: break-all; border:1px dashed var(--border); display:inline-block}
.copy{margin-left:6px; font-size:12px; padding:4px 8px}

/* Overlay */
.overlay{position:fixed; inset:0; display:none; align-items:center; justify-content:center; background:rgba(2,8,23,.55); backdrop-filter: blur(3px); z-index:99; color:white}
.spinner{width:42px;height:42px;border:4px solid rgba(255,255,255,.25); border-top-color:white; border-radius:50%; animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* Footer */
.footer{margin:22px 0 6px; text-align:center; font-size:12.5px; opacity:.9; color:var(--muted)}
.footer strong{color:var(--text)}
</style>
`;

// ---------- Footer helper ----------
function footer() {
  const year = new Date().getFullYear();
  return `<div class="footer">Developed by <strong>Dinesh Bista</strong> • © ${year}</div>`;
}

// ---------- Layout ----------
const layout = (title, body, active = "home") => `
<!DOCTYPE html>
<html lang="en" data-theme="${'light'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${htmlesc(title)}</title>
  ${cssStyles}
</head>
<body>
  <nav class="navbar">
    <div class="navwrap">
      <a class="brand-link" href="/"><div class="logo"></div><span class="brand-title">Blockchain App</span></a>
      <button class="hamburger" id="navToggle">☰</button>
      <div class="nav-links" id="navLinks">
        <a href="/" class="nav-link ${active==='home'?'active':''}">Home</a>
        <a href="/blockchain" class="nav-link ${active==='explorer'?'active':''}">Explorer</a>
        <a href="/validate" class="nav-link ${active==='validate'?'active':''}">Validate</a>
        <a href="/tamper" class="nav-link ${active==='tamper'?'active':''}">Tamper</a>
        <button id="themeBtn" class="nav-btn" title="Toggle theme">🌓 Theme</button>
      </div>
    </div>
  </nav>

  <div class="overlay" id="overlay"><div class="spinner"></div></div>

  <div class="container">
    ${body}
    ${footer()}
  </div>

  <script>
  // Theme toggle
  (function(){
    const key='ui-theme', btn=document.getElementById('themeBtn');
    const saved=localStorage.getItem(key) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    btn && btn.addEventListener('click', ()=>{
      const cur=document.documentElement.getAttribute('data-theme')||'light';
      const next=cur==='light'?'dark':'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(key, next);
    });
  })();
  // Hamburger
  (function(){
    const t=document.getElementById('navToggle');
    const l=document.getElementById('navLinks');
    if(t && l){
      t.addEventListener('click', ()=> l.classList.toggle('open'));
      l.addEventListener('click', (e)=>{ if(e.target.matches('a.nav-link')) l.classList.remove('open'); });
    }
  })();
  // Overlay on form submit
  (function(){const ov=document.getElementById('overlay'); document.addEventListener('submit', ()=>{ if(ov) ov.style.display='flex'; });})();
  // Copy buttons
  (function(){
    document.addEventListener('click', async (e)=>{
      const btn=e.target.closest('[data-copy]'); if(!btn) return;
      const text=btn.getAttribute('data-copy')||'';
      try{ await navigator.clipboard.writeText(text); btn.textContent='Copied!'; setTimeout(()=>btn.textContent='Copy',900); }
      catch(_){ btn.textContent='Error'; setTimeout(()=>btn.textContent='Copy',1000); }
    });
  })();
  // Search filter
  (function(){
    const input=document.getElementById('search'); if(!input) return;
    const list=document.getElementById('blocks');
    input.addEventListener('input', ()=>{
      const q=input.value.toLowerCase();
      for(const item of list.querySelectorAll('.block')){
        const text=item.getAttribute('data-search')||'';
        item.style.display = text.includes(q) ? '' : 'none';
      }
    });
  })();
  </script>
</body>
</html>
`;

// ---------- Pages ----------
app.get("/", (req, res) => {
  const valid = myChain.isChainValid();
  const body = `
    <section class="hero">
      <h2 class="hero-title">
        <span class="hero-logo"></span>
        <span>Blockchain Demo</span>
      </h2>
      <p class="subtitle">Mine, view, validate — plus tamper &amp; repair</p>

      <div class="row" style="margin-top:14px">
        <form class="form-row" action="/mine" method="post" style="flex:1; min-width:320px; max-width:780px">
          <input class="input" name="data" placeholder="Enter block data to mine…" required />
          <select name="difficulty" class="input" style="width:120px">
            ${[0,1,2,3,4,5,6].map(d => `<option value="${d}" ${d===myChain.difficulty?'selected':''}>Diff ${d}</option>`).join('')}
          </select>
          <button class="btn" formaction="/difficulty" formmethod="post" type="submit" title="Set difficulty">Set</button>
          <button class="btn btn-primary" type="submit">⛏️ Mine Block</button>
        </form>
      </div>

      <div class="row" style="margin-top:10px">
        <div class="chip">Blocks: <b>${myChain.chain.length}</b></div>
        <div class="chip">Difficulty: <b>${myChain.difficulty}</b></div>
        <div class="chip">Status: <b style="color:${valid ? 'var(--ok)' : 'var(--bad)'}">${valid ? 'Valid' : 'Invalid'}</b></div>
      </div>
    </section>

    <div class="grid-2">
      <!-- Row 1 -->
      <div class="card">
        <h3>Explorer</h3>
        <p>Browse all blocks, copy hashes, and filter quickly.</p>
        <a class="btn" href="/blockchain">Open Explorer</a>
      </div>
      <div class="card">
        <h3>Validate</h3>
        <p>Run a full integrity check (linking, PoW, timestamps).</p>
        <a class="btn ${valid ? 'btn-ok' : 'btn-bad'}" href="/validate">${valid ? 'Chain is Valid' : 'Chain is Invalid'}</a>
      </div>
      <!-- Row 2 -->
      <div class="card">
        <h3>Tamper (Demo)</h3>
        <p>Change a block’s data to show how integrity breaks.</p>
        <a class="btn btn-bad" href="/tamper">Open Tamper</a>
      </div>
      <div class="card">
        <h3>Repair (Demo)</h3>
        <p>Re-mine from block #1 onward to restore validity (local demo).</p>
        <a class="btn btn-ok" href="/repair">Re-mine & Repair</a>
      </div>
    </div>
  `;
  res.send(layout("Blockchain App — Home", body, "home"));
});

app.get("/blockchain", (req, res) => {
  const blocksHtml = myChain.chain.map((b) => {
    const dataShown = typeof b.data === "string" ? b.data : JSON.stringify(b.data);
    const searchBlob = `${b.index} ${fmtNepal(b.timestamp)} ${b.hash} ${b.previousHash} ${dataShown}`.toLowerCase();
    const isGenesis = b.index === 0;
    const powOK = isGenesis ? true : String(b.hash).startsWith("0".repeat(myChain.difficulty));
    const badge = isGenesis ? 'Genesis' : (powOK ? 'Meets PoW' : 'PoW Mismatch');
    const badgeCls = isGenesis ? 'badge-ok' : (powOK ? 'badge-ok' : 'badge-bad');

    return `
      <div class="block" data-search="${htmlesc(searchBlob)}">
        <div class="block-hd">
          <div style="display:flex;align-items:center;gap:8px">
            <div class="chip">#${b.index}</div>
            <div class="chip">${htmlesc(fmtNepal(b.timestamp))}</div>
          </div>
          <span class="badge ${badgeCls}">${badge}</span>
        </div>
        <div class="kv">
          <div class="k">Data</div><div class="v"><code>${htmlesc(dataShown)}</code></div>
          <div class="k">Hash</div><div class="v"><code>${htmlesc(b.hash)}</code><button class="btn copy" type="button" data-copy="${htmlesc(b.hash)}">Copy</button></div>
          <div class="k">Previous Hash</div><div class="v"><code>${htmlesc(b.previousHash)}</code><button class="btn copy" type="button" data-copy="${htmlesc(b.previousHash)}">Copy</button></div>
          <div class="k">Nonce</div><div class="v"><code>${b.nonce}</code></div>
        </div>
      </div>`;
  }).join("");

  const nowNepal = fmtNepal(Date.now());
  const body = `
    <section class="hero">
      <h2 class="hero-title"><span class="hero-logo"></span><span>Explorer</span></h2>
      <p class="subtitle">As of ${htmlesc(nowNepal)}</p>
      <div class="row" style="margin-top:10px">
        <input id="search" class="input" style="max-width:720px" placeholder="Search by index, hash, previous hash, timestamp, or data…" />
        <a class="btn" href="/">← Back</a>
      </div>
    </section>
    <div id="blocks" style="margin-top:12px">${blocksHtml}</div>
  `;
  res.send(layout("Explorer — Blockchain", body, "explorer"));
});

app.get("/validate", (req, res) => {
  const valid = myChain.isChainValid();
  const body = `
    <section class="hero">
      <h2 class="hero-title"><span class="hero-logo"></span><span>Validation</span></h2>
      <p class="subtitle">Full integrity verification (hash, PoW, links, timestamps)</p>
      <div class="row">
        <div class="chip">Blocks: <b>${myChain.chain.length}</b></div>
        <div class="chip">Difficulty: <b>${myChain.difficulty}</b></div>
        <div class="chip">Status: <b style="color:${valid ? 'var(--ok)' : 'var(--bad)'}">${valid ? 'Valid' : 'Invalid'}</b></div>
      </div>
      <div class="row">
        <a class="btn ${valid ? 'btn-ok' : 'btn-bad'}" href="/blockchain">Open Explorer</a>
        <a class="btn" href="/">Back Home</a>
      </div>
    </section>
  `;
  res.send(layout("Validate — Blockchain", body, "validate"));
});

app.get("/tamper", (req, res) => {
  const options = myChain.chain.map((b) =>
    `<option value="${b.index}">#${b.index} — ${htmlesc(fmtNepal(b.timestamp))}</option>`
  ).join("");
  const body = `
    <section class="hero">
      <h2 class="hero-title"><span class="hero-logo"></span><span>Tamper (Demo)</span></h2>
      <p class="subtitle">Change the data of a chosen block (no re-mining) to demonstrate invalidation.</p>
      <form action="/tamper" method="post" class="row" style="margin-top:12px">
        <select name="index" class="input" style="max-width:220px">${options}</select>
        <input class="input" name="newData" placeholder="New (tampered) data…" required style="flex:1;min-width:240px;max-width:520px" />
        <button class="btn btn-bad" type="submit">🚨 Tamper</button>
        <a href="/repair" class="btn btn-ok" title="Re-mine from block #1 onward">🛠️ Repair</a>
      </form>
      <div class="row" style="margin-top:10px">
        <a class="btn" href="/">Back Home</a>
        <a class="btn" href="/validate">Run Validate</a>
        <a class="btn" href="/blockchain">Open Explorer</a>
      </div>
    </section>
  `;
  res.send(layout("Tamper — Demo", body, "tamper"));
});

// ---------- Actions ----------
app.post("/mine", (req, res) => {
  const data = req.body.data || "Default Transaction";
  const tsNumeric = Date.now();
  const newBlock = new Block(myChain.chain.length, tsNumeric, data);
  myChain.addBlock(newBlock);

  // Success page with block details
  const b = newBlock;
  const isGenesis = b.index === 0;
  const powOK = isGenesis ? true : String(b.hash).startsWith("0".repeat(myChain.difficulty));
  const badge = isGenesis ? 'Genesis' : (powOK ? 'Meets PoW' : 'PoW Mismatch');
  const badgeCls = isGenesis ? 'badge-ok' : (powOK ? 'badge-ok' : 'badge-bad');
  const dataShown = typeof b.data === "string" ? b.data : JSON.stringify(b.data);

  const body = `
    <section class="hero">
      <h2 class="hero-title"><span class="hero-logo"></span><span>✅ Block Mined Successfully</span></h2>
      <p class="subtitle">Your new block has been added to the chain.</p>
    </section>

    <div class="block" style="margin-top:14px">
      <div class="block-hd">
        <div style="display:flex;align-items:center;gap:8px">
          <div class="chip">#${b.index}</div>
          <div class="chip">${htmlesc(fmtNepal(b.timestamp))}</div>
        </div>
        <span class="badge ${badgeCls}">${badge}</span>
      </div>
      <div class="kv">
        <div class="k">Data</div><div class="v"><code>${htmlesc(dataShown)}</code></div>
        <div class="k">Hash</div><div class="v"><code>${htmlesc(b.hash)}</code><button class="btn copy" type="button" data-copy="${htmlesc(b.hash)}">Copy</button></div>
        <div class="k">Previous Hash</div><div class="v"><code>${htmlesc(b.previousHash)}</code><button class="btn copy" type="button" data-copy="${htmlesc(b.previousHash)}">Copy</button></div>
        <div class="k">Nonce</div><div class="v"><code>${b.nonce}</code></div>
      </div>
    </div>

    <div class="row" style="margin-top:14px">
      <a class="btn" href="/">← Back Home</a>
      <a class="btn" href="/blockchain">Open Explorer</a>
      <a class="btn" href="/validate">Run Validate</a>
    </div>
  `;
  res.send(layout("Block Mined — Details", body, "explorer"));
});

app.post("/tamper", (req, res) => {
  const idx = parseInt(req.body.index, 10);
  const newData = req.body.newData || "tampered";
  if (Number.isNaN(idx) || idx < 0 || idx >= myChain.chain.length) {
    return res.send(layout("Error",
      `<div class="card"><h3>Invalid index</h3><p>Please go back and choose a valid block.</p><a class="btn" href="/tamper">← Back</a></div>`,
      "tamper"));
  }
  myChain.chain[idx].data = newData;
  myChain.chain[idx].hash = myChain.chain[idx].calculateHash(); // no re-mine (demo)
  res.redirect("/validate");
});

app.get("/repair", (req, res) => {
  if (typeof myChain.repairChain === "function") myChain.repairChain();
  res.redirect("/validate");
});

app.post("/difficulty", (req, res) => {
  const d = parseInt(req.body.difficulty, 10);
  if (!Number.isInteger(d) || d < 0 || d > 6) {
    return res.send(layout("Difficulty",
      `<div class="card"><h3>Invalid difficulty</h3><p>Choose an integer 0–6.</p><a class="btn" href="/">← Back</a></div>`,
      "home"));
  }
  myChain.difficulty = d;
  res.redirect("/");
});

// ---------- Start ----------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 UI server running at http://localhost:${PORT}`));
