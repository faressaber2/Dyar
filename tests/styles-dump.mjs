import puppeteer from 'puppeteer-core';
const screen = process.argv[2] || 'tourist';
const url = process.argv[3] || 'https://dyarapp.vercel.app/';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => {
  localStorage.clear();
  localStorage.setItem('fares_current_user', JSON.stringify({ phone: '01012345678', isAdmin: false }));
  localStorage.setItem('fares_broker_profile', JSON.stringify({ name: 'فارس', phone: '01012345678', linkedPhone: '01012345678', accountType: 'مالك', photo: '' }));
  localStorage.setItem('diar_push_ask_n', '3');
});
await p.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 3000));
await p.evaluate((s) => { try { window.go(s); } catch (e) {} }, screen);
await new Promise((r) => setTimeout(r, 2000));
const out = await p.evaluate((s) => {
  const root = document.getElementById('s-' + s);
  if (!root) return { missing: true };
  const F = ['display','position','width','height','gridTemplateColumns','gap','rowGap','columnGap','padding','margin','fontFamily','fontSize','fontWeight','lineHeight','color','textAlign','background','backgroundColor','backgroundImage','border','borderRadius','boxShadow','flexDirection','alignItems','justifyContent','minWidth','maxWidth','letterSpacing','opacity','overflow','transition','cursor'];
  const walk = (el, depth) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const st = {};
    for (const f of F) { const v = cs[f]; if (v && v !== 'none' && v !== 'normal' && v !== 'auto' && v !== '0px') st[f] = v; }
    return {
      d: depth, tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 60), id: el.id || undefined,
      rect: [Math.round(r.width), Math.round(r.height)],
      text: el.children.length === 0 ? (el.textContent || '').trim().slice(0, 60) : undefined,
      st,
      kids: [...el.children].map((c) => walk(c, depth + 1)),
    };
  };
  return walk(root, 0);
}, screen);
console.log(JSON.stringify(out, null, 1));
await b.close();
