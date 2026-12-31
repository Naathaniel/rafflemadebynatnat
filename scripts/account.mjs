/* Makes a locked account file for the site. The password is never saved anywhere. */
import { createInterface } from 'node:readline';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pbkdf2Sync, randomBytes, createHash, createCipheriv } from 'node:crypto';

const OWNER = 'royalraffleninat', guest = process.argv[2] === 'guest', NAME = guest ? 'rafflerumblebynat' : OWNER;
const here = p => new URL('../' + p, import.meta.url);
let muted = false;
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const write = rl._writeToOutput?.bind(rl);
if (write) rl._writeToOutput = s => { if (!muted) write(s); };
const lines = [], waiting = [];
rl.on('line', l => { waiting.length ? waiting.shift()(l) : lines.push(l); });
rl.on('SIGINT', () => process.exit(1));
const ask = (q, hide) => new Promise(done => {
  process.stdout.write(q); muted = !!hide;
  const got = l => { muted = false; if (hide) process.stdout.write('\n'); done(l); };
  lines.length ? got(lines.shift()) : waiting.push(got);
});
const stop = m => { console.error(m); process.exit(1); };

const u = ((await ask(`Username (Enter para sa ${NAME}): `)).trim() || NAME).toLowerCase();
if (!/^[a-z0-9._-]{3,40}$/.test(u)) stop('3 hanggang 40 na letra, numero, tuldok, gitling o underscore lang.');
const p = await ask('Password, 12 o higit pa (hindi lalabas habang nagta-type): ', true);
if (p.length < 12) stop('Masyadong maikli. Kahit 12 na letra o numero.');
if (p !== await ask('Ulitin ang password: ', true)) stop('Hindi magkapareho. Ulitin ang command.');
rl.close();
if (guest && u === OWNER) stop('Account mo iyan. Ibang username ang gamitin para sa mga kaibigan.');

const vault = { at: Date.now(), characters: {}, lineup: {}, ...(guest && { role: 'guest' }) };
if (!guest && existsSync(here('private/preset.json'))) {
  const preset = JSON.parse(readFileSync(here('private/preset.json'), 'utf8'));
  if (preset.owner === u) {
    for (const c of preset.characters) vault.characters[c.id] = c.data;
    vault.lineup.main = preset.lineup;
  }
}
const salt = randomBytes(16), iv = randomBytes(12);
const key = pbkdf2Sync(u + '\n' + p, salt, 600000, 32, 'sha256');
const c = createCipheriv('aes-256-gcm', key, iv);
const data = Buffer.concat([c.update(JSON.stringify(vault), 'utf8'), c.final(), c.getAuthTag()]);
const id = createHash('sha256').update('raffle-rumble:' + u).digest('hex').slice(0, 24);
mkdirSync(here('account'), { recursive: true });
writeFileSync(here(`account/${id}.json`), JSON.stringify({ v: 1, salt: salt.toString('base64'), iv: iv.toString('base64'), data: data.toString('base64') }));
console.log(`Ayos na: account/${id}.json (${Object.keys(vault.characters).length} character)`);
