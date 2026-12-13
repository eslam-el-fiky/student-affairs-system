const css = `*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;background:#f4f7fb;color:#172033}header{height:72px;background:#153b66;color:white;display:flex;align-items:center;justify-content:space-between;padding:0 5%}header a{color:white;text-decoration:none;margin-left:16px}.hero{min-height:520px;display:grid;grid-template-columns:1.1fr .9fr;align-items:center;padding:40px 5%;gap:40px;background:linear-gradient(135deg,#eef6ff,#fff)}.hero h1{font-size:52px;margin:0 0 16px}.hero p{font-size:18px;line-height:1.7;color:#526174}.art{background:#dceaf7;border-radius:28px;height:390px;display:grid;place-items:center}.art svg{width:88%;height:88%}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:32px}.card{background:white;border-radius:16px;padding:22px;box-shadow:0 10px 30px #1e35551a}.card h3{margin:0 0 12px}.btn{display:inline-block;background:#1f6fb2;color:white;border-radius:8px;padding:12px 18px;text-decoration:none;border:0;font-weight:bold}.panel{max-width:1100px;margin:auto;padding:30px 5%}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.stat{background:white;padding:18px;border-radius:12px}.stat strong{display:block;font-size:28px;color:#1f6fb2}table{width:100%;border-collapse:collapse;background:white}th,td{padding:12px;border-bottom:1px solid #e7edf5;text-align:left}@media(max-width:800px){.hero{grid-template-columns:1fr}.hero h1{font-size:38px}.grid,.stats{grid-template-columns:1fr}.art{height:300px}}`;

function page(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="Student affairs dashboard for grades, schedules, fees and requests."><meta property="og:title" content="Student Affairs System"><meta property="og:description" content="University student affairs management dashboard."><meta property="og:type" content="website"><meta property="og:url" content="https://student-affairs-eslam.vercel.app">  <meta property="og:image" content="https://student-affairs-eslam.vercel.app/og.png"><style>${css}</style></head><body><header><a href="/"><strong>Student Affairs</strong></a><nav><a href="/dashboard">Dashboard</a><a href="/login">Login</a></nav></header>${body}</body></html>`;
}

module.exports = async function handler(request, response) {
  const url = new URL(request.url || '/', 'https://student-affairs-eslam.vercel.app');
  if (url.pathname === '/og.svg') {
    const fs = require('fs');
    const path = require('path');
    response.setHeader('Content-Type', 'image/svg+xml');
    return response.status(200).send(fs.readFileSync(path.join(__dirname, '../public/og.svg')));
  }
  if (url.pathname === '/og.png') {
    const fs = require('fs');
    const path = require('path');
    response.setHeader('Content-Type', 'image/png');
    return response.status(200).send(fs.readFileSync(path.join(__dirname, '../public/og.png')));
  }
  if (url.pathname === '/health') return response.status(200).json({ status: 'ok', mode: 'demo', database: 'independent' });
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (url.pathname === '/login') return response.status(200).send(page('Login - Student Affairs', `<main class="panel"><div class="card" style="max-width420px;margin:60px auto"><h1>Student Affairs Login</h1><p>Demo account: <strong>student / demo123</strong></p><form action="/dashboard" method="get"><label>Username</label><input name="username" style="width:100%;padding:12px;margin:8px 0 16px" value="student"><label>Password</label><input name="password" type="password" style="width:100%;padding:12px;margin:8px 0 16px" value="demo123"><button class="btn" type="submit">Sign in</button></form></div></main>`));
  if (url.pathname === '/dashboard') {
    const stats = [['GPA','3.42'],['Lectures','4 today'],['Fees','EGP 8,500'],['Requests','2 active']].map(m => `<div class="stat"><strong>${m[1]}</strong>${m[0]}</div>`).join('');
    const rows = [['Advanced Databases','A','4.0'],['Software Engineering','A-','3.7'],['Artificial Intelligence','B+','3.3']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
    return response.status(200).send(page('Student Dashboard', `<main class="panel"><h1>Student Dashboard</h1><div class="stats">${stats}</div><div class="card" style="margin-top:24px"><h2>Latest Grades</h2><table><thead><tr><th>Course</th><th>Grade</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table></div></main>`));
  }
  const modules = [['Courses &amp; Grades','Enrollment, grade entry and GPA'],['Class Schedule','Lectures and room locations'],['Fees','Tuition and payment balances'],['Requests','Certificates and document tracking'],['Reports','Academic and faculty reports'],['Student Records','Profiles and university records']];
  const cards = modules.map(m => `<div class="card"><h3>${m[0]}</h3><p>${m[1]}</p></div>`).join('');
  const art = `<svg viewBox="0 0 420 300" role="img" aria-label="University student dashboard"><rect width="420" height="300" rx="24" fill="#e8f1f8"/><rect x="60" y="55" width="300" height="190" rx="18" fill="#fff"/><rect x="85" y="80" width="250" height="28" rx="8" fill="#1f6fb2"/><rect x="85" y="125" width="70" height="90" rx="10" fill="#b6d7ec"/><rect x="170" y="125" width="165" height="18" rx="8" fill="#d9e4ee"/><rect x="170" y="155" width="165" height="18" rx="8" fill="#d9e4ee"/><rect x="170" y="185" width="120" height="18" rx="8" fill="#d9e4ee"/><circle cx="210" cy="28" r="18" fill="#f4c86a"/></svg>`;
  return response.status(200).send(page('Student Affairs System', `<main class="hero"><div><h1>One place for every student service.</h1><p>Manage grades, schedules, fees, requests and academic records with a role-based student portal.</p><a class="btn" href="/dashboard">Open demo dashboard</a></div><div class="art">${art}</div></main><main><div class="panel"><h2>System modules</h2><div class="grid">${cards}</div></div></main>`));
};
