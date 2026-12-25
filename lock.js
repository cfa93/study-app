'use strict';
/* Opens the locked app. The password is typed once; only the key made from it is kept, on this phone. */
(async () => {
  const K = 'ctdmv.key', app = document.getElementById('app'), b64 = a => btoa(String.fromCharCode(...a)), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  let data; try { const r = await fetch('data.enc'); if (!r.ok) throw 0; data = new Uint8Array(await r.arrayBuffer()); }
  catch (e) { app.innerHTML = '<h1>No connection</h1><p>Connect to the internet and open the app again.</p>'; return; }
  const open = async raw => {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(16, 28) }, key, data.slice(28))));
  };
  const run = d => { window.SIGNS = d.signs; for (const t of [d.questions, d.app]) { const s = document.createElement('script'); s.textContent = t; document.body.append(s); } };
  try { const k = localStorage.getItem(K); if (k) return run(await open(un(k))); } catch (e) { /* the password was changed: ask again */ }
  const phone = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  app.innerHTML = '<h1>CT Permit Practice</h1>' + (phone ? '<div class="note"><p><b>First, put this app on your iPhone</b></p><p>1. Tap the Share button (a square with an arrow up).</p><p>2. Tap "Add to Home Screen", then "Add".</p><p>3. Close Safari. Open CT Permit from your home screen and type the password there.</p></div>' : '')
    + '<form><label for="pw">Password</label><input id="pw" type="text" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" style="width:100%;font:inherit;color:inherit;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:14px;margin:8px 0 12px"><p id="msg" role="alert"></p><button class="btn main">Open</button></form><p class="mute">You type it only once on this phone.</p>';
  const f = app.querySelector('form'), box = f.querySelector('input'), msg = f.querySelector('#msg'), b = f.querySelector('button');
  f.addEventListener('submit', async e => {
    e.preventDefault(); const p = box.value.toLowerCase().trim().split(/[^a-z]+/).filter(Boolean).join('-'); if (!p) return;
    b.disabled = true; msg.textContent = 'Opening…'; let d, raw;
    try {
      raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: data.slice(0, 16), iterations: 600000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveBits']), 256));
      d = await open(raw);
    } catch (x) { msg.textContent = 'This password is not right. Check each word and try again.'; b.disabled = false; return; }
    try { localStorage.setItem(K, b64(raw)); } catch (x) { /* it will ask again next time */ }
    run(d);
  });
})();
