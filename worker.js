// =============================================================================
// ONE GAMES Platform - Cloudflare Worker
// Zero-budget gaming platform running on Cloudflare Workers + KV
// =============================================================================

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const CSP_HEADER = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self';";

function jsonResponse(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS, ...(headers || {}) },
  });
}

function htmlResponse(html, status) {
  return new Response(html, {
    status: status || 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...CORS_HEADERS },
  });
}

// =============================================================================
// HTML Templates
// =============================================================================

const HTML_TEMPLATES = {};

HTML_TEMPLATES.index = function() {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Break Out Of Your Imagination</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{--primary:#1a1a2e;--secondary:#16213e;--accent:#e94560;--light:#f0f0f0;--muted:#636e72}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--primary);color:var(--light);min-height:100vh}
  header{background:var(--secondary);padding:1rem 2rem;position:sticky;top:0;z-index:100}
  .hc{max-width:1200px;margin:0 auto;display:flex;justify-content:space-between;align-items:center}
  .logo{font-size:1.5rem;font-weight:bold;letter-spacing:1px}
  .nav a{margin-left:1.5rem;color:var(--light);text-decoration:none}
  .hero{background:var(--secondary);padding:3rem 2rem;text-align:center}
  .hero h1{font-size:2.5rem;margin-bottom:0.5rem}
  .hero p{color:var(--muted);font-size:1.1rem;max-width:600px;margin:0 auto}
  .section{padding:2rem;max-width:1200px;margin:0 auto}
  .section-title{font-size:1.5rem;margin-bottom:1rem;border-bottom:1px solid #333;padding-bottom:0.5rem}
  .game-grid{display:grid;gap:1.5rem}
  @media(min-width:600px){.game-grid{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}}
  @media(min-width:1000px){.game-grid{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}}
  .game-card{background:var(--secondary);border-radius:8px;overflow:hidden;transition:transform .2s}
  .game-card:hover{transform:translateY(-4px)}
  .game-card img{width:100%;height:150px;object-fit:cover;background:#333}
  .card-body{padding:1rem}
  .card-body h3{font-size:1rem;margin-bottom:.25rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .card-body p{font-size:.75rem;color:var(--muted);line-height:1.4;height:2.8em;overflow:hidden}
  .tags{font-size:.65rem;color:var(--muted);margin-top:.5rem}
  .search-box{position:relative;margin:1rem 0}
  .search-box input{width:100%;padding:.75rem 1rem .75rem 2.5rem;background:var(--secondary);border:none;border-radius:20px;color:var(--light)}
  footer{background:var(--secondary);padding:1.5rem 2rem;text-align:center;color:var(--muted);font-size:.85rem}
</style></head>
<body>
<header><div class="hc"><div class="logo">ONE GAMES</div><nav class="nav"><a href="/">Home</a><a href="/dev/register">Developer</a></nav></div></header>
<section class="hero"><h1>BREAK OUT OF YOUR IMAGINATION</h1><p>The platform for independent game developers and players.</p></section>
<section class="section"><h2 class="section-title">Featured Games</h2><div class="game-grid" id="featured-grid"></div></section>
<section class="section"><h2 class="section-title">Recently Published</h2><div class="game-grid" id="recent-grid"></div></section>
<section class="section"><h2 class="section-title">Search</h2><div class="search-box"><input type="text" id="search-input" placeholder="Search games..."></div></section>
<footer><p>ONE GAMES &copy; 2024 <a href="#" style="color:var(--accent)">BREAK OUT OF YOUR IMAGINATION</a></p></footer>
<script>
async function loadGames(){try{const r=await fetch('/api/games');const d=await r.json();const f=document.getElementById('featured-grid');const r2=document.getElementById('recent-grid');f.innerHTML='';r2.innerHTML='';const games=d.games||[];games.slice(0,3).forEach(g=>{const c=document.createElement('div');c.className='game-card';c.innerHTML='<div class="card-body"><h3>'+(g.description||'Game')+'</h3><p>'+new Date(g.uploaded_at).toLocaleDateString()+'</p><div class="tags">Views: '+(g.view_count||0)+'</div></div>';f.appendChild(c)});games.slice(3,8).forEach(g=>{const c=document.createElement('div');c.className='game-card';c.innerHTML='<div class="card-body"><h3>'+(g.description||'Game')+'</h3><p>'+new Date(g.uploaded_at).toLocaleDateString()+'</p><div class="tags">Views: '+(g.view_count||0)+'</div></div>';r2.appendChild(c)})}catch(e){console.error(e)}}
loadGames();
</script>
</body></html>`;
};

HTML_TEMPLATES.devRegister = function() {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Developer Registration</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{--primary:#1a1a2e;--secondary:#16213e;--accent:#e94560;--light:#f0f0f0}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--primary);color:var(--light);min-height:100vh;display:flex;align-items:center;justify-content:center}
  .card{background:var(--secondary);padding:2rem 3rem;border-radius:8px;width:100%;max-width:400px}
  h2{margin-bottom:1rem;color:var(--accent)}
  .group{margin-bottom:1rem}
  .group label{display:block;margin-bottom:.5rem;color:var(--light)}
  .group input{width:100%;padding:.75rem;background:var(--primary);border:1px solid #333;border-radius:4px;color:var(--light)}
  .btn{width:100%;padding:.75rem;background:var(--accent);color:var(--primary);border:none;border-radius:4px;font-weight:bold;cursor:pointer;margin-top:1rem}
  .btn:hover{background:#ff6b7f}
  .msg{margin-bottom:1rem;padding:.5rem;border-radius:4px}
  .error{color:#ff6b7f;background:rgba(255,107,111,.1)}
</style></head><body>
<div class="card"><h2>Developer Registration</h2><div id="msg"></div><form id="regForm">
<div class="group"><label>Username</label><input type="text" name="username" required></div>
<div class="group"><label>Email</label><input type="email" name="email" required></div>
<button type="submit" class="btn">Create Account</button></form></div>
<script>
document.getElementById('regForm').onsubmit=async(e)=>{
e.preventDefault();const fd=new FormData(e.target);const r=await fetch('/dev/register',{method:'POST',body:fd});const d=await r.text();
const msg=document.getElementById('msg');msg.className='msg '+(!r.ok?'error':'success');msg.textContent=d;
if(r.ok)setTimeout(()=>location.href='/dev/login',1000);
}
</script></body></html>`;
};

HTML_TEMPLATES.devLogin = function() {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Developer Login</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{--primary:#1a1a2e;--secondary:#16213e;--accent:#e94560;--light:#f0f0f0}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--primary);color:var(--light);min-height:100vh;display:flex;align-items:center;justify-content:center}
  .card{background:var(--secondary);padding:2rem 3rem;border-radius:8px;width:100%;max-width:400px}
  h2{margin-bottom:1rem;color:var(--accent)}
  .group{margin-bottom:1rem}
  .group label{display:block;margin-bottom:.5rem;color:var(--light)}
  .group input{width:100%;padding:.75rem;background:var(--primary);border:1px solid #333;border-radius:4px;color:var(--light)}
  .btn{width:100%;padding:.75rem;background:var(--accent);color:var(--primary);border:none;border-radius:4px;font-weight:bold;cursor:pointer;margin-top:1rem}
  .btn:hover{background:#ff6b7f}
  .msg{margin-bottom:1rem;padding:.5rem;border-radius:4px}
  .error{color:#ff6b7f;background:rgba(255,107,111,.1)}
</style></head><body>
<div class="card"><h2>Developer Login</h2><div id="msg"></div><form id="loginForm">
<div class="group"><label>Username</label><input type="text" name="username" required></div>
<button type="submit" class="btn">Login</button></form></div>
<script>
document.getElementById('loginForm').onsubmit=async(e)=>{
e.preventDefault();const fd=new FormData(e.target);const r=await fetch('/dev/login',{method:'POST',body:fd});const d=await r.text();
const msg=document.getElementById('msg');msg.className='msg '+(!r.ok?'error':'success');msg.textContent=d;
if(r.ok)setTimeout(()=>location.href='/dev/dashboard',1000);
}
</script></body></html>`;
};

HTML_TEMPLATES.devDashboard = function() {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Developer Dashboard</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{--primary:#1a1a2e;--secondary:#16213e;--accent:#e94560;--light:#f0f0f0;--muted:#636e72}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--primary);color:var(--light);min-height:100vh;padding:2rem}
  .card{background:var(--secondary);padding:1.5rem;border-radius:8px;margin-bottom:1.5rem}
  h2{color:var(--accent);margin-bottom:1rem}
  .nav a{color:var(--accent);text-decoration:none;margin-right:1rem}
  .game-list{display:grid;gap:1rem}
  @media(min-width:600px){.game-list{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}}
  .game-item{padding:.5rem;border-radius:4px;background:var(--primary)}
  .upload-btn{background:var(--accent);color:var(--primary);border:none;padding:.75rem 1.5rem;border-radius:4px;font-weight:bold;cursor:pointer}
  .upload-btn:hover{background:#ff6b7f}
</style></head><body>
<div class="card"><h2>Developer Dashboard</h2><div class="nav"><a href="/">Home</a> | <a href="/dev/logout">Logout</a></div>
<p>Welcome back, <strong id="user">Developer</strong></p>
<p>Games uploaded: <span id="count">Loading...</span></p>
<div class="game-list" id="games"></div></div>
<div class="card"><h3>Upload New Game</h3><p>Upload an HTML game to publish on ONE GAMES.</p><button class="upload-btn" onclick="location.href='/game/upload'">Upload Game</button></div>
<script>
fetch('/api/games').then(r=>r.json()).then(d=>{const g=d.games||[];document.getElementById('count').textContent=g.length;
const list=document.getElementById('games');list.innerHTML='';g.forEach(x=>{const item=document.createElement('div');item.className='game-item';item.textContent=x.description||'Game';list.appendChild(item)})}).catch(()=>{})
</script></body></html>`;
};

HTML_TEMPLATES.gameUpload = function() {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Upload Game</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{--primary:#1a1a2e;--secondary:#16213e;--accent:#e94560;--light:#f0f0f0}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--primary);color:var(--light);min-height:100vh;padding:2rem}
  .card{background:var(--secondary);padding:2rem;border-radius:8px;width:100%;max-width:500px}
  h2{color:var(--accent);margin-bottom:1rem}
  .group{margin-bottom:1rem}
  .group label{display:block;margin-bottom:.5rem;color:var(--light)}
  .group input,.group textarea{width:100%;padding:.75rem;background:var(--primary);border:1px solid #333;border-radius:4px;color:var(--light)}
  .group textarea{min-height:100px;resize:vertical}
  .btn{width:100%;padding:.75rem;background:var(--accent);color:var(--primary);border:none;border-radius:4px;font-weight:bold;cursor:pointer;margin-top:.5rem}
  .btn:hover{background:#ff6b7f}
  .msg{margin-bottom:1rem;padding:.5rem;border-radius:4px}
</style></head><body>
<div class="card"><h2>Upload HTML Game</h2><div id="msg"></div><form id="uploadForm" enctype="multipart/form-data">
<div class="group"><label>HTML Game File</label><input type="file" name="game_file" accept=".html" required></div>
<div class="group"><label>Description</label><textarea name="description" placeholder="Brief description of your game..."></textarea></div>
<div class="group"><label>Thumbnail (optional)</label><input type="text" name="thumbnail" placeholder="Optional thumbnail description"></div>
<button type="submit" class="btn">Upload and Publish</button></form></div>
<script>
document.getElementById('uploadForm').onsubmit=async(e)=>{
e.preventDefault();const fd=new FormData(e.target);const r=await fetch('/game/upload',{method:'POST',body:fd});const d=await r.text();
const msg=document.getElementById('msg');msg.className='msg '+(!r.ok?'error':'success');msg.textContent=d;
if(r.ok)e.target.reset()
}
</script></body></html>`;
};

HTML_TEMPLATES.gameDetail = function(game) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Game Details</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  :root{--primary:#1a1a2e;--secondary:#16213e;--accent:#e94560;--light:#f0f0f0;--muted:#636e72}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--primary);color:var(--light);min-height:100vh;padding:2rem}
  .container{max-width:800px;margin:0 auto}
  .header{background:var(--secondary);padding:1.5rem;border-radius:8px;margin-bottom:1.5rem}
  h1{color:var(--accent)}
  .meta{color:var(--muted);font-size:.9rem;margin-top:.5rem}
  .desc{color:var(--light);margin:1rem 0;line-height:1.6}
  .status{padding:.25rem .5rem;border-radius:4px;font-size:.75rem;text-transform:uppercase}
  .pub{background:rgba(0,230,118,.2);color:#00e676}
  .draft{background:rgba(255,203,0,.2);color:#ffcb00}
  .back{color:var(--accent);text-decoration:none;display:inline-block;margin-bottom:1rem}
</style></head><body>
<div class="container"><a href="/" class="back">&larr; Back to ONE GAMES</a>
<div class="header"><h1>${game.description||'Game'}</h1><div class="meta">ID: ${game.game_id} | Status: <span class="status ${game.status}">${game.status}</span> | Views: ${game.view_count||0}</div><div class="desc">${game.description||'No description'}</div></div>
${game.status==='published'?`<a href="/game/play/${game.game_id}" style="background:var(--accent);color:var(--primary);padding:.75rem 1.5rem;border-radius:4px;text-decoration:none;font-weight:bold">Play Game</a>`:''}
</div></body></html>`;
};

HTML_TEMPLATES.gamePlayer = function(gameId) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>ONE GAMES - Play Game</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#000;color:#fff;min-height:100vh}
  .wrapper{max-width:100%;height:calc(100vh-4rem)}
  iframe{width:100%;height:100%;border:none}
  .title{color:#e94560;text-align:center;padding:1rem}
  .error{text-align:center;padding:5rem;color:#636e72}
  .error h2{color:#e94560;margin-bottom:1rem}
</style></head><body>
<div class="wrapper"><div class="title" id="title">Loading game...</div>
<iframe class="game-iframe" id="frame" sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups-to-escape-sandbox" onload="document.getElementById('title').style.height='calc(100vh - 4rem)'" onerror="showError()"></iframe></div>
<div class="error" id="err" style="display:none"><h2>Game Not Found</h2><p>This game is not available or has been removed.</p><button onclick="location.href='/'">Back to Home</button></div>
<script>
const gid='${gameId}';
fetch('/api/game/'+gid).then(r=>r.json()).then(d=>{
  if(d.game_id){document.getElementById('title').textContent=d.description||'Game';document.getElementById('frame').src='/game/play/'+gid+'?embed=1'}else{showError()}
}).catch(showError)
function showError(){document.getElementById('err').style.display='block';document.querySelector('.wrapper').style.display='none'}
</script></body></html>`;
};

// =============================================================================
// Data Helpers (KV-backed)
// =============================================================================

async function getKV(namespace, key) {
  try {
    const val = await namespace.get(key);
    return val ? JSON.parse(val) : null;
  } catch (e) { return null; }
}

async function setKV(namespace, key, value) {
  await namespace.put(key, JSON.stringify(value));
}

async function deleteKV(namespace, key) {
  await namespace.delete(key);
}

async function listKV(namespace, prefix) {
  const result = await namespace.list({ prefix: prefix });
  return result.keys || [];
}

// =============================================================================
// Request Handler
// =============================================================================

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // CORS preflight
  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    // ===== API: List Games =====
    if (path === '/api/games' && method === 'GET') {
      const keys = await listKV(ONEGAMES_KV, 'game:');
      const games = [];
      for (const k of keys) {
        const g = await getKV(ONEGAMES_KV, k.name);
        if (g && g.status === 'published') {
          games.push({
            game_id: g.game_id,
            filename: g.filename,
            description: g.description,
            uploaded_at: g.uploaded_at,
            view_count: g.view_count || 0,
          });
        }
      }
      games.sort((a, b) => (b.uploaded_at || '') - (a.uploaded_at || ''));
      return jsonResponse({ games });
    }

    // ===== API: Game Detail =====
    const gameMatch = path.match(/^\/api\/game\/([^/]+)$/);
    if (gameMatch && method === 'GET') {
      const g = await getKV(ONEGAMES_KV, `game:${gameMatch[1]}`);
      if (!g) return jsonResponse({ error: 'Not found' }, 404);
      g.view_count = (g.view_count || 0) + 1;
      await setKV(ONEGAMES_KV, `game:${g.game_id}`, g);
      return jsonResponse(g);
    }

    // ===== Homepage =====
    if (path === '/' && method === 'GET') {
      return htmlResponse(HTML_TEMPLATES.index());
    }

    // ===== Developer Registration =====
    if (path === '/dev/register' && method === 'GET') {
      return htmlResponse(HTML_TEMPLATES.devRegister());
    }
    if (path === '/dev/register' && method === 'POST') {
      const form = await request.formData();
      const username = form.get('username');
      const email = form.get('email');
      if (!username || !email) return jsonResponse({ error: 'Username and email required' }, 400);
      
      const devsKeys = await listKV(ONEGAMES_KV, 'dev:');
      for (const k of devsKeys) {
        const d = await getKV(ONEGAMES_KV, k.name);
        if (d && d.username === username) {
          return jsonResponse({ error: 'Username already taken' }, 400);
        }
      }
      
      const devId = 'dev_' + crypto.randomUUID().slice(0, 12);
      const dev = {
        dev_id: devId, username, email,
        created_at: new Date().toISOString(),
        games: [], is_active: true,
      };
      await setKV(ONEGAMES_KV, `dev:${devId}`, dev);
      await setKV(ONEGAMES_KV, `dev:byUsername:${username}`, devId);
      return jsonResponse({ message: 'Welcome, '+username+'! Your developer account is ready.', dev_id: devId });
    }

    // ===== Developer Login =====
    if (path === '/dev/login' && method === 'POST') {
      const form = await request.formData();
      const username = form.get('username');
      const devId = await getKV(ONEGAMES_KV, `dev:byUsername:${username}`);
      if (!devId) return jsonResponse({ error: 'Invalid username' }, 401);
      const dev = await getKV(ONEGAMES_KV, `dev:${devId}`);
      if (!dev || !dev.is_active) return jsonResponse({ error: 'Account not active' }, 401);
      return jsonResponse({ message: 'Welcome back, '+username+'!', dev_id: dev.dev_id });
    }

    // ===== Developer Logout =====
    if (path === '/dev/logout' && method === 'GET') {
      return new Response(null, { status: 302, headers: { Location: '/', ...CORS_HEADERS } });
    }

    // ===== Developer Dashboard =====
    if (path === '/dev/dashboard' && method === 'GET') {
      return htmlResponse(HTML_TEMPLATES.devDashboard());
    }

    // ===== Game Upload =====
    if (path === '/game/upload' && method === 'GET') {
      return htmlResponse(HTML_TEMPLATES.gameUpload());
    }
    if (path === '/game/upload' && method === 'POST') {
      const form = await request.formData();
      const file = form.get('game_file');
      const description = form.get('description') || '';
      const thumbnail = form.get('thumbnail') || '';
      
      if (!file) return jsonResponse({ error: 'No file part' }, 400);
      if (!file.name || !file.name.endsWith('.html')) {
        return jsonResponse({ error: 'Only .html files are allowed' }, 400);
      }
      
      const fileData = await file.arrayBuffer();
      const fileHash = await crypto.subtle.digest('SHA-256', fileData);
      const hashHex = Array.from(new Uint8Array(fileHash)).map(b => b.toString(16).padStart(2, '0')).join('');
      
      const gameId = 'game_' + crypto.randomUUID().slice(0, 12);
      const safeName = file.name.replace(/[^\w\.-]/g, '_');
      const finalFilename = crypto.randomUUID().slice(0,8) + '_' + safeName;
      
      // Store game file
      await GAME_FILES_KV.put('gamefile:' + finalFilename, fileData);
      
      // Store game metadata
      const gameMeta = {
        game_id: gameId, filename: finalFilename, original_filename: file.name,
        description: description || 'HTML game uploaded on '+new Date().toISOString(),
        thumbnail, uploaded_at: new Date().toISOString(),
        file_hash: hashHex, file_size: fileData.byteLength,
        status: 'draft', visibility: 'public',
        dev_id: 'anonymous',
      };
      await setKV(ONEGAMES_KV, 'game:' + gameId, gameMeta);
      
      return jsonResponse({ message: 'Game uploaded successfully! ID: '+gameId, game_id: gameId });
    }

    // ===== Game Detail Page =====
    const detailMatch = path.match(/^\/game\/([^/]+)$/);
    if (detailMatch && method === 'GET') {
      const g = await getKV(ONEGAMES_KV, 'game:' + detailMatch[1]);
      if (!g) return new Response('Game not found', { status: 404 });
      return htmlResponse(HTML_TEMPLATES.gameDetail(g));
    }

    // ===== Game Player =====
    const playMatch = path.match(/^\/game\/play\/([^/]+)$/);
    if (playMatch && method === 'GET') {
      const g = await getKV(ONEGAMES_KV, 'game:' + playMatch[1]);
      if (!g) return new Response('Game not found', { status: 404 });
      if (g.status !== 'published') return new Response('Game not published', { status: 403 });
      return htmlResponse(HTML_TEMPLATES.gamePlayer(g.game_id));
    }

    // ===== Serve Game File =====
    const fileMatch = path.match(/^\/gamefile\/([^/]+)$/);
    if (fileMatch && method === 'GET') {
      const fileData = await GAME_FILES_KV.get('gamefile:' + fileMatch[1]);
      if (!fileData) return new Response('Game file not found', { status: 404 });
      return new Response(fileData, {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
      });
    }

    // ===== Publish Game =====
    const pubMatch = path.match(/^\/api\/game\/([^/]+)\/publish$/);
    if (pubMatch && method === 'POST') {
      const id = pubMatch[1];
      const g = await getKV(ONEGAMES_KV, 'game:' + id);
      if (!g) return jsonResponse({ error: 'Not found' }, 404);
      g.status = 'published';
      await setKV(ONEGAMES_KV, 'game:' + id, g);
      return jsonResponse({ message: 'Game published', game_id: id, status: 'published' });
    }

    // ===== Unpublish Game =====
    const unpubMatch = path.match(/^\/api\/game\/([^/]+)\/unpublish$/);
    if (unpubMatch && method === 'POST') {
      const id = unpubMatch[1];
      const g = await getKV(ONEGAMES_KV, 'game:' + id);
      if (!g) return jsonResponse({ error: 'Not found' }, 404);
      g.status = 'draft';
      await setKV(ONEGAMES_KV, 'game:' + id, g);
      return jsonResponse({ message: 'Game unpublished', game_id: id, status: 'draft' });
    }

    // ===== 404 =====
    return new Response('Not found', { status: 404 });

  } catch (err) {
    return jsonResponse({ error: 'Internal server error: ' + String(err.message) }, 500);
  }
}