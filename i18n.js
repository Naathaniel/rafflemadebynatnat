/* Tagalog is the page's own language; this turns it into English when chosen.
   Exact phrases are in WORDS, phrases with a name or number in them are in SHAPES. */
(() => {
  const WORDS = {
    'Alisin ang nanalo, laban ulit': 'Remove the winner, fight again', 'Alisin ang picture': 'Remove picture', 'Announcer: Babae': 'Announcer: Female', 'Announcer: Lalaki': 'Announcer: Male',
    'Babae': 'Female', 'Lalaki': 'Male', 'Bagong character': 'New character', 'Burahin ang gilid': 'Erase the edges', 'Custom na mananalo': 'Custom winner', 'Hugis ng mukha': 'Face shape', 'Huwag na': 'Cancel',
    'I-save': 'Save', 'I-save lahat ng fighter': 'Save all fighters', 'I-save, sunod': 'Save, next', 'Gamitin': 'Use', 'Gamitin, sunod': 'Use, next', 'Ibalik ang nabura': 'Undo erasing', 'Igalaw': 'Move',
    'Ikaw ang pipili. Walang makikita habang naglalaban para surprise. Pagka-announce ng panalo, lalabas ang "Pinili ng host ang panalo".': 'You choose. Nothing shows during the fight, so it stays a surprise. Once the winner is announced, "The host picked the winner" appears.',
    'Ipakita ang mga mukha': 'Show faces', 'Itago ang mga mukha': 'Hide faces', 'Isali lahat': 'Add all', 'Isang pangalan bawat linya.': 'One name per line.', 'Isang pangalan bawat linya': 'One name per line', 'Isara': 'Close', 'Ituloy ang laban': 'Continue the fight', 'Ituloy': 'Resume',
    'Katawan': 'Body', 'Laki ng mukha': 'Face size', 'Mabilis': 'Fast', 'Normal na bilis': 'Normal speed', 'Sobrang bilis': 'Very fast', 'Mananalo': 'Winner', 'Manatiling naka-login sa browser na ito': 'Stay logged in on this browser',
    'Sobrang payat': 'Very thin', 'Payat': 'Thin', 'Sakto lang': 'Average', 'Mataba': 'Heavy', 'Sobrang taba': 'Very heavy', 'Mga fighter': 'Fighters', 'Mga naka-save na character': 'Saved characters', 'Mga nanalo': 'Winners', 'Mga pangalan': 'Names',
    'Pag-ayos': 'Adjust', 'Pagkakasunod ng matatanggal': 'Elimination order', 'Pakinggan ang boses': 'Test the voice', 'Palitan ang password': 'Change password', 'Pangalan': 'Name', 'Pantay ang chance ng lahat.': 'Everyone has an equal chance.', 'Picture ng mukha': 'Face picture',
    'Pindutin ang character para isali o alisin sa laban. Hindi ito nabubura kahit mag-Reset.': 'Tap a character to add or remove it from the fight. Reset does not delete them.',
    'Pindutin ang fighter para lagyan ng mukha at piliin ang katawan.': 'Tap a fighter to add a face and choose a body.', 'Pumasok': 'Log in', 'Random ang bawat out, kaya pantay ang chance ng lahat.': 'Every elimination is random, so everyone has an equal chance.',
    'Simulan ang laban': 'Start the fight', 'Laban ulit': 'Fight again', 'Skip lahat ng entrance': 'Skip all entrances', 'Subukan ang emotion': 'Try an emotion', 'Tapos na': 'Done', 'Tinitingnan kung ikaw ang may-ari...': 'Checking that you are the owner...', 'Ulitin ang password': 'Repeat the password', 'Bagong password': 'New password', 'I-save ang password': 'Save password',
    'I-download ang account file': 'Download the account file', 'Nilo-load ang mga fighter...': 'Loading the fighters...', 'Nilo-load...': 'Loading...', 'Binubuksan...': 'Opening...',
    'Sa browser na ito naka-save ang mga binago mo. Para lumabas din sa ibang device, i-download ang account file at ipalit sa': 'Your changes are saved in this browser. To see them on another device, download the account file and put it in the', 'folder sa GitHub.': 'folder on GitHub.',
    'Bilis ng laban': 'Fight speed', 'Boses ng announcer': 'Announcer voice', 'Ilang segundo bawat round': 'Seconds per round', 'Wrestling ring kung saan naglalaban ang mga pangalan': 'Wrestling ring where the names fight', 'I-drag para igitna ang mukha': 'Drag to center the face', 'Itsura ng fighter': 'How the fighter looks',
    'Bilog': 'Round', 'Pahaba': 'Long', 'Buong ulo': 'Whole head', 'Walang hugis': 'No shape', 'Tanggal (X)': 'Out (X)', 'Sigaw': 'Shout', 'Pikit': 'Blink', 'Takot': 'Scared', 'Saya': 'Happy', 'Pagod': 'Tired', 'Nasaktan': 'Hurt', 'Galit': 'Angry', 'Galit na galit': 'Furious',
    'Burahin': 'Delete', 'Sigurado?': 'Are you sure?', 'I-edit': 'Edit', 'Kasali': 'In', 'Hindi kasali': 'Not in', 'I-edit ang character': 'Edit character', 'Gawing character': 'Make a character', 'Wala pa': 'None yet', 'Una': 'First',
    'Handa na': 'Ready', 'Naka-save': 'Saved', 'Lagyan ng mukha': 'Add a face', 'Papasok pa': 'Not in yet', 'Lumalaban': 'Fighting', 'Panalo!': 'Winner!',
    'Hindi mabuksan ang picture. Subukan ang JPG o PNG.': 'That picture could not be opened. Try a JPG or PNG.', 'Hindi nabura sa account. Subukan ulit.': 'It was not deleted from your account. Try again.', 'Igitna ang mukha, tapos itapat ang mga bilog sa mata at bibig.': 'Center the face, then put the circles on the eyes and mouth.', 'Ikuskos sa background para mabura.': 'Rub the background to erase it.',
    'Lagyan ng pangalan.': 'Enter a name.', 'May binago. Pindutin ang I-save.': 'You made changes. Tap Save.', 'May binago. Pindutin ang Gamitin.': 'You made changes. Tap Use.', 'May kasali nang ganyang pangalan.': 'That name is already in the fight.',
    'Pindutin ang Simulan kapag handa na ang mga pangalan.': 'Press Start when the names are ready.', 'Puno na, 40 lang ang kasya.': 'Full. Only 40 can join.', 'Sine-save...': 'Saving...', 'Kailangan ng dalawa o higit pang pangalan.': 'You need two or more names.', 'Hanggang 40 lang. Unang 40 ang kasali.': 'Up to 40 only. The first 40 are in.',
    'Hindi na-save. Puno na o naka-block ang storage ng browser.': 'Not saved. The browser storage is full or blocked.', 'Na-save sa browser na ito.': 'Saved in this browser.', 'Naka-off ang Sound. I-on muna sa itaas.': 'Sound is off. Turn it on at the top first.', 'Boses ng babae': 'Female voice', 'Boses ng lalaki': 'Male voice', 'Hindi ma-load ang boses. I-refresh ang page.': 'The voice could not load. Refresh the page.',
    'Mali ang username o password.': 'Wrong username or password.', 'Hindi ma-load ang account. Subukan ulit.': 'The account could not load. Try again.', 'Buksan ito sa https o sa localhost.': 'Open this on https or localhost.',
    'Buksan sa claude.ai habang naka-login sa account ng may-ari.': 'Open it on claude.ai while logged in to the owner\'s account.', 'Gumawa ng bagong password.': 'Create a new password.', 'Hindi maabot ang account mo ngayon.': 'Your account cannot be reached right now.', 'Hinihintay pa ang Claude account mo. Siguraduhing naka-login ka.': 'Still waiting for your Claude account. Make sure you are logged in.', 'I-refresh ang page at subukan ulit.': 'Refresh the page and try again.',
    'Ilagay ang password mo.': 'Enter your password.', 'Limang beses nang mali. Maghintay ng 30 seconds.': 'Wrong five times. Wait 30 seconds.', 'Mali ang password.': 'Wrong password.', 'Naka-lock ito. Ang may-ari lang ang makakapasok.': 'This is locked. Only the owner can enter.', 'Naka-lock ito.': 'This is locked.', 'Unang bukas. Gumawa ng password na ikaw lang ang may alam.': 'First time here. Create a password only you know.',
    'Kahit 6 na letra o numero.': 'Use at least 6 letters or numbers.', 'Hindi magkapareho ang dalawang password.': 'The two passwords do not match.', 'Hindi na-save. Ang may-ari lang ang puwede, o subukan ulit.': 'Not saved. Only the owner can do this, or try again.',
    /* on the arena itself */
    'LABAN!': 'FIGHT!', 'PANALO!': 'WINNER!', 'TANGGAL!': 'OUT!', 'HALA!': 'OH NO!', 'HIGANTE MODE!': 'GIANT MODE!', 'LIGTAS!': 'SAFE!', 'LIPAD!': 'BYE!', 'TAPUSIN!': 'LAST BLOW!', 'MOTOR!': 'SCOOTER!', 'TSINELAS!': 'SLIPPER!', 'Referee na ang bahala': 'The referee decides', 'Walang awa na ito': 'No mercy now', 'natitira': 'remaining', 'May nanalo na!': 'We have a winner!',
    'Pinili ng host ang panalo': 'The host picked the winner', 'Pumili ng picture': 'Choose a picture', 'ng mukha': 'of the face', 'mata': 'eye', 'bibig': 'mouth'
  };
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const SHAPES = [
    [/^(\d+) ang kasali$/, (_, n) => `${n} joining`], [/^(\d+) na pangalan$/, (_, n) => `${n} names`],
    [/^(\d+) nasa ring, (\d+) papasok pa, (\d+) tanggal na$/, (_, a, b, c) => `${a} in the ring, ${b} still to enter, ${c} out`],
    [/^Tanggal, ika-(\d+)$/, (_, n) => `Out, ${nth(+n)} place`], [/^Ika-(\d+)$/, (_, n) => nth(+n)],
    [/^(\d+) character, naka-save sa account mo$/, (_, n) => `${n} characters, saved to your account`], [/^(\d+) character, naka-save sa browser na ito$/, (_, n) => `${n} characters, saved in this browser`],
    [/^Na-save lahat ng (\d+) sa account mo\.$/, (_, n) => `All ${n} saved to your account.`], [/^Na-save lahat ng (\d+)\.$/, (_, n) => `All ${n} saved.`],
    [/^Na-save na si (.+) sa account mo\.$/, (_, n) => `${n} is saved to your account.`], [/^Na-save na si (.+) sa browser na ito\.$/, (_, n) => `${n} is saved in this browser.`], [/^Na-save na si (.+)\.$/, (_, n) => `${n} is saved.`],
    [/^Handa na si (.+)\. Mawawala ito kapag ni-refresh ang page\.$/, (_, n) => `${n} is ready. It is gone once the page is refreshed.`],
    [/^(.+) \(pinili ng host\)$/, (_, n) => `${n} (picked by the host)`], [/^(\d+) pa ang lumalaban$/, (_, n) => `${n} still fighting`], [/^(\d+) fighters, isang kampeon$/, (_, n) => `${n} fighters, one champion`],
    [/^Mahuhulog si (.+)!$/, (_, n) => `${n} is about to fall!`], [/^Hinuhulog na si (.+)!$/, (_, n) => `${n} is being thrown out!`], [/^Kumakapit pa si (.+)!$/, (_, n) => `${n} is holding on!`], [/^Tinulungan ni (.+)$/, (_, n) => `Saved by ${n}`]
  ];
  /* Bicol changes the announcer and the captions; the buttons stay in Tagalog */
  const LANGS = ['tl', 'en', 'bcl'];
  let lang = 'tl';
  try { const l = localStorage.getItem('rumble-lang'); if (LANGS.includes(l)) lang = l; } catch { /* stays Tagalog */ }
  const memo = new Map(), heard = [];
  function toEnglish(s) {
    let v = memo.get(s);
    if (v === undefined) {
      v = Object.hasOwn(WORDS, s) ? WORDS[s] : s;
      if (v === s) for (const [re, make] of SHAPES) if (re.test(s)) { v = s.replace(re, make); break; }
      if (memo.size > 3000) memo.clear();
      memo.set(s, v);
    }
    return v;
  }
  const t = s => lang === 'en' && typeof s === 'string' ? toEnglish(s) : s;

  /* page text: keep the Tagalog beside each piece, so switching back is exact */
  const own = new WeakMap(), ATTRS = ['aria-label', 'title', 'placeholder'];
  const skip = n => n.parentElement?.closest('script,style,textarea');
  function word(n) {
    if (skip(n)) return;
    const o = own.get(n);
    if (!o || n.data !== o.shown) own.set(n, { tl: n.data, shown: n.data });
    const k = own.get(n), core = k.tl.trim(), out = core ? k.tl.replace(core, () => t(core)) : k.tl;
    k.shown = out;
    if (n.data !== out) n.data = out;
  }
  function attrs(e) {
    for (const a of ATTRS) if (e.hasAttribute(a)) {
      const key = 'tl_' + a, seen = own.get(e) || {}, v = e.getAttribute(a);
      if (!seen[key] || seen[key].shown !== v) seen[key] = { tl: v };
      const out = t(seen[key].tl); seen[key].shown = out; own.set(e, seen);
      if (v !== out) e.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return word(root);
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) attrs(root);
    const w = document.createTreeWalker(root, 5);
    while (w.nextNode()) w.currentNode.nodeType === 3 ? word(w.currentNode) : attrs(w.currentNode);
  }
  new MutationObserver(list => { for (const m of list) m.type === 'childList' ? m.addedNodes.forEach(walk) : m.type === 'attributes' ? attrs(m.target) : word(m.target); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  /* text painted on the arena */
  const C = CanvasRenderingContext2D.prototype;
  for (const f of ['fillText', 'strokeText', 'measureText']) { const real = C[f]; C[f] = function (s, ...r) { return real.call(this, t(s), ...r); }; }

  function show() {
    document.documentElement.lang = { tl: 'fil', en: 'en', bcl: 'bcl' }[lang];
    walk(document.body);
    document.querySelectorAll('select.langsel').forEach(e => { e.value = lang; });
  }
  window.TR = { get lang() { return lang; }, t, on: f => heard.push(f) };
  document.addEventListener('change', e => {
    if (!e.target.matches?.('select.langsel')) return;
    lang = LANGS.includes(e.target.value) ? e.target.value : 'tl';
    try { localStorage.setItem('rumble-lang', lang); } catch { /* not remembered */ }
    show();
    heard.forEach(f => f(lang));
  });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', show) : show();
})();
