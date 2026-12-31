/* Login for a site with no server.
   account/<id>.json is locked with AES-256. The username and password make the key; a wrong one simply cannot open it. */
(() => {
  const $ = id => document.getElementById(id);
  const un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const b64 = buf => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
  const text = s => new TextEncoder().encode(s);
  const ROUNDS = 600000;
  let user = '', id = '', key = null, salt = '', vault = null;

  /* small key-value store: the locked copy of your changes, and the login key when you stay logged in */
  const idb = (mode, act) => new Promise((ok, no) => {
    const open = indexedDB.open('raffle-rumble', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => no(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('kv', mode), r = act(tx.objectStore('kv'));
      tx.oncomplete = () => { open.result.close(); ok(r.result); };
      tx.onerror = tx.onabort = () => { open.result.close(); no(tx.error); };
    };
  });
  const load = k => idb('readonly', s => s.get(k));
  const save = (k, v) => idb('readwrite', s => s.put(v, k));
  const drop = k => idb('readwrite', s => s.delete(k));

  const fileId = async name => [...new Uint8Array(await crypto.subtle.digest('SHA-256', text('raffle-rumble:' + name)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  async function makeKey(name, password, s) {
    const base = await crypto.subtle.importKey('raw', text(name + '\n' + password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(s), iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const unlock = async (box, k) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(box.iv) }, k, un64(box.data))));
  async function lock(v) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return { v: 1, salt, iv: b64(iv), data: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, text(JSON.stringify(v)))) };
  }
  async function fetchBox(fid) {
    const r = await fetch('account/' + fid + '.json', { cache: 'no-cache' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('offline');
    return r.json();
  }

  /* newest copy wins: the file on the site, or the changes kept in this browser */
  async function enter(box, k, name, fid) {
    const site = await unlock(box, k);
    user = name; id = fid; key = k; salt = box.salt; vault = site;
    try {
      const mine = await load('vault:' + id);
      if (mine && mine.salt === salt) { const v = await unlock(mine, k); if (v.at > site.at) vault = v; }
    } catch { /* keep the site's copy */ }
    if (site.role === 'guest') { vault = site; window.RaffleDB.guest = true; document.body.classList.add('guest'); }
    document.documentElement.dataset.user = id;
    document.body.classList.remove('locked');
    const s = document.createElement('script');
    s.src = 'game.js';
    document.body.append(s);
  }

  let line = Promise.resolve();
  const persist = () => window.RaffleDB.guest ? Promise.resolve() : (line = line.catch(() => {}).then(async () => { vault.at = Date.now(); await save('vault:' + id, await lock(vault)); }));
  const snap = (i, data) => ({ id: i, exists: data != null, data: () => data, metadata: { fromCache: false } });
  const at = path => path.split('/');
  window.RaffleDB = {
    doc: path => {
      const [kind, i] = at(path);
      return {
        get: async () => snap(i, vault[kind]?.[i]),
        set: async data => { (vault[kind] ??= {})[i] = JSON.parse(JSON.stringify(data)); await persist(); },
        delete: async () => { if (vault[kind]) delete vault[kind][i]; await persist(); }
      };
    },
    collection: kind => ({
      onSnapshot(next) { queueMicrotask(() => next({ docs: Object.entries(vault[kind] || {}).map(([i, d]) => snap(i, d)), metadata: { fromCache: false } })); return () => {}; }
    }),
    async logout() { await line.catch(() => {}); await drop('login').catch(() => {}); },
    async download() {
      const url = URL.createObjectURL(new Blob([JSON.stringify(await lock(vault))], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = id + '.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  $('f').addEventListener('submit', async e => {
    e.preventDefault();
    $('go').disabled = true; $('go').textContent = 'Binubuksan...'; $('e').textContent = '';
    const name = $('u').value.trim().toLowerCase(), password = $('p').value;
    try {
      const fid = await fileId(name), box = await fetchBox(fid);
      const k = await makeKey(name, password, box?.salt || btoa('0123456789abcdef'));
      if (!box) throw new DOMException('', 'OperationError');
      await enter(box, k, name, fid);
      $('p').value = '';
      if ($('k').checked) await save('login', { name, fid, k, salt: box.salt }).catch(() => {});
      return;
    } catch (err) {
      $('e').textContent = err.name === 'OperationError' ? 'Mali ang username o password.' : 'Hindi ma-load ang account. Subukan ulit.';
    }
    $('go').disabled = false; $('go').textContent = 'Pumasok';
  });

  (async () => {
    if (!window.isSecureContext) { $('e').textContent = 'Buksan ito sa https o sa localhost.'; return; }
    try {
      const l = await load('login');
      if (l) { const box = await fetchBox(l.fid); if (box && box.salt === l.salt) return await enter(box, l.k, l.name, l.fid); }
    } catch { /* ask for the password */ }
    $('u').focus();
  })();
})();
