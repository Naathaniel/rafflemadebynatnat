{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d');
const NAMES=Array.from({length:8},(_,i)=>'FIGHTER '+(i+1)).join('\n');
const GIRL=new Set;
const ACCOUNT=document.documentElement.dataset.user||'x';
/* characters and names are only written by the encrypted account store, never as plain text */
const SECRET={},store={get(k,d){if(k==='cfg'||k==='names')return SECRET[k]??d;try{return localStorage.getItem('rumble-'+ACCOUNT+'-'+k)??d}catch{return d}},set(k,v){if(k==='cfg'||k==='names'){SECRET[k]=v;return true}try{localStorage.setItem('rumble-'+ACCOUNT+'-'+k,v);return true}catch{return false}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
/* Fair draw: crypto random with rejection, used for every elimination */
const draw=n=>{const u=new Uint32Array(1),lim=Math.floor(2**32/n)*n;do crypto.getRandomValues(u);while(u[0]>=lim);return u[0]%n};

/* ---------- sound ---------- */
let ac,out,noise,crowd,chant,gaspB,soundOn=store.get('snd','1')==='1';
const loop=(b,to)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(to);s.start()};
/* The crowd is built from scratch: dozens of shouting voices, claps and whistles, or a "La-ban!" chant */
function crowdLoop(len,ch){const o=new OfflineAudioContext(1,len*32000,32000),nb=o.createBuffer(1,64000,32000),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const voice=(t,dur,f0,f1,vow,vol)=>{const a=o.createOscillator(),v=o.createGain(),vib=o.createOscillator(),vg=o.createGain();a.type='sawtooth';a.frequency.setValueAtTime(f0,t);a.frequency.linearRampToValueAtTime(f1,t+dur*.35);a.frequency.linearRampToValueAtTime(f0*.92,t+dur);vib.frequency.value=R(4,8);vg.gain.value=f0*.025;vib.connect(vg).connect(a.frequency);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+Math.min(.09,dur*.3));v.gain.setValueAtTime(vol,t+dur*.6);v.gain.linearRampToValueAtTime(0,t+dur);
  vow.forEach(([f,q,m])=>{const b=o.createBiquadFilter(),bg=o.createGain();b.type='bandpass';b.frequency.value=f*R(.92,1.1);b.Q.value=q;bg.gain.value=m;a.connect(b).connect(bg).connect(v)});v.connect(o.destination);a.start(t);vib.start(t);a.stop(t+dur);vib.stop(t+dur)};
 const clap=(t,vol)=>{const n=o.createBufferSource(),b=o.createBiquadFilter(),v=o.createGain();n.buffer=nb;b.type='bandpass';b.frequency.value=R(900,2200);b.Q.value=1.2;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0005,t+.07);n.connect(b).connect(v).connect(o.destination);n.start(t,Math.random());n.stop(t+.08)};
 const AH=[[780,6,1],[1250,8,.7],[2600,9,.25]],OO=[[380,6,1],[850,8,.5]],EY=[[480,6,1],[1950,9,.6],[2700,9,.3]];
 if(ch===2){for(let i=0;i<60;i++){const f=i%2?R(170,260):R(300,460);voice(R(0,.18),R(1.2,1.9),f*1.25,f*1.3,i%4?OO:AH,.04)}}
 else if(ch){for(let b=0;b<4;b++){const t=.05+b*1.6;for(let i=0;i<22;i++){const f=i%3?R(130,210):R(240,340),j=R(0,.05);voice(t+j,.3,f,f*1.06,AH,.05);voice(t+.38+j,.42,f*1.12,f*1.18,AH,.055)}for(const c of[.95,1.15,1.35])for(let i=0;i<12;i++)clap(t+c+R(0,.035),.09)}}
 else{const n=o.createBufferSource(),b=o.createBiquadFilter(),v=o.createGain();n.buffer=nb;n.loop=true;b.type='bandpass';b.frequency.value=900;b.Q.value=.6;v.gain.value=.05;n.connect(b).connect(v).connect(o.destination);n.start();
  for(let i=0;i<170;i++){const w=i%3,f=Math.random()<.5?R(150,250):R(280,480);voice(R(0,len-1.7),R(.5,1.6),f,f*(w===1?R(1.3,1.7):R(1.05,1.25)),[AH,OO,EY][w],R(.012,.04))}
  for(let i=0;i<420;i++)clap(R(0,len-.1),R(.01,.05));
  for(let i=0;i<7;i++){const a=o.createOscillator(),g=o.createGain(),t=R(0,len-1);a.frequency.setValueAtTime(1500,t);a.frequency.linearRampToValueAtTime(2700,t+.25);a.frequency.linearRampToValueAtTime(1700,t+.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+.05);g.gain.linearRampToValueAtTime(0,t+.6);a.connect(g).connect(o.destination);a.start(t);a.stop(t+.6)}}
 return o.startRendering().then(b=>{const d=b.getChannelData(0);let p=0;for(const v of d)p=Math.max(p,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=.9/p;return b})}
const Snd={
 chant(v){if(ac)chant.gain.setTargetAtTime(v,ac.currentTime,.3)},
 gasp(){if(!ac||!gaspB)return;const a=ac.createBufferSource(),v=ac.createGain();a.buffer=gaspB;v.gain.value=.75;a.connect(v).connect(out);a.start()},
 tense(n=9){let t=0;for(let i=0;i<n;i++){Snd.tone('sine',95,48,t,.2,.5);t+=.3-.022*Math.min(i,9)}Snd.tone('sawtooth',110,330,0,t,.035)},
 roll(sec){for(let t=0;t<sec;t+=.055)Snd.hiss(330,t,.07,.12+.3*t/sec)},
 smash(){Snd.tone('sine',220,30,0,.6,.9);Snd.hiss(1800,0,.12,.8);Snd.hiss(260,0,.4,.7)},
 boom(){Snd.tone('sine',110,24,0,1.3,1);Snd.hiss(180,0,1.2,1);Snd.hiss(900,0,.4,.5)},
 engine(sec){for(let t=0;t<sec;t+=.09)Snd.tone('sawtooth',70+t/sec*130,85+t/sec*150,t,.1,.13)},
 beep(){for(const t of[0,.16]){Snd.tone('square',520,515,t,.12,.12);Snd.tone('square',655,650,t,.12,.1)}},
 clang(){for(const f of[410,1130,1870,2960])Snd.tone('triangle',f,f*.97,0,.6,.2);Snd.hiss(3000,0,.08,.6)},
 zap(sec){Snd.tone('sawtooth',1500,260,0,sec,.13);Snd.tone('square',2300,500,0,sec*.8,.06);Snd.hiss(3800,0,sec,.18)},
 charge(sec){Snd.tone('sawtooth',90,620,0,sec,.1);Snd.tone('sine',180,1250,0,sec,.12);for(let t=0;t<sec;t+=.12)Snd.hiss(700+t*900,t,.1,.12)},
 wave(sec){Snd.tone('sine',85,38,0,sec,.9);Snd.tone('sawtooth',240,120,0,sec,.16);Snd.hiss(600,0,sec,.8);Snd.hiss(2400,0,sec*.8,.35)},
 rocket(){Snd.tone('sine',700,2600,0,.75,.13);Snd.hiss(3000,0,.75,.2)},
 crackle(){for(let i=0;i<16;i++)Snd.hiss(R(2200,5200),R(.05,1.1),.05,R(.15,.4))},
 roar(){Snd.tone('sawtooth',130,58,0,1.3,.35);Snd.tone('square',92,44,.04,1.3,.18);Snd.hiss(380,0,1.2,.6)},
 clack(){Snd.tone('triangle',R(900,1300),500,0,.07,.4);Snd.hiss(2600,0,.05,.4)},
 splash(){Snd.hiss(4200,0,.16,.18);Snd.hiss(1500,.03,.15,.12)},
 stinger(){Snd.tone('sine',62,30,0,.9,.7);Snd.hiss(140,0,.5,.35);Snd.tone('sawtooth',146,144,0,.55,.05);Snd.tone('sawtooth',220,218,0,.55,.045)},
 horn(){for(const f of[233,294,349])for(const t of[0,.22,.44])Snd.tone('sawtooth',f,f*.99,t,t===.44?.8:.17,.07)},
 whoosh(){Snd.hiss(420,0,1.6,.35);Snd.tone('sine',90,42,0,1.8,.4)},
 stamp(){Snd.tone('square',120,45,0,.18,.3);Snd.hiss(900,0,.14,.6)},
 boot(){if(ac){ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=new A();out=ac.createGain();out.gain.value=soundOn?.8:0;const lim=ac.createDynamicsCompressor();out.connect(lim).connect(ac.destination);
  /* the announcer has his own channel, with a little arena echo */
  vbus=ac.createGain();vbus.gain.value=1.15;vbus.connect(lim);{const n=ac.sampleRate*1.1|0,ir=ac.createBuffer(1,n,ac.sampleRate),d=ir.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;const cv2=ac.createConvolver(),w=ac.createGain(),dl=ac.createDelay();cv2.buffer=ir;w.gain.value=.22;dl.delayTime.value=.07;vbus.connect(dl).connect(cv2).connect(w).connect(lim)}
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  crowd=ac.createGain();crowd.gain.value=.3;crowd.connect(out);chant=ac.createGain();chant.gain.value=0;chant.connect(out);
  crowdLoop(12,false).then(b=>loop(b,crowd));crowdLoop(6.4,true).then(b=>loop(b,chant));crowdLoop(2.2,2).then(b=>gaspB=b)},
 tone(type,f0,f1,at,len,vol){if(!ac||ff)return;const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.01);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(out);o.start(t);o.stop(t+len+.02)},
 hiss(freq,at,len,vol){if(!ac||ff)return;const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(v).connect(out);s.start(t,Math.random());s.stop(t+len)},
 blast(at,len){if(!ac||ff)return;const t=ac.currentTime+at,v=ac.createGain(),am=ac.createOscillator(),ag=ac.createGain();
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.2,t+.02);v.gain.setValueAtTime(.2,t+len-.05);v.gain.linearRampToValueAtTime(0,t+len);
  am.frequency.value=34;ag.gain.value=.09;const trem=ac.createGain();trem.gain.value=.75;const depth=ac.createGain();depth.gain.value=.4;am.connect(depth).connect(trem.gain);
  for(const f of[2380,2620]){const o=ac.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(trem);o.start(t);o.stop(t+len)}
  trem.connect(v).connect(out);am.start(t);am.stop(t+len);Snd.hiss(2500,at,len,.12)},
 whistle(){Snd.blast(0,.16);Snd.blast(.22,.6)},
 bell(n=1){for(let i=0;i<n;i++)[[620,.3],[1240,.16],[1510,.13],[2350,.07]].forEach(([f,v])=>Snd.tone('sine',f,f*.995,i*.32,1.5,v))},
 thud(){Snd.tone('sine',150,38,0,.4,.8);Snd.hiss(300,0,.25,.5)},
 hit(){Snd.hiss(R(700,1300),0,.09,.3);Snd.tone('sine',190,70,0,.1,.22)},
 cheer(v=.2,len=1.8){if(!ac)return;const t=ac.currentTime,p=crowd.gain;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(.45+v*2,t+.2);p.linearRampToValueAtTime(.3,t+len+.6)},
 theme(k){const sc=[0,3,5,7,10,12],root=98*2**((k*5%12)/12);Snd.tone('sawtooth',220,440,0,.3,.12);
  for(let i=0;i<8;i++){const n=sc[(k*7+i*(1+k%4)+(i%3))%6];Snd.tone(k%2?'square':'sawtooth',root*2**(n/12)*2,root*2**(n/12)*2,.35+i*.19,.17,.07);if(i%2==0)Snd.tone('sine',140,45,.35+i*.19,.16,.5);else Snd.hiss(3500,.35+i*.19,.07,.12)}},
 win(){[0,4,7,12,7,12,16].forEach((n,i)=>{for(const m of[1,1.5])Snd.tone('sawtooth',262*2**(n/12)*m,262*2**(n/12)*m,i*.17,i==6?1.4:.2,.07)})}
};

/* ---------- announcer: recorded lines, so it sounds the same in every browser ----------
   "_" is a long ring call, "^" is a shout. @1 @2 @3 are names (@1_ is the long call), #1 is a number, %2 is a prop. */
const LINES_EN={
  open:[["_Ladies and gentlemen!", "^Tonight, the ring belongs to the brave!", "#1", "fighters. Only one champion!"]],
  enter:[["^Number", "#2", "@1_"]],
  full:[["^Every fighter is in the ring!", "_Are you ready?", "^No mercy! No turning back!"]],
  round:[["_Round", "#1", "^Fight!"]],
  out:[["^Down! Down goes", "@1", "_Eliminated!", "Taken out by", "@2"], ["^Boom! There goes", "@1", "What power from", "@2", "_Eliminated!"], ["^Oh no! It is over for", "@1", "_No mercy from", "@2"], ["^Knockout! Goodbye", "@1", "_Eliminated!"]],
  left:[["#1", "_fighters still standing!"]],
  left2:[["_Only two remain!"]],
  left1:[["_One fighter left standing!"]],
  danger:[["^Look out! About to fall,", "@1"], ["^Oh no! Hanging by the ropes,", "@1", "_Hold on!"], ["^Danger! Big trouble for", "@1"]],
  saved:[["^Back in the ring!", "@1", "_Refuses to quit!"], ["^What strength! Still alive,", "@1"], ["^Not finished yet,", "@1"]],
  rescue:[["^A sudden kick from", "@1", "^Down goes", "@2", "^Safe again,", "@3"]],
  prop:[["^Look out! There is a", "%2", "in the hands of", "@1"], ["^Wait! Where did that come from?", "^A", "%2", "for", "@1"]],
  p_motor:[["^Riding a scooter,", "@1", "_Out of the way!"]],
  p_laser:[["^Glowing eyes on", "@1", "_Laser!"]],
  p_wave:[["Gathering energy,", "@1", "_Haaaaaa!"]],
  p_fireworks:[["_Happy New Year!", "^Fireworks from", "@1"]],
  finish:[["^It is not over yet!", "_One last blow!"]],
  giant:[["^Oh my! Growing bigger,", "@1", "_Giant!"]],
  bye:[["_Farewell,", "@1", "^What a flight!"]],
  reverse:[["^A quick dodge by", "@1", "^And over goes", "@2", "_Eliminated!"]],
  helper:[["^A kick from", "@1", "sends out", "@2", "_Eliminated!", "^Safe again,", "@3"]],
  letgo:[["^Cannot hold on any longer! Gone,", "@1"]],
  last5:[["_Final five!", "^This is where legends are made!"]],
  time:[["^Time out! Time out!", "The clock has run out!", "_Referee, who is the winner?"]],
  verdict:[["_Ladies and gentlemen!", "_The winner of this fight...", "_is..."]],
  final:[["_This is the final fight!", "In the red corner...", "@1_", "In the blue corner...", "@2_"]],
  win:[["@1_", "^The new champion of Raffle Rumble!", "@1_"]]
 };
const LINES_BCL={
  open:[["_Mga padi, mga madi!", "^Ini na an banggaan kan banggi!", "Mga mandirigma, saro an kampeon!"]],
  enter:[["^Numero", "#2", "@1_"]],
  full:[["^Kompleto na an gabos na mandirigma!", "_Handa na kamo?", "^Dai nin mag-atras! Dai nin magharapulan!"]],
  round:[["_Round", "#1", "^Laban!"]],
  out:[["^Nadapla! Nadapla si", "@1", "_Tanggal!", "Pinabagsak ni", "@2"], ["^Boom! Naglayog si", "@1", "Grabe an kusog ni", "@2", "_Tanggal na!"], ["^Alaka dyan! Tapos na si", "@1", "_Dai talaga nagpapapugol si", "@2"], ["^Knockout! Knockout si", "@1", "_Tanggal!"]],
  left:[["#1", "_na sana an natatadang nakatindog!"]],
  left2:[["_Duwa na sana!"]],
  danger:[["^Hala! Hala! Mahuhulog na si", "@1"], ["^Ay nako! Nakasabit na si", "@1", "_Nagkakapot pa!"], ["^Hoy, hoy! Delikado si", "@1"]],
  saved:[["^Nakabalik! Nakabalik si", "@1", "_Dai aram sumuko!"], ["^Grabe an tibay! Ligtas si", "@1"], ["^Dai pa tapos si", "@1"]],
  rescue:[["^Biglang nagtikbang si", "@1", "^Tumba si", "@2", "^Buhay! Safe si", "@3"]],
  prop:[["^Hala! May", "%2", "si", "@1"], ["^Hala! Taga saen iyan?", "^May", "%2", "si", "@1"]],
  p_motor:[["^Naka-motor si", "@1", "_Tabi! Mababangga!"]],
  p_laser:[["^Nagliliwanag an mata ni", "@1", "_Laser!"]],
  p_wave:[["Nag-iipon nin kusog si", "@1", "_Haaaaaa!"]],
  p_fireworks:[["_Happy New Year!", "^May paputok si", "@1"]],
  finish:[["^Dai pa tapos!", "_Tapuson mo na siya!"]],
  giant:[["^Ini na yan! Nagdadarakula si", "@1", "_Higante!"]],
  bye:[["_Babay,", "@1", "^Grabe an rayo kan layog!"]],
  reverse:[["^Nakailag si", "@1", "^An nahulog, si", "@2", "_Tanggal!"]],
  helper:[["^Sinipa ni", "@1", "si", "@2", "_Tanggal!", "^Buhay! Safe si", "@3"]],
  letgo:[["^Dai na kinaya! Nagbutas na si", "@1"]],
  last5:[["_Huring lima!", "^Digdi na magkakaaraman! Dai nin haradit-hadit!"]],
  time:[["^Pahingaloy, halat lang! Time out!", "Tapos na an oras!", "_Referee, sisay an nanggana?"]],
  verdict:[["_Mga padi, mga madi!", "_An nanggana sa laban na ini...", "_iyo si..."]],
  final:[["_Ini na an huring laban!", "Sa wala ko...", "@1_", "Sa tuo ko...", "@2_"]],
  win:[["@1_", "^An bagong kampeon kan Raffle Rumble!", "@1_"]]
 };
const LINES_TL={
 open:[["_Mga kababayan!", "^Ito na ang gabi ng bakbakan!", "_Isa ang magiging kampeon!"]],
 enter:[["^Numero", "#2", "@1_"]],
 full:[["^Kumpleto na ang lahat ng mandirigma!", "_Handa na ba kayo?", "^Walang atrasan! Walang awa!"]],
 round:[["_Round", "#1", "^Laban!"]],
 out:[["^Bagsak! Bagsak si", "@1", "_Tanggal!", "Pinabagsak ni", "@2"], ["^Boom! Lipad si", "@1", "Ang lakas ni", "@2", "_Tanggal na!"], ["^Naku po! Tapos na si", "@1", "_Walang awa si", "@2"], ["^Knockout! Knockout si", "@1", "_Tanggal!"]],
 left:[["#1", "_na lang ang nakatayo!"]],
 left2:[["_Dalawa na lang!"]],
 left1:[["_Isa na lang ang nakatayo!"]],
 danger:[["^Hala! Hala! Mahuhulog na si", "@1"], ["^Naku! Nakabitin na si", "@1", "_Kapit!"], ["^Oy oy oy! Delikado si", "@1"]],
 saved:[["^Nakabalik! Nakabalik si", "@1", "_Ayaw sumuko!"], ["^Ang tibay! Ligtas si", "@1"], ["^Hindi pa tapos si", "@1"]],
 rescue:[["^Biglang sumipa si", "@1", "^Tumba si", "@2", "^Ligtas si", "@3"]],
 prop:[["^Hala! May", "%2", "si", "@1"], ["^Teka! Saan galing iyan?", "^May", "%2", "si", "@1"]],
 p_motor:[["^Naka-motor si", "@1", "_Tabi! Babangga!"]],
 p_laser:[["^Umiilaw ang mata ni", "@1", "_Laser!"]],
 p_wave:[["Nag-iipon ng lakas si", "@1", "_Haaaaaa!"]],
 p_fireworks:[["_Happy New Year!", "^May paputok si", "@1"]],
 finish:[["^Hindi pa tapos!", "_Tapusin mo na siya!"]],
 giant:[["^Hala! Lumalaki si", "@1", "_Higante!"]],
 bye:[["_Paalam,", "@1", "^Ang layo ng lipad!"]],
 reverse:[["^Umilag si", "@1", "^Ang nahulog, si", "@2", "_Tanggal!"]],
 helper:[["^Sinipa ni", "@1", "si", "@2", "_Tanggal!", "^Ligtas si", "@3"]],
 letgo:[["^Hindi na kinaya! Bumitaw si", "@1"]],
 last5:[["_Huling lima!", "^Dito na magkakaalaman! Walang awa na ito!"]],
 time:[["^Time out! Time out!", "Tapos na ang oras!", "_Referee, sino ang panalo?"]],
 verdict:[["_Mga kababayan!", "_Ang nagwagi sa laban na ito...", "_ay si..."]],
 final:[["_Ito na ang huling laban!", "Sa pulang sulok...", "@1_", "Sa asul na sulok...", "@2_"]],
 win:[["@1_", "^Ang bagong kampeon ng Raffle Rumble!", "@1_"]]
};
const LN=()=>({en:LINES_EN,bcl:LINES_BCL})[TR.lang]||LINES_TL,reel=()=>TR.lang==='en'?'en-'+vgen:TR.lang;
/* Tagalog and Bicol are one recorded voice each; the male and female choice is for English */
const voxPick=()=>{$('lang').hidden=TR.lang!=='en'};
let vgen=store.get('vgen','m')==='f'?'f':'m',CLIPS=null,sayId=0,talk=[],talkEnd=0,vbus=null;const TAPE={},any=a=>a[Math.floor(R(0,a.length))];
$('lang').value=vgen;
const clipsReady=fetch('announcer.json').then(r=>r.json()).then(j=>{CLIPS=j}).catch(()=>{});
function tape(g){return TAPE[g]??=fetch('announcer-'+g+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100).decodeAudioData(b)).then(b=>TAPE[g]={buf:b}).catch(()=>{delete TAPE[g]})}
tape(reel());voxPick();TR.on(()=>{voxPick();hush();tape(reel());ui()});
const talking=()=>chain||!!ac&&talk.length>0&&ac.currentTime<talkEnd;
/* names with no recording are read by a voice built into the device; only offline voices, so no name leaves the browser */
const synth=window.speechSynthesis;let chain=false,utter=null;synth?.getVoices();
function deviceVoice(){const odd=/Eddy|Flo\b|Grand|Rocko|Shelley|Sandy|Reed|Albert|Bad News|Good News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Fred|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Zarvox/;
 const all=(synth?.getVoices()||[]).filter(v=>v.localService),tag=v=>v.lang.toLowerCase().split(/[-_]/)[0];
 for(const l of TR.lang==='en'?['en']:['fil','tl','id','ms','es','en']){const m=all.filter(v=>tag(v)===l&&!odd.test(v.name));if(m.length)return l==='en'&&m.find(v=>(vgen==='f'?/Samantha|Zira|Aria|Jenny|Karen|female/i:/Daniel|Alex|David|Mark|Guy|Aaron|\bmale/i).test(v.name))||m[0]}
 return null}
function speakName(name){return new Promise(done=>{const u=utter=new SpeechSynthesisUtterance(name.toLowerCase().replace(/(^|[\s-])\S/g,x=>x.toUpperCase())),v=deviceVoice();if(v){u.voice=v;u.lang=v.lang.replace('_','-')}u.rate=speed>2?1.3:1.05;u.volume=1;u.onend=u.onerror=done;synth.speak(u);if(paused)synth.pause()})}
function hush(){sayId++;chain=false;if(synth&&(synth.speaking||synth.pending))synth.cancel();for(const s of talk)try{s.stop()}catch{}talk=[];talkEnd=0;if(ac&&out){out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(soundOn?.8:0,ac.currentTime,.05)}}
/* which clip says this part; a name with no recording is called by its number */
function clipsFor(p,a){const c=CLIPS[reel()],m=p.match(/^([@#%])(\d)(_?)$/);if(!m)return[p];const v=a[m[2]-1];if(m[1]==='#')return c['#'+v]?['#'+v]:v>20&&v<30?['#20','#'+(v-20)]:[];if(m[1]==='%')return['%'+(v==='wave'?'energy wave':v)];
 const k='@'+String(v).toUpperCase()+m[3];if(c[k])return[k];if(deviceVoice())return[{name:String(v)}];const i=F.findIndex(f=>f.name===v)+1;return i?[TR.lang==='en'?'^Number':'^Numero','#'+i]:[]}
function play(parts){hush();const t=TAPE[reel()],c=CLIPS?.[reel()];if(!ac||!t?.buf||!c||!soundOn)return 0;const rate=speed>2?1.25:1,t0=ac.currentTime+.05,g=out.gain;
 const run=(list,at)=>{for(const k of list){const q=c[k];if(!q)continue;const s=ac.createBufferSource();s.buffer=t.buf;s.playbackRate.value=rate;s.connect(vbus);s.start(at,Math.max(0,q[0]-.02),q[1]+.07);talk.push(s);at+=q[1]/rate+(k[0]==='_'||k.endsWith('_')?.1:.035)}return at};
 g.cancelScheduledValues(t0);g.setTargetAtTime(.34,t0-.04,.06);
 if(!parts.some(p=>p.name)){talkEnd=run(parts,t0);g.setTargetAtTime(.8,talkEnd,.25);return talkEnd-t0}
 /* recorded words and spoken names take turns */
 const id=sayId,nap=()=>new Promise(r=>setTimeout(r,25));chain=true;
 (async()=>{for(let i=0;i<parts.length;){if(parts[i].name){let end=false,left=6000;speakName(parts[i++].name).then(()=>{end=true});while(!end&&left>0&&id===sayId){await nap();if(!paused)left-=25}if(id!==sayId)return;if(!end)synth.cancel()}
  else{const list=[];while(i<parts.length&&!parts[i].name)list.push(parts[i++]);const end=run(list,ac.currentTime+.03);while(ac.currentTime<end&&id===sayId)await nap()}
  if(id!==sayId)return}
  chain=false;g.setTargetAtTime(soundOn?.8:0,ac.currentTime,.25)})();
 return parts.reduce((d,p)=>d+(p.name?1.5+p.name.length*.12:(c[p]?.[1]||0)/rate+.1),0)}
function say(key,...a){if(key==='left'&&a[0]<3)key+=a[0];const v=any(LN()[key]),shown=v.map((p,i)=>{const stop=!v[i+1]||/^[_^]/.test(v[i+1]);const m=p.match(/^([@#%])(\d)_?$/);if(!m)return p.replace(/^[_^]/,'');const x=a[m[2]-1];return m[1]!=='#'?x+(stop||p.endsWith('_')?'!':''):x});
 $('cap').textContent=shown.join(' ').replace(/ ([!,?.])/g,'$1');
 if(ff)return Promise.resolve();const d=CLIPS&&soundOn?play(v.flatMap(p=>clipsFor(p,a))):0,id=sayId;if(!d)return until(()=>false,Math.min(3,.7+$('cap').textContent.length*.03));return until(()=>id!==sayId||!talking(),(d+1)*Math.max(1,speed))}

/* ---------- clock: every wait runs on match time, so pause and speed just work ---------- */
let T=0,RT=0,speed=+store.get('speed','1'),paused=false,jobs=[];
const wait=s=>until(()=>false,s);
const until=(ok,max)=>new Promise(r=>jobs.push({end:T+max,ok,r}));
const tween=(s,fn)=>new Promise(r=>jobs.push({t0:T,s,fn,r}));
function runJobs(){for(const j of[...jobs]){let d;if(j.fn){const k=clamp((T-j.t0)/j.s,0,1);j.fn(k);d=k>=1}else d=j.ok()||T>=j.end;if(d){const i=jobs.indexOf(j);if(i>=0){jobs.splice(i,1);j.r()}}}}

/* ---------- skipping: runs the current entrance or announcement at top speed, so nothing is left half done ---------- */
let ff=false,skipAll=false,pumping=false;
function scene(kind){if(kind!=='open'&&kind!=='enter')skipAll=false;ff=kind==='enter'&&skipAll;$('skip').hidden=!kind;$('skipall').hidden=kind!=='open'&&kind!=='enter'}
async function pump(){if(pumping)return;pumping=true;while(ff&&state==='run'){for(let n=0;n<10&&ff&&!paused;n++){T+=.25;RT+=.25;runJobs();for(let m=0;m<12;m++)await null}await new Promise(r=>setTimeout(r))}pumping=false}
function skipNow(all){if(all)skipAll=true;ff=true;hush();banner=null;pump()}

/* ---------- fighters ---------- */
const SKIN=['#f1c49a','#d99a6c','#b87446','#8d5230','#e8b48a','#c98757'],
 GEAR=['#1f7ae0','#ffd21f','#19a974','#ff7a1a','#7b3fe4','#ffffff','#e8308c','#17c3ce','#2b2b33','#b5e61d','#e02b2b','#8a5a2b'],
 HAIR=['#1c1311','#3b2417','#0d0d12','#6b3a1a','#e9c04a','#c0392b'];
/* Random unless the host turns on a custom result; the screen says so once the winner is announced */
const SCRIPT={on:false,win:'',outs:[]},scripted=()=>SCRIPT.on&&!!(SCRIPT.win||SCRIPT.outs.some(Boolean));
const keyOf=f=>f.name.toUpperCase();
function nextOut(){if(!scripted())return ring[draw(ring.length)];const k=F.length-ring.length,want=ring.find(f=>SCRIPT.outs[k]===keyOf(f)),later=new Set(SCRIPT.outs.slice(k+1));if(want)return want;const a=ring.filter(f=>keyOf(f)!==SCRIPT.win),b=a.filter(f=>!later.has(keyOf(f))),l=b.length?b:a;return l[draw(l.length)]}
function lastWinner(a,b){if(scripted()){const w=[a,b].find(f=>keyOf(f)===SCRIPT.win);if(w)return w;const z=[a,b].find(f=>keyOf(f)===SCRIPT.outs[F.length-2]);if(z)return z===a?b:a}return[a,b][draw(2)]}
let F=[],ring=[],state='idle',champ=null,fx=[],shake=0,banner=null,screen={mode:'idle'};
const GUEST=!!window.RaffleDB?.guest;let peek=false;
let CFG={};try{CFG=JSON.parse(store.get('cfg','{}'))||{}}catch{}
const IMG=new Map,cfg=n=>{const k=n.toUpperCase();return CFG[k]??={g:GIRL.has(k)?'f':'m',b:2}};
let picWait=0;
/* many pictures arrive together: repaint once for all of them */
function picReady(){clearTimeout(picWait);picWait=setTimeout(()=>{$('ros').F=null;ui();lib();if($('ed').open)preview()},60)}
function pic(src){if(!src)return null;let m=IMG.get(src);if(!m){m=new Image;m.onload=picReady;m.src=src;IMG.set(src,m)}return m.complete&&m.naturalWidth?m:null}
const MK0=[.34,.46,.66,.46,.5,.76];
const parse=()=>$('names').value.split('\n').map(s=>s.replace(/^\s*\d+[.)]\s*/,'').trim().slice(0,22)).filter(Boolean).slice(0,40);
function make(name,i0){const q=cfg(name),i=q.lk??i0;return{hide:true,name,i:i0,g:q.g,b:q.b,ph0:q.ph,shp:q.sh||'oval',mk:q.mk||MK0,skin:q.sk||SKIN[i*5%6],gear:GEAR[i%12],trim:GEAR[(i*5+3)%12===i%12?(i+1)%12:(i*5+3)%12],hair:HAIR[(i*7+(i/6|0))%6],style:q.g==='f'?[1,5,1,2,5,6][i%6]:[0,3,4,7,2,0,6,4][i%8],li:i,cape:i%5===2,big:1+((i*37)%7-3)*.022,x:0,y:0,z:0,rot:0,dir:1,pose:'idle',ph:R(0,9),layer:'ring',on:true,a:1,cool:R(.5,2),busy:false,status:'wait',num:0,place:0,tx:0,ty:0}}
function line(){F=parse().map(make);const n=F.length,rows=n>16?3:n>7?2:1,per=Math.ceil(n/rows);
 F.forEach((f,i)=>{const r=i/per|0,c=i%per,w=Math.min(per,n-r*per);f.x=w<2?0:lerp(-.86,.86,c/(w-1));f.y=rows<2?.1:lerp(-.75,.6,r/(rows-1));f.dir=f.x<0?1:-1;f.pose=['flex','idle','guard'][i%3];f.layer='ring'});
 ring=[];state='idle';champ=null;screen={mode:'idle'};banner=null;fx=[];ui()}

const P=(x,y,z=0)=>{const s=1/(1+(1-(y+1)/2)*.4);return{x:800+x*560*s,y:-289+979*s-z*s,s}};
function ell(c,x,y,a,b,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()}
function limb(c,col,w,...p){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
/* Soft studio light from the upper left, plum shadows, warm rim on the right */
const RGB=new Map,rgb=q=>{let v=RGB.get(q);if(!v){const m=q[0]==='#'?(q.length<5?[...q.slice(1)].map(x=>parseInt(x+x,16)):[1,3,5].map(i=>parseInt(q.slice(i,i+2),16))):q.match(/\d+/g).map(Number);RGB.set(q,v=m)}return v};
const MIX=new Map,mix=(a,b,k)=>{const id=a+b+k;let v=MIX.get(id);if(!v){const p=rgb(a),q=rgb(b);v='#'+p.slice(0,3).map((x,i)=>Math.round(x+(q[i]-x)*k).toString(16).padStart(2,'0')).join('');MIX.set(id,v)}return v};
const lite=(q,k)=>mix(q,'#fff4dc',k),dark=(q,k)=>mix(q,'#2a0828',k);
function grad(c,x,y,q,col,hi=.42,lo=.45){const g=c.createRadialGradient(x-q*.38,y-q*.45,q*.05,x-q*.08,y-q*.05,q*1.18);g.addColorStop(0,lite(col,hi));g.addColorStop(.42,col);g.addColorStop(.86,dark(col,lo));g.addColorStop(1,mix(dark(col,lo),'#ff9a5a',.35));return g}
function ball(c,x,y,a,b,col,hi,lo){c.save();c.translate(x,y);c.scale(1,b/a);c.fillStyle=grad(c,0,0,a,col,hi,lo);c.beginPath();c.arc(0,0,a,0,TAU);c.fill();c.restore()}
function tube(c,col,w,...p){limb(c,dark(col,.45),w,...p);c.save();c.translate(-w*.06,-w*.05);limb(c,col,w*.8,...p);c.translate(-w*.13,-w*.08);limb(c,lite(col,.26),w*.3,...p);c.restore()}
function sideG(c,w,col){const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,mix(col,dark(col,.3),.6));g.addColorStop(.3,lite(col,.24));g.addColorStop(.58,col);g.addColorStop(.92,dark(col,.45));g.addColorStop(1,mix(dark(col,.45),'#ff9a5a',.4));return g}
const EYES=['#5b3417','#2f7d4f','#2b6cb8','#7a4a1c','#6a4fb0','#3a2415'];
function faceShape(c,fem){const j=fem?.8:1;c.beginPath();c.moveTo(0,-28);c.bezierCurveTo(24,-29,30,-8,25,7);c.bezierCurveTo(23,18,15*j+2,29,5,29);c.bezierCurveTo(-8*j,29,-21,20,-25,7);c.bezierCurveTo(-31,-9,-23,-28,0,-28)}
/* ready-made head cut-outs, drawn in a 5:6 box */
const SHAPES={oval:'Oval',bilog:'Bilog',pahaba:'Pahaba',kanto:'Square',puso:'Pointed',buo:'Buong ulo',libre:'Walang hugis'};
function shapePath(c,id,x,y,w,h){const p=(...a)=>a.map((v,i)=>i%2?y+v*h:x+v*w);
 if(id==='libre')c.rect(x,y,w,h);else if(id==='bilog'){c.moveTo(...p(.98,.52));c.ellipse(x+w/2,y+h*.52,w*.48,w*.48,0,0,TAU)}else if(id==='pahaba'){c.moveTo(...p(.89,.5));c.ellipse(x+w/2,y+h/2,w*.39,h*.49,0,0,TAU)}
 else if(id==='kanto'){c.moveTo(...p(.5,.01));c.bezierCurveTo(...p(.88,.01,.97,.2,.95,.45));c.bezierCurveTo(...p(.95,.68,.93,.84,.78,.94));c.quadraticCurveTo(...p(.68,.995,.5,.99));c.quadraticCurveTo(...p(.32,.995,.22,.94));c.bezierCurveTo(...p(.07,.84,.05,.68,.05,.45));c.bezierCurveTo(...p(.03,.2,.12,.01,.5,.01))}
 else if(id==='puso'){c.moveTo(...p(.5,.01));c.bezierCurveTo(...p(.9,.01,1.02,.24,.95,.48));c.bezierCurveTo(...p(.9,.7,.7,.93,.5,.99));c.bezierCurveTo(...p(.3,.93,.1,.7,.05,.48));c.bezierCurveTo(...p(-.02,.24,.1,.01,.5,.01))}
 else if(id==='buo'){c.moveTo(...p(.5,0));c.bezierCurveTo(...p(.95,0,1.04,.22,.99,.46));c.bezierCurveTo(...p(1.02,.6,.93,.66,.9,.72));c.bezierCurveTo(...p(.84,.9,.68,1,.5,1));c.bezierCurveTo(...p(.32,1,.16,.9,.1,.72));c.bezierCurveTo(...p(.07,.66,-.02,.6,.01,.46));c.bezierCurveTo(...p(-.04,.22,.05,0,.5,0))}
 else{c.moveTo(...p(.98,.5));c.ellipse(x+w/2,y+h/2,w*.48,h*.49,0,0,TAU)}}
const EMOS=['Normal','Tanggal (X)','Sigaw','Pikit','Takot','Saya','Pagod','Nasaktan','Galit','Galit na galit'];
const cross=(c,x,y,q,w)=>{for(const[col,k]of[['#fff',w*1.9],['#c4001f',w]]){c.strokeStyle=col;c.lineWidth=k;c.lineCap='round';c.beginPath();c.moveTo(x-q,y-q);c.lineTo(x+q,y+q);c.moveTo(x+q,y-q);c.lineTo(x-q,y+q);c.stroke()}};
/* A photo head: cut out, lit like the rest, then its jaw, lids and brows are worked like a puppet's */
function paintPhoto(c,f,ex,im){const X=-35,Y=-49,Wd=70,Ht=84,q=3.4,a=document.createElement('canvas');a.width=Wd*q;a.height=Ht*q;const x=a.getContext('2d');x.scale(q,q);x.save();x.beginPath();shapePath(x,f.shp,0,0,Wd,Ht);x.clip();x.drawImage(im,0,0,Wd,Ht);x.restore();
 x.globalCompositeOperation='source-atop';let g=x.createRadialGradient(Wd*.36,Ht*.3,8,Wd*.48,Ht*.5,Ht*.56);g.addColorStop(0,'#fff4dc33');g.addColorStop(.45,'#fff4dc00');g.addColorStop(.7,'#2a082800');g.addColorStop(1,'#2a082899');x.fillStyle=g;x.fillRect(0,0,Wd,Ht);
 const tint={2:['#ff1a1a',.26],4:['#3a6bff',.32],7:['#ff2a2a',.2],8:['#ff1a1a',.16],9:['#ff1400',.42],6:['#5ac28a',.14]}[ex];if(tint){const t=x.createLinearGradient(0,0,0,Ht*.75);t.addColorStop(0,tint[0]);t.addColorStop(1,tint[0]+'00');x.globalAlpha=tint[1]*1.6;x.fillStyle=t;x.fillRect(0,0,Wd,Ht);x.globalAlpha=1}
 const m=f.mk,E=[[X+m[0]*Wd,Y+m[1]*Ht],[X+m[2]*Wd,Y+m[3]*Ht]],d=Math.max(12,Math.hypot(E[1][0]-E[0][0],E[1][1]-E[0][1])),mx=X+m[4]*Wd,my=Y+m[5]*Ht,gap=({1:.26,2:.46,4:.34,5:.3,6:.2,7:.24,9:.42}[ex]||0)*d*.8,cutY=clamp(m[5],.1,.95)*a.height;
 c.imageSmoothingQuality='high';
 if(gap){c.drawImage(a,0,0,a.width,cutY,X,Y,Wd,cutY/q);c.drawImage(a,0,Math.min(a.height-2,cutY),a.width,1.5,X,Y+cutY/q-.3,Wd,gap+.6);c.drawImage(a,0,cutY,a.width,a.height-cutY,X,Y+cutY/q+gap,Wd,Ht-cutY/q)}else c.drawImage(a,X,Y,Wd,Ht);
 const sk=f.skin,rx=d*.31,ry=d*.25;
 const patch=(px,py,k=1)=>{c.save();c.translate(px,py);c.scale(1,.86);const R0=rx*1.35*k,h=c.createRadialGradient(0,0,R0*.55,0,0,R0);const t=dark(sk,.06);h.addColorStop(0,t);h.addColorStop(.6,t+'f0');h.addColorStop(1,t+'00');c.fillStyle=h;c.beginPath();c.arc(0,0,R0,0,TAU);c.fill();c.restore()};
 const ln=(w,col='#2a0f14')=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round'};
 const mouth=(w,teeth,tongue)=>{const h=gap+d*.1,cy=my+gap/2;c.save();c.beginPath();c.ellipse(mx,cy,w,h/2+1.2,0,0,TAU);c.fillStyle='#4d0a18';c.fill();ln(1.8,dark(sk,.45));c.stroke();c.clip();if(tongue)ball(c,mx+1,cy+h*.42,w*.62,h*.36,'#ff6a7c');if(teeth){c.fillStyle='#fffaf0';c.beginPath();c.roundRect(mx-w*.8,cy-h/2-2,w*1.6,h*.27+2,2);c.fill();if(teeth>1){c.beginPath();c.roundRect(mx-w*.75,cy+h*.2,w*1.5,h*.4,2);c.fill();ln(.8,'#b9a59a');c.beginPath();for(let i=-3;i<4;i++){c.moveTo(mx+i*w*.24,cy-h/2);c.lineTo(mx+i*w*.24,cy+h/2)}c.stroke()}}c.restore()};
 const brows=(o,i,w=d*.13)=>{for(const[n,s]of[[0,-1],[1,1]]){const[px,py]=E[n],b=py-ry-d*.13;c.fillStyle='#24100c';c.beginPath();c.moveTo(px+s*rx*1.25,b+o*d);c.quadraticCurveTo(px,b+(o+i)/2*d-w*1.2,px-s*rx*1.1,b+i*d);c.quadraticCurveTo(px-s*rx*.9,b+i*d+w*.9,px,b+(o+i)/2*d+w*.25);c.closePath();c.fill()}};
 if(ex===1){for(const e of E){patch(...e,1.15);cross(c,e[0],e[1],d*.24,d*.12)}mouth(d*.34,0,1);ball(c,mx+d*.12,my+gap+d*.13,d*.14,d*.2,'#ff6a7c')}
 if(ex===2){brows(-.1,.17,d*.17);mouth(d*.46,1,1)}
 if(ex===3)for(const e of E){patch(...e);ln(d*.06);c.beginPath();c.moveTo(e[0]-rx*.85,e[1]);c.quadraticCurveTo(e[0],e[1]+ry*.7,e[0]+rx*.85,e[1]);c.stroke()}
 if(ex===4){for(const e of E){ball(c,e[0],e[1],rx*1.12,rx*1.22,'#ffffff',.1,.2);ln(1.1,'#2a0f14aa');c.beginPath();c.ellipse(e[0],e[1],rx*1.12,rx*1.22,0,0,TAU);c.stroke();ell(c,e[0]+.6,e[1]+.6,d*.075,d*.085,'#120608')}brows(.06,-.2,d*.1);mouth(d*.38,2,0);for(const[px,py]of[[-33,-22],[33,-30],[34,-8]])ball(c,px,py,2.6,4,'#8fd8ff')}
 if(ex===5){for(const e of E){patch(...e);ln(d*.085);c.beginPath();c.moveTo(e[0]-rx*.85,e[1]+ry*.5);c.quadraticCurveTo(e[0],e[1]-ry*1.35,e[0]+rx*.85,e[1]+ry*.5);c.stroke();ell(c,e[0]+(e===E[0]?-1:1)*d*.12,e[1]+d*.33,d*.17,d*.1,'#ff4a6a55')}mouth(d*.45,1,1)}
 if(ex===6){for(const e of E){c.save();c.beginPath();c.rect(e[0]-rx*2,e[1]-rx*2,rx*4,rx*2+ry*.1);c.clip();patch(...e);c.restore();ln(d*.055);c.beginPath();c.moveTo(e[0]-rx*.9,e[1]+ry*.15);c.lineTo(e[0]+rx*.9,e[1]+ry*.15);c.stroke()}brows(.1,-.06,d*.09);mouth(d*.28,0,0);ball(c,mx+d*.05,my+gap+d*.12,d*.13,d*.22,'#ff6a7c')}
 if(ex===7){E.forEach((e,n)=>{patch(...e);const s2=n?-1:1;ln(d*.085);c.beginPath();c.moveTo(e[0]-s2*rx*.6,e[1]-ry*.75);c.lineTo(e[0]+s2*rx*.55,e[1]);c.lineTo(e[0]-s2*rx*.6,e[1]+ry*.75);c.stroke()});mouth(d*.4,2,0)}
 if(ex===8)brows(-.08,.14,d*.15);
 if(ex===9){for(const e of E){ell(c,e[0],e[1],rx*.95,ry*.8,'#ff200055');ln(d*.05,'#5a0a0a');c.beginPath();c.moveTo(e[0]-rx,e[1]+ry*.95);c.quadraticCurveTo(e[0],e[1]+ry*1.45,e[0]+rx,e[1]+ry*.95);c.stroke()}brows(-.16,.24,d*.2);mouth(d*.5,2,0)}}
/* ex: 0 cocky, 1 out cold (X eyes), 2 shouting, 3 blink, 4 scared, 5 happy, 6 worn out, 7 hurt, 8 angry */
function paintHead(c,f,ex,im){const k=f.style,h=f.hair,fem=f.g==='f',mask=k===2||k===6,base=mask?f.gear:f.skin;
 if(im)return paintPhoto(c,f,ex,im);
 /* back hair */
 if(k===1){ball(c,-14,10,17,27,h,.2);ball(c,13,11,14,24,h,.14)}
 if(k===5){ball(c,-28,-10,12,17,h,.25);ball(c,-20,-19,6,6,f.trim)}
 if(k===6)for(const q of[-1,1]){c.fillStyle=grad(c,q*18,-28,14,f.trim);c.beginPath();c.moveTo(q*7,-24);c.quadraticCurveTo(q*20,-46,q*27,-43);c.quadraticCurveTo(q*29,-26,q*23,-10);c.fill();c.fillStyle=dark(f.trim,.4);c.beginPath();c.moveTo(q*14,-25);c.quadraticCurveTo(q*21,-38,q*24,-37);c.quadraticCurveTo(q*25,-27,q*21,-17);c.fill()}
 if(!mask){ball(c,-24,4,6.5,9,f.skin);ell(c,-24,4.5,3,5,dark(f.skin,.32))}
 /* skull and jaw */
 c.save();c.translate(-1,0);c.fillStyle=grad(c,0,0,31,base,.36,.42);faceShape(c,fem);c.fill();faceShape(c,fem);c.clip();
 ell(c,-13,13,9,6,mix(base,'#ff4a4a',.24)+'66');ell(c,21,12,7,5.5,mix(base,'#ff4a4a',.24)+'66');
 if(mask){c.fillStyle=grad(c,2,-18,24,f.trim,.3,.3);c.beginPath();c.moveTo(-9,-30);c.lineTo(17,-30);c.quadraticCurveTo(12,-14,6,-5);c.quadraticCurveTo(-2,-14,-9,-30);c.fill();c.strokeStyle=f.trim;c.lineWidth=4;c.beginPath();c.ellipse(-3,0,10.5,11.5,0,0,TAU);c.stroke();c.beginPath();c.ellipse(16,0,9.5,11.5,0,0,TAU);c.stroke();ball(c,9,18,13,9,f.skin,.3,.3);c.strokeStyle='#ffffff55';c.lineWidth=1;c.setLineDash([2,2]);c.beginPath();c.moveTo(-22,12);c.quadraticCurveTo(-14,24,-4,28);c.stroke();c.setLineDash([])}
 if(k===7){c.fillStyle=grad(c,4,20,25,h,.22,.4);c.beginPath();c.moveTo(-26,2);c.quadraticCurveTo(-18,12,-6,12);c.quadraticCurveTo(8,7,22,11);c.lineTo(30,3);c.lineTo(26,34);c.lineTo(-24,34);c.fill();c.strokeStyle=lite(h,.25);c.lineWidth=1;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-16+i*6,18);c.quadraticCurveTo(-13+i*6,24,-12+i*5,29);c.stroke()}}
 c.restore();
 /* eyes */
 const sh=mask?dark(f.gear,.5):dark(f.skin,.45),br=mask?dark(f.trim,.35):dark(h,.25),ey=fem?10:9;
 if(ex===1){ell(c,-3,0,9,9.5,'#fffdf8');ell(c,16,0,7.8,9.5,'#fffdf8');cross(c,-3,0,4.4,2.8);cross(c,16,0,4,2.8)}
 else if(ex===5){c.strokeStyle='#2a0f14';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-10,3);c.quadraticCurveTo(-3,-9,4,3);c.moveTo(10,3);c.quadraticCurveTo(16,-9,23,3);c.stroke()}
 else if(ex===7){c.strokeStyle='#2a0f14';c.lineWidth=3;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-9,-5);c.lineTo(1,0);c.lineTo(-9,5);c.moveTo(22,-5);c.lineTo(12,0);c.lineTo(22,5);c.stroke()}
 else for(const[x,rx]of[[-3,8.4],[16,7.2]]){if(ex===3){c.strokeStyle='#2a0f14';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x-rx+1,1);c.quadraticCurveTo(x,5,x+rx-1,1);c.stroke();continue}
  ell(c,x,.6,rx+1.3,ey+1.2,sh+'70');c.save();c.beginPath();c.ellipse(x,0,rx,ey,0,0,TAU);c.clip();c.fillStyle='#fffdf8';c.fillRect(x-12,-14,24,28);const X=x+1.6,i=EYES[(f.li??f.i)%6],g=c.createRadialGradient(X,2.5,.5,X,0,6.2);g.addColorStop(0,lite(i,.55));g.addColorStop(.55,i);g.addColorStop(1,dark(i,.55));c.fillStyle=g;c.beginPath();c.arc(X,.6,ex===4?2.9:ex===2?4.6:5.7,0,TAU);c.fill();ell(c,X,.6,ex===4?1.7:2.7,ex===4?1.8:2.9,'#120608');ell(c,X-2.1,-2,1.9,2.1,'#fff');ell(c,X+2,3,.9,.9,'#ffffffcc');
  c.fillStyle='#2a082838';c.fillRect(x-12,-14,24,ex===2||ex===4?6:9.5);c.fillStyle=mask?f.gear:mix(f.skin,'#2a0828',.12);c.beginPath();c.moveTo(x-12,-14);c.lineTo(x+12,-14);const tl=ex===4?-13:ex===6?-.5:ex===2?-8:x<0?-4.5:-6.5;c.lineTo(x+12,tl-1);c.quadraticCurveTo(x,tl-3.4,x-12,tl+1.2);c.fill();c.restore();
  c.strokeStyle='#2a0f14';c.lineWidth=fem?2.3:1.7;c.lineCap='round';c.beginPath();const y=ex===4?-9:ex===6?-.2:ex===2?-7.6:x<0?-4:-6;c.moveTo(x-rx+.6,y+1.6);c.quadraticCurveTo(x,y-3.6,x+rx-.6,y);c.stroke();if(fem){c.lineWidth=1.7;const o=x<0?-1:1;c.beginPath();for(const n of[0,1,2]){c.moveTo(x+o*(rx-1.6-n*2.2),y-.4-n*.9);c.lineTo(x+o*(rx+3.4-n*2.4),y-4-n*1.8)}c.stroke()}}
 /* brows: one cocked */
 c.fillStyle=br;const bw=fem?2.6:4.4;for(const[x,a,b,q]of ex===1||ex===4||ex===6?[[-4,-12,-17,1],[17,-17,-12,1]]:ex===5?[[-4,-14,-16,1],[17,-16,-14,1]]:ex===7?[[-4,-13,-10,1],[17,-10,-13,1]]:ex===9?[[-4,-19,-7,1],[17,-7,-19,1]]:ex===2||ex===8?[[-4,-16,-10,1],[17,-10,-16,1]]:[[-4,-12.5,-9,1],[17,-15.5,-17,1]]){c.beginPath();c.moveTo(x-9,a+1);c.quadraticCurveTo(x,Math.min(a,b)-bw-1,x+9,b);c.quadraticCurveTo(x,Math.min(a,b)+bw*.35,x-9,a+1);c.fill()}
 /* nose */
 if(!mask){ell(c,9.6,10.4,5.6,3.8,dark(f.skin,.4)+'77');ball(c,9,8,fem?4.2:5.8,fem?3.7:4.9,mix(f.skin,'#ff7a5a',.14),.5,.28);ell(c,7.4,6.2,1.5,1.1,'#ffffff88')}
 /* mouth */
 const my=k===7?18:17.5;if([1,2,4,5,6,7,9].includes(ex)){c.save();c.beginPath();if(ex===2||ex===5||ex===9){c.moveTo(-3,my-2);c.quadraticCurveTo(9,my-5,20,my-3);c.quadraticCurveTo(18,my+9,8,my+9.5);c.quadraticCurveTo(-1,my+8,-3,my-2)}else c.ellipse(8,my+3,6.5,5.5,0,0,TAU);c.fillStyle='#4d0a18';c.fill();c.clip();ell(c,9,my+9,7,4.5,'#ff6a7c');c.fillStyle='#fffaf0';c.beginPath();c.roundRect(-4,my-6,26,ex===2||ex===5?6.4:4.6,2);c.fill();if(ex===4||ex===7||ex===9){c.beginPath();c.roundRect(-4,my+3,26,7,2);c.fill();if(ex===9){c.strokeStyle='#8c6a62';c.lineWidth=.9;c.beginPath();for(let i=0;i<6;i++){c.moveTo(i*3.6,my-5);c.lineTo(i*3.6,my+9)}c.stroke()}}c.restore();if(ex===1||ex===6)ball(c,11,my+9,3.6,5.4,'#ff6a7c')}
 else{c.save();c.beginPath();c.moveTo(-1,my+1);c.quadraticCurveTo(9,my+4,20,my-4);c.quadraticCurveTo(17,my+6.5,7,my+6);c.quadraticCurveTo(1,my+5,-1,my+1);c.fillStyle='#4d0a18';c.fill();c.clip();c.fillStyle='#fffaf0';c.beginPath();c.moveTo(0,my);c.quadraticCurveTo(9,my+3,20,my-5);c.lineTo(18,my+1);c.quadraticCurveTo(10,my+5.4,1,my+3.6);c.fill();c.restore();c.strokeStyle=sh;c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(20,my-6);c.quadraticCurveTo(22.5,my-4.4,21,my-2);c.stroke();if(fem&&!mask){c.strokeStyle='#d8485e';c.lineWidth=1.8;c.beginPath();c.moveTo(1,my+5.4);c.quadraticCurveTo(9,my+8.4,16,my+3.4);c.stroke()}}
 /* front hair and headwear */
 const strands=(l,q)=>{c.strokeStyle=lite(h,.38);c.lineWidth=q||1.3;c.lineCap='round';for(const p of l){c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[2],p[3],p[4],p[5]);c.stroke()}};
 if(k===0||k===7){c.fillStyle=grad(c,-2,-26,32,h,.3,.4);c.beginPath();c.moveTo(-27,2);c.quadraticCurveTo(-33,-22,-16,-33);c.quadraticCurveTo(2,-45,22,-34);c.quadraticCurveTo(34,-30,28,-15);c.quadraticCurveTo(20,-23,8,-21);c.quadraticCurveTo(-10,-19,-19,-13);c.quadraticCurveTo(-21,-4,-27,2);c.fill();strands([[-18,-21,-6,-36,14,-33],[-11,-22,2,-34,22,-28],[-24,-10,-25,-22,-14,-30]])}
 if(k===1||k===5){c.fillStyle=grad(c,-4,-24,33,h,.32,.4);c.beginPath();c.moveTo(-28,6);c.quadraticCurveTo(-36,-24,-8,-35);c.quadraticCurveTo(24,-39,29,-13);c.quadraticCurveTo(30,-4,27,1);c.quadraticCurveTo(24,-14,12,-21);c.quadraticCurveTo(-3,-10,-20,-10);c.quadraticCurveTo(-23,-2,-28,6);c.fill();strands([[10,-23,-6,-14,-22,-14],[8,-28,-12,-24,-26,-10],[14,-26,24,-20,26,-8]])}
 if(k===3){c.fillStyle=grad(c,0,-28,32,h,.34,.42);c.beginPath();c.moveTo(-26,-2);c.quadraticCurveTo(-33,-14,-31,-30);c.quadraticCurveTo(-23,-27,-20,-22);c.quadraticCurveTo(-20,-38,-14,-46);c.quadraticCurveTo(-7,-38,-5,-28);c.quadraticCurveTo(0,-42,8,-49);c.quadraticCurveTo(11,-38,11,-28);c.quadraticCurveTo(18,-38,27,-41);c.quadraticCurveTo(28,-26,26,-13);c.quadraticCurveTo(14,-23,0,-20);c.quadraticCurveTo(-16,-18,-26,-2);c.fill();strands([[-14,-22,-14,-34,-13,-41],[3,-24,4,-36,7,-43],[17,-22,20,-32,25,-37],[-26,-14,-28,-20,-29,-26]])}
 if(k===4){c.fillStyle=grad(c,-3,-26,33,f.gear,.4,.4);c.beginPath();c.moveTo(-28,-9);c.quadraticCurveTo(-30,-40,2,-40);c.quadraticCurveTo(27,-38,27,-14);c.quadraticCurveTo(0,-20,-28,-9);c.fill();c.strokeStyle=dark(f.gear,.35);c.lineWidth=1.2;c.beginPath();c.moveTo(2,-40);c.quadraticCurveTo(-8,-28,-8,-15);c.moveTo(2,-40);c.quadraticCurveTo(14,-30,13,-17);c.stroke();ball(c,2,-40,3,2.4,f.trim);c.fillStyle=grad(c,20,-16,24,f.trim,.4,.4);c.beginPath();c.moveTo(-8,-17);c.quadraticCurveTo(14,-24,40,-14);c.quadraticCurveTo(43,-9,35,-9);c.quadraticCurveTo(16,-16,-6,-12);c.fill();ball(c,-26,-3,4,8,h)}
}
/* Heads are painted once per expression, then stamped */
const HEADS=new Map,HS=3.1;
/* nobody is shown before their entrance */
function mystery(c){ball(c,0,-3,29,33,'#5b6070',.3,.55);c.font='700 46px "Passion One",Impact,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#20131f';c.strokeText('?',1,13);c.fillStyle='#ffd21f';c.fillText('?',1,13)}
/* the vein and steam of someone who has had enough */
function fury(c){c.lineCap='round';for(const[col,w]of[['#fff',5.5],['#d1001f',3]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.moveTo(23+a*2,-30+b*6.5);c.quadraticCurveTo(23+a*2.4,-30+b*2.4,23+a*6.5,-30+b*2)}c.stroke()}for(const[x,y,q]of[[-36,-20,5],[-41,-27,4],[37,-10,5],[42,-17,3.6]])ell(c,x,y,q,q*.85,'#ffffffd0')}
function head(c,f,ko,ex=ko?1:0){if(f.hide){const m=c.getTransform();c.save();if(m.a*m.d-m.b*m.c<0)c.scale(-1,1);mystery(c);c.restore();return}const im=pic(f.ph0),id=[im?f.ph0.length+f.ph0.slice(-60)+f.shp+f.mk:'',f.style,f.skin,f.gear,f.trim,f.hair,f.g,f.li??f.i,ex].join();let s=HEADS.get(id);
 if(!s){if(HEADS.size>210)HEADS.delete(HEADS.keys().next().value);s=document.createElement('canvas');s.width=100*HS;s.height=100*HS;const x=s.getContext('2d');x.scale(HS,HS);x.translate(48,56);paintHead(x,f,ex,im);if(ex===9){if(!im){x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,-45,0,30);g.addColorStop(0,'#ff1400aa');g.addColorStop(1,'#ff140018');x.fillStyle=g;x.fillRect(-48,-56,100,100);x.globalCompositeOperation='source-over'}fury(x)}HEADS.set(id,s)}
 c.imageSmoothingQuality='high';if(im){const m=c.getTransform();if(m.a*m.d-m.b*m.c<0){c.save();c.scale(-1,1);c.drawImage(s,-48,-56,100,100);c.restore();return}}c.drawImage(s,-48,-56,100,100)}
const PA={cheer:-1.9,guard:-1.2,idle:-1.2,wind:-2.5,swing:.05,punch:-.15,upper:-1.3,walk:-1};
function glove(c,x,y,q){ball(c,x,y,q,q*.92,'#e01f3d',.5,.5);ball(c,x-q*.35,y-q*.5,q*.44,q*.36,'#f0455a');ell(c,x-q*.3,y-q*.62,q*.16,q*.1,'#ffffffaa');c.fillStyle='#fff';c.beginPath();c.roundRect(x-q*1.15,y-q*.45,q*.38,q*.95,3);c.fill()}
function stick(c,x,y,a,len,col,w){const X=x+Math.cos(a)*len,Y=y+Math.sin(a)*len;limb(c,'#2b0209',w+3,x-Math.cos(a)*10,y-Math.sin(a)*10,X,Y);limb(c,col,w,x-Math.cos(a)*10,y-Math.sin(a)*10,X,Y)}
function slipper(c,q){c.fillStyle='#1f7ae0';c.beginPath();c.ellipse(0,0,q,q*.42,0,0,TAU);c.fill();limb(c,'#fff',q*.13,-q*.1,-q*.3,q*.5,0,-q*.1,q*.3)}
function chair(c){limb(c,'#2b0209',9,8,-12,74,-20,78,22,10,14,8,-12);limb(c,'#c9ced8',5,8,-12,74,-20,78,22,10,14,8,-12);c.fillStyle='#1f7ae0';c.beginPath();c.moveTo(38,-12);c.lineTo(68,-15);c.lineTo(71,16);c.lineTo(40,11);c.fill();limb(c,'#c9ced8',5,-22,12,30,-10)}
function scooter(c,col,t){for(const X of[-44,52]){ell(c,X,-13,17,17,'#1a1a22');ell(c,X,-13,8,8,'#c9ced8');limb(c,'#1a1a22',2,X-7*Math.cos(t*30),-13-7*Math.sin(t*30),X+7*Math.cos(t*30),-13+7*Math.sin(t*30))}
 c.fillStyle='#1a1a22';c.beginPath();c.roundRect(-58,-62,56,11,6);c.fill();c.fillStyle=col;c.beginPath();c.moveTo(-64,-54);c.quadraticCurveTo(-40,-60,-8,-50);c.lineTo(4,-24);c.lineTo(28,-24);c.lineTo(36,-84);c.quadraticCurveTo(50,-90,54,-74);c.lineTo(60,-36);c.quadraticCurveTo(60,-28,48,-30);c.lineTo(38,-14);c.lineTo(-22,-14);c.quadraticCurveTo(-30,-36,-64,-38);c.fill();c.fillStyle='#ffffff40';c.beginPath();c.moveTo(-58,-52);c.lineTo(-12,-48);c.lineTo(-8,-42);c.lineTo(-58,-45);c.fill();ell(c,55,-66,7,9,'#fff3b0');limb(c,'#1a1a22',5,40,-84,34,-100,26,-98)}
function prop(c,f,x,y,k){const a=PA[k]??-1.2;
 if(f.prop==='folding chair'){c.save();c.translate(x,y);c.rotate(a);chair(c);c.restore()}
 if(f.prop==='fireworks'){c.save();c.translate(x,y);c.rotate(k==='aim'?0:-Math.PI/2);c.fillStyle='#d5162f';c.beginPath();c.roundRect(-14,-13,70,26,5);c.fill();for(let i=0;i<3;i++){c.fillStyle=['#ffd21f','#fff','#ffd21f'][i];c.fillRect(-4+i*20,-13,8,26)}c.restore()}
 if(f.prop==='bat'){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#8a5a2b';c.beginPath();c.moveTo(-14,-4);c.lineTo(20,-4);c.quadraticCurveTo(50,-13,92,-12);c.quadraticCurveTo(102,0,92,12);c.quadraticCurveTo(50,13,20,4);c.lineTo(-14,4);c.fill();c.fillStyle='#e0b06a';c.beginPath();c.moveTo(20,-3);c.quadraticCurveTo(50,-11,90,-10);c.lineTo(90,2);c.lineTo(20,1);c.fill();c.restore()}
 if(f.prop==='arnis')stick(c,x,y,a,64,'#d9a441',7);
 if(f.prop==='tsinelas'){c.save();c.translate(x+6,y-8);c.rotate(a);slipper(c,26);c.restore()}
 if(f.prop==='bazooka'){const up=k==='cheer';c.save();c.translate(up?6:22,up?-196:-112);c.fillStyle='#2b0209';c.beginPath();c.roundRect(-62,-17,136,34,8);c.fill();c.fillStyle='#19a974';c.beginPath();c.roundRect(-58,-13,122,26,6);c.fill();c.fillStyle='#ffd21f';c.fillRect(-22,-13,12,26);c.fillRect(30,-13,8,26);c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(62,-13);c.lineTo(82,-23);c.lineTo(82,23);c.lineTo(62,13);c.fill();c.restore()}
 if(f.prop==='water gun'){c.save();c.translate(x,y-6);if(k==='cheer')c.rotate(-1.2);c.fillStyle='#ff7a1a';c.beginPath();c.roundRect(-16,-10,62,18,6);c.fill();c.fillRect(-10,0,13,24);ell(c,8,-18,17,12,'#4fc3ff');c.fillStyle='#b5e61d';c.fillRect(46,-7,14,12);c.restore()}}
function boot(c,col,w,x,l){tube(c,col,w,x,-20-l,x,-9-l,x+7,-7-l);limb(c,dark(col,.68),w*.24,x-w*.36,.6-l,x+7+w*.38,.6-l);limb(c,lite(col,.5),1.6,x-w*.3,-22-l,x+w*.34,-22-l);limb(c,'#ffffffaa',1.3,x+1,-14-l,x+w*.36,-12-l)}
function mitt(c,x,y,q,col){ball(c,x,y,q,q*.95,col,.5,.42);ell(c,x-q*.34,y-q*.42,q*.26,q*.18,'#ffffff77');c.strokeStyle=dark(col,.4);c.lineWidth=1.3;c.beginPath();c.arc(x+q*.25,y+q*.1,q*.5,-1,1.1);c.stroke()}
const MOOD={ko:1,hit:7,hang:4,fly:4,held:4,tired:6,champ:5,cheer:5,dance:5,call:2,punch:2,kick:2,upper:2,lift:2,swing:2,wind:8,aim:8,blast:2,slam:2,ride:5,charge:2};
const mood=(k,f,t)=>MOOD[k]??((t*.8+f.ph)%3.3<.11?3:state==='run'&&(k==='guard'||k==='walk')&&f.status==='in'&&ring.length&&!f.ref?8:0);
const BW=[.6,.8,1,1.32,1.68],LW=[.6,.8,1,1.14,1.32];
function body(c,f,t){const G=f.giant||0,wk=f.pose==='walk',q=wk?Math.sin(f.ph*9):0,b=Math.sin(t*4+f.ph)*2,sk=G?'#d8402a':f.skin,fem=f.g==='f',m=lerp(BW[f.b],1.2,G),l=lerp(LW[f.b],1.95,G),
  sw=(fem?21:25)*lerp(f.b<2?.84+f.b*.06:1+(f.b-2)*.12,fem?2.05:1.8,G),w=25*m*(fem?.92:1),hip=9*clamp(m,.8,1.6),wd=(m-1)*9;
 let fb=-14+q*17-wd,ff=14-q*17+wd,lb=wk?Math.max(0,q)*8:0,lf=wk?Math.max(0,-q)*8:0,hb=[-34,-74],hf=[34,-74],ub=0;
 const k=f.pose;
 if(k==='idle'){hb=[-31,-64+b];hf=[31,-64+b]}
 if(k==='guard'){hb=[8,-96+b];hf=[36,-92-b]}
 if(k==='walk'){hb=[-26-q*14,-72];hf=[26+q*14,-72]}
 if(k==='flex'){hb=[-42,-124+b*2];hf=[42,-124-b*2]}
 if(k==='cheer'||k==='lift'||k==='champ'){hb=[-24,-176+b*2];hf=[28,-176-b*2]}
 if(k==='punch'){hb=[6,-90];hf=[60,-100];ub=.12}
 if(k==='hit'){hb=[-10,-66];hf=[14,-66];ub=-.28}
 if(k==='kick'){ff=62;lf=66;hb=[-40,-110];hf=[18,-70];ub=-.3}
 if(k==='fly'||k==='ko'){hb=[-40,-128];hf=[42,-126];fb=-24;ff=24}
 if(k==='dance'){const d=Math.sin(t*9);hb=[-36,-100+d*32];hf=[36,-100-d*32];ub=d*.12}
 if(k==='upper'){hb=[4,-84];hf=[42,-150];ub=-.12}
 if(k==='wind'){hb=[-26,-118];hf=[-14,-126];ub=-.25}
 if(k==='swing'){hb=[40,-88];hf=[62,-94];ub=.22}
 if(k==='aim'){hb=[24,-92];hf=[50,-94]}
 if(k==='hang'){const u=Math.sin(t*16+f.ph)*5;hb=[-24,-168];hf=[24,-168];fb=-10+u*2;ff=10+u*2;lb=Math.abs(u)*2;lf=4}
 if(k==='ride'){hb=[30,-94];hf=[38,-96];fb=2;ff=16;lb=20;lf=20;ub=.08}
 if(k==='charge'){hb=[-34,-70];hf=[-22,-80];ub=-.14}
 if(k==='blast'){hb=[50,-92];hf=[56,-102];ub=.1;fb-=10;ff+=10}
 if(k==='slam'){hb=[-12,-176];hf=[26,-176]}
 if(k==='held'){const u=f.up||0;hf=[lerp(58,46,u),lerp(-72,-168,u)];hb=[-30,-66]}
 if(k==='ref'){const l1=f.ul||0,r1=f.ur||0;hb=[-lerp(58,46,l1),lerp(-72,-168,l1)];hf=[lerp(58,46,r1),lerp(-72,-168,r1)]}
 if(k==='call'){hb=[-46,-150];hf=[46,-150]}
 const pant=Math.sin(t*7+f.ph*3);
 if(k==='tired'){hb=[4,-46];hf=[30,-48];ub=.42+pant*.05;fb-=6;ff+=6}
 if(hb[0]<0)hb[0]-=(w-25)*.7;if(hf[0]>0)hf[0]+=(w-25)*.7;
 if(G){const sp=(v,i)=>{v[0]+=Math.sign(v[0]||1)*16*G};sp(hb);sp(hf);fb-=7*G;ff+=7*G;for(let i=0;i<14;i++){const u=(t*1.6+i*.37)%1,X=Math.sin(i*2.4)*62;c.globalAlpha=(1-u)*.55;ell(c,X,-20-u*170,9*(1-u)+3,20*(1-u)+4,i%2?'#ffd21f':'#ff3b1a')}c.globalAlpha=1}
 if(f.cape&&f.layer!=='out'){const g=c.createLinearGradient(-50,0,24,0);g.addColorStop(0,dark(f.trim,.1));g.addColorStop(.35,lite(f.trim,.2));g.addColorStop(.6,f.trim);g.addColorStop(1,dark(f.trim,.55));c.fillStyle=g;c.beginPath();c.moveTo(-20,-104);c.lineTo(20,-104);c.quadraticCurveTo(26,-50,18+b*2,-18);c.lineTo(-44-wd-b*3-(wk?8:0),-20);c.quadraticCurveTo(-28-wd,-60,-20,-104);c.fill()}
 tube(c,sk,16*l,-hip,-54,(fb-hip)/2-3,-30-lb/2,fb,-12-lb);boot(c,f.trim,17*Math.max(.8,l),fb,lb);
 tube(c,sk,16*l,hip,-54,(hip+ff)/2+3,-31-lf/2,ff,-12-lf);boot(c,f.trim,17*Math.max(.8,l),ff,lf);
 if(k==='ride')scooter(c,f.trim==='#2b2b33'?'#e02b2b':f.trim,t);
 c.save();c.translate(0,-54);c.rotate(ub);c.translate(0,54);
 tube(c,sk,14*l,4-sw,-98,(-sw+hb[0])/2-9,(-98+hb[1])/2+4,...hb);if(f.prop==='gloves')glove(c,hb[0],hb[1],19);else mitt(c,hb[0],hb[1],10.5,f.trim);if(f.prop==='arnis')stick(c,hb[0],hb[1],PA[k]??-1.2,64,'#d9a441',7);
 tube(c,dark(sk,.16),15*Math.max(.8,l),0,-112,0,-100);
 const torso=()=>{c.beginPath();c.moveTo(8-sw,-108);c.lineTo(sw-8,-108);c.quadraticCurveTo(sw,-108,sw,-97);c.bezierCurveTo(sw,-88,w*1.1,-84,w,-62);c.quadraticCurveTo(w,-47,w*.7,-46);c.lineTo(-w*.7,-46);c.quadraticCurveTo(-w,-47,-w,-62);c.bezierCurveTo(-w*1.1,-84,-sw,-88,-sw,-97);c.quadraticCurveTo(-sw,-108,8-sw,-108)};
 c.fillStyle=sideG(c,Math.max(w,sw)*1.02,f.gear);torso();c.fill();c.save();torso();c.clip();ell(c,0,-110,12,13,sk);c.fillStyle=f.trim;c.fillRect(-60,-68,120,6);if(f.ref){c.fillStyle='#15151c';for(let X=-45;X<50;X+=15)c.fillRect(X,-110,7,66)}else if((f.li??f.i)%2)c.fillRect(-5,-97,10,30);else{c.beginPath();c.moveTo(-60,-84);c.lineTo(60,-96);c.lineTo(60,-88);c.lineTo(-60,-76);c.fill()}
 {const g=c.createLinearGradient(0,-108,0,-46);g.addColorStop(0,'#2a082855');g.addColorStop(.2,'#2a082800');g.addColorStop(.72,'#2a082800');g.addColorStop(1,'#2a082866');c.fillStyle=g;c.fillRect(-90,-110,180,66);const q=c.createLinearGradient(-w,0,w*1.05,0);q.addColorStop(0,'#fff4dc00');q.addColorStop(.28,'#fff4dc3c');q.addColorStop(.5,'#fff4dc00');q.addColorStop(.75,'#2a082800');q.addColorStop(1,'#2a08287a');c.fillStyle=q;c.fillRect(-90,-110,180,66);if(f.b>2&&!G)ell(c,-w*.2,-72,w*.5,13,'#fff4dc22')}c.restore();
 if(fem){c.fillStyle=sideG(c,w+8,f.trim);c.beginPath();c.moveTo(-w*.98,-64);c.lineTo(w*.98,-64);c.lineTo(w+9,-38);c.quadraticCurveTo(0,-31,-w-9,-38);c.fill();c.strokeStyle=dark(f.trim,.35);c.lineWidth=1.6;c.beginPath();for(const u of[-.6,-.2,.2,.6]){c.moveTo(w*u*.9,-60);c.lineTo((w+8)*u*1.1,-37)}c.stroke()}
 else{c.fillStyle=sideG(c,w,f.trim);c.beginPath();c.roundRect(-w*.98,-60,w*1.96,20,[2,2,9,9]);c.fill()}
 if(G>.5){c.strokeStyle='#00000040';c.lineWidth=3;c.beginPath();c.moveTo(-sw*.75,-90);c.quadraticCurveTo(-sw*.3,-78,0,-88);c.quadraticCurveTo(sw*.3,-78,sw*.75,-90);c.stroke()}
 if(k==='champ'){c.fillStyle='#ffd21f';c.beginPath();c.roundRect(-w-3,-78,w*2+6,18,5);c.fill();ell(c,2,-69,14,13,'#ffe98a');ell(c,2,-69,7,6,'#a30f26')}
 c.save();c.translate(2,-130+(k==='tired'?pant*2:0));head(c,f,k==='ko'||k==='hit',f.emo??mood(k,f,t));
 if(k==='tired')for(const[x,y,n]of[[-34,-16,0],[34,-24,.5],[-26,-40,.8]]){const u=(t*1.3+n+f.ph)%1;c.globalAlpha=1-u;ell(c,x*(1+u*.3),y+u*26,3.6,5.5,'#8fd8ff')}
 if(k==='ko')for(let i=0;i<3;i++){const u=t*4+i*TAU/3;ell(c,Math.cos(u)*30,-48+Math.sin(u)*8,5,5,'#ffd21f')}
 c.restore();
 tube(c,sk,14*l,sw-4,-98,(sw+hf[0])/2+8,(-98+hf[1])/2+5,...hf);if(f.prop)prop(c,f,hf[0],hf[1],k);if(f.prop==='gloves')glove(c,hf[0],hf[1],21);else mitt(c,hf[0],hf[1],11.5,f.trim);
 c.restore()}
function drawF(c,f,t){if(!f.on||f.a<=0)return;if(f.fly){const p=P(f.x,f.y,f.z),s=p.s*f.big;c.save();c.translate(p.x,p.y);c.scale(s,s);c.translate(0,-70);c.rotate(f.rot);c.translate(0,70);body(c,f,t);c.restore();return}const floor=f.layer==='ring'?0:-80,sh=P(f.x,f.y,floor),p=P(f.x,f.y,f.z),s=p.s*f.big*1.02;
 c.globalAlpha=.28*f.a;ell(c,sh.x,sh.y,40*sh.s*(1-clamp((f.z-floor)/400,0,.6)),11*sh.s,'#2b0209');
 c.globalAlpha=f.a;c.save();c.translate(p.x,p.y);c.scale(s,s);if(f.rot){c.translate(0,-70);c.rotate(f.rot);c.translate(0,70)}c.scale(f.dir,1);body(c,f,t);c.restore();c.globalAlpha=1}

/* ---------- arena art, drawn once ---------- */
function arena(){const c=document.createElement('canvas');c.width=3200;c.height=1300;const x=c.getContext('2d');x.translate(800,200);
 let gr=x.createLinearGradient(0,-200,0,900);gr.addColorStop(0,'#3a0310');gr.addColorStop(.45,'#7a0a1e');gr.addColorStop(1,'#8f0d22');x.fillStyle=gr;x.fillRect(-800,-200,3200,1300);
 let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647,sh=['#4a0513','#5c0819','#6d0b1f','#3d0410','#821027'];
 for(let r=0;r<17;r++){const y=70+r*r*1.15+r*17,s=.42+r*.055;for(let X=-820+rn()*30;X<2420;X+=46*s+rn()*16){const lim=r*31+70;if(Math.abs(X-800)<230+0*lim&&y<330)continue;if(y>330&&Math.abs(X-800)<430+(y-330)*.75)continue;const col=sh[rn()*5|0],hy=y+rn()*9;x.fillStyle=col;x.beginPath();x.roundRect(X-19*s,hy+10*s,38*s,60*s,12*s);x.fill();ell(x,X,hy,12.5*s,14*s,rn()<.22?'#c98757':rn()<.3?'#a5623c':col);if(rn()<.13){limb(x,col,8*s,X+13*s,hy+20*s,X+24*s,hy-22*s);if(rn()<.5){x.fillStyle=rn()<.5?'#ffd21f':'#fff';x.fillRect(X+4*s,hy-46*s,42*s,24*s)}}}}
 /* floor */
 const q=(col,...p)=>{x.fillStyle=col;x.beginPath();p.forEach(([a,b,z],i)=>{const o=P(a,b,z);i?x.lineTo(o.x,o.y):x.moveTo(o.x,o.y)});x.fill()};
 gr=x.createLinearGradient(0,330,0,900);gr.addColorStop(0,'#5e0716');gr.addColorStop(1,'#430410');q(gr,[-1.75,-2,-80],[1.75,-2,-80],[2.3,2.6,-80],[-2.3,2.6,-80]);
 limb(x,'#fff',6,P(-1.75,-2,-40).x,P(-1.75,-2,-40).y,P(-1.95,2.6,-40).x,P(-1.95,2.6,-40).y);limb(x,'#fff',6,P(1.75,-2,-40).x,P(1.75,-2,-40).y,P(1.95,2.6,-40).x,P(1.95,2.6,-40).y);
 /* ramp + stage */
 q('#d9213c',[-.34,-3.3,-80],[.34,-3.3,-80],[.34,-1,-80],[-.34,-1,-80]);
 for(const s of[-.34,.34]){const a=P(s,-3.3,-80),b=P(s,-1,-80);limb(x,'#ffd21f',5,a.x,a.y,b.x,b.y)}
 x.fillStyle='#2b0209';x.beginPath();x.roundRect(560,22,480,262,14);x.fill();x.fillStyle='#c4183a';x.fillRect(560,268,480,16);
 for(const X of[520,1052]){x.fillStyle='#380310';x.fillRect(X,40,28,250);for(let i=0;i<7;i++)ell(x,X+14,60+i*34,8,8,'#ffe98a')}
 return c}
const bg=arena();
function ringBase(c){const q=(col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([a,b,z],i)=>{const o=P(a,b,z);i?c.lineTo(o.x,o.y):c.moveTo(o.x,o.y)});c.fill()};
 q('#0003',[-1.1,-1.05,-80],[1.1,-1.05,-80],[1.12,1.22,-80],[-1.12,1.22,-80]);
 q('#d5162f',[-1.05,1.05,0],[1.05,1.05,0],[1.05,1.05,-86],[-1.05,1.05,-86]);
 q('#ffd21f',[-1.05,1.05,0],[1.05,1.05,0],[1.05,1.05,-9],[-1.05,1.05,-9]);
 const m=P(0,1.05,-60);c.fillStyle='#fff';c.font='700 54px "Passion One",Impact,sans-serif';c.textAlign='center';c.fillText('RAFFLE RUMBLE',800,m.y-3);c.font='400 18px "Passion One",Impact,sans-serif';c.fillText('creator: natdionisio',800,m.y+18);
 q('#c9ced8',[-1.05,-1.05,0],[1.05,-1.05,0],[1.05,1.05,0],[-1.05,1.05,0]);
 const a=P(0,-1),b=P(0,1),gr=c.createLinearGradient(0,a.y,0,b.y);gr.addColorStop(0,'#dfe5ee');gr.addColorStop(1,'#ffffff');q(gr,[-.98,-.98,0],[.98,-.98,0],[.98,.98,0],[-.98,.98,0]);
 const o=P(0,0);c.strokeStyle='#d5162f';c.lineWidth=9;c.beginPath();c.ellipse(o.x,o.y,190,80,0,0,TAU);c.stroke();c.fillStyle='#d5162f';c.font='700 92px "Passion One",Impact,sans-serif';c.save();c.translate(o.x,o.y+27);c.scale(1,.62);c.fillText('RR',0,12);c.restore()}
const ROPE=['#e02b2b','#ffffff','#1f5fd0'];
function rope(c,x1,y1,x2,y2,sag){[38,68,98].forEach((z,i)=>{const a=P(x1,y1,z),b=P(x2,y2,z),m=(a.y+b.y)/2+sag;for(const[w,col,d]of[[8,'#0004',2],[6,ROPE[i],0]]){c.strokeStyle=col;c.lineWidth=w*(a.s+b.s)/2;c.beginPath();c.moveTo(a.x,a.y+d);c.quadraticCurveTo((a.x+b.x)/2,m+d,b.x,b.y+d);c.stroke()}})}
function post(c,x,y){const a=P(x,y,-8),b=P(x,y,116);limb(c,'#2b0209',17*a.s,a.x,a.y,b.x,b.y);limb(c,'#ffd21f',9*a.s,b.x-1,b.y+4,b.x-1,P(x,y,28).y);ell(c,b.x,b.y,11*a.s,8*a.s,'#fff')}

/* ---------- view ---------- */
let W=0,H=0,dpr=1,vs=1;const cam={r:0,tr:0,x:800,y:450,z:1,tx:800,ty:450,tz:1};
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;vs=Math.min(W/1190,H/900)};
const ro=new ResizeObserver(size);ro.observe(cv);size();
let follow=null,slow=1,frozen=false,bars=0,board=null,level=1,lines=0,flash=0,clock=null,shots=[],REF=null,hl=null,hlF=null,hlk=0,beat=0,beatN=0,going=false;
const look=(x=800,y=450,z=1)=>{follow=null;cam.tr=0;cam.tx=x;cam.ty=y;cam.tz=z};
/* the one using a power keeps the colour, and is furious */
const power=f=>{hl=hlF=f;f.emo=9},calmDown=f=>{f.emo=undefined;if(hl===f)hl=null};
const chase=(f,z,up=80,tilt=0)=>{cam.tr=calm?0:tilt;follow=()=>{const p=P(f.x,f.y,Math.max(f.z,-60));cam.tx=p.x;cam.ty=p.y-up*p.s;cam.tz=z}};
function grid(l,x,y,w,h){let best=0,cols=1;for(let c=1;c<=Math.max(1,l.length);c++){const u=Math.min(w/c,h/Math.ceil(l.length/c)/1.24);if(u>best){best=u;cols=c}}best=Math.min(best,h/1.24,190);const rows=Math.ceil(l.length/cols),out=new Map;
 l.forEach((f,i)=>{const r=i/cols|0,n=Math.min(cols,l.length-r*cols);out.set(f,{x:x+w/2+(i%cols-(n-1)/2)*best,y:y+h/2+(r-(rows-1)/2)*best*1.24,u:best})});return out}
function spots(gone){const live=F.filter(f=>f.status!=='out'&&!gone.includes(f)),dead=F.filter(f=>gone.includes(f)).sort((a,b)=>a.place-b.place),t=H*.15,h=H*.68,dh=h*(dead.length>14?.36:.24),m=W*.03;
 return new Map([...grid(live,m,t,W-2*m,h-dh-H*.03),...grid(dead,m,t+h-dh,W-2*m,dh)])}
function drawBoard(c){const b=board;c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=b.a;c.fillStyle='#a30f26';c.fillRect(0,0,W,H);const dh=(b.gone1.length>14?.36:.24)*H*.68;c.fillStyle='#5c0615';c.fillRect(0,H*.83-dh-H*.015,W,H);
 c.fillStyle='#fff';c.textAlign='center';const n=b.k>.5?b.n-1:b.n,ti=n===1?'May nanalo na!':`${n} pa ang lumalaban`;fit(c,ti,W*.9,H*.1);c.fillText(ti,W/2,H*.108);
 const k=b.k*b.k*(3-2*b.k),L=F.slice().sort((p,q)=>(p===b.v)-(q===b.v));
 for(const f of L){const p=b.from.get(f),q=b.to.get(f);if(!p||!q)continue;const v=f===b.v,x=lerp(p.x,q.x,k),y=lerp(p.y,q.y,k),pop=v?1+.35*Math.sin(clamp(b.x,0,1)*Math.PI/2)*(1-k):1,u=lerp(p.u,q.u,k)*pop,dead=v||f.status==='out',w=u*.92,h=u*1.14;
  c.save();c.translate(x,y);c.globalAlpha=b.a*(dead&&!v?.75:1);c.fillStyle=dead?(v&&b.k<.5?'#fff':'#7f0b1e'):'#ffd21f';c.beginPath();c.roundRect(-w/2,-h/2,w,h,u*.09);c.fill();
  c.save();c.translate(0,-u*.06);c.scale(u/112,u/112);head(c,f,dead);c.restore();
  const px=u*.2;c.fillStyle=dead&&!(v&&b.k<.5)?'#fff':'#2b0209';fit(c,f.name,w*.92,px);c.fillText(f.name,0,h/2-u*.09);
  const xk=v?b.x:dead?1:0;if(xk>0){c.strokeStyle='#ff2744';c.lineCap='round';c.lineWidth=u*.1;const e=u*.36,a=clamp(xk*2,0,1),d=clamp(xk*2-1,0,1);c.beginPath();c.moveTo(-e,-e-u*.05);c.lineTo(-e+2*e*a,-e-u*.05+2*e*a);if(d){c.moveTo(e,-e-u*.05);c.lineTo(e-2*e*d,-e-u*.05+2*e*d)}c.stroke()}
  c.restore()}c.globalAlpha=1}
const fit=(c,s,max,px)=>{do c.font=`700 ${px}px "Passion One",Impact,sans-serif`;while(c.measureText(s).width>max&&(px-=1)>5)};
function tron(c){c.save();c.beginPath();c.roundRect(572,34,456,226,6);c.clip();const m=screen.mode;
 c.fillStyle=m==='enter'||m==='win'?'#ffd21f':m==='out'?'#fff':'#e01f3d';c.fillRect(572,34,456,226);c.textAlign='center';
 const f=screen.f;
 if(m==='enter'||m==='win'||m==='out'){c.fillStyle=m==='out'?'#ffd9dc':'#fff3b0';c.save();c.translate(672,150);if(!calm)c.rotate(T*.4);for(let i=0;i<10;i++){c.rotate(TAU/10);c.beginPath();c.moveTo(0,0);c.lineTo(600,-70);c.lineTo(600,70);c.fill()}c.restore();
  c.save();c.translate(668,154);c.scale(2.25,2.25);head(c,f,m==='out',m==='out'?1:m==='win'?5:0);c.restore();
  c.fillStyle='#a30f26';fit(c,m==='enter'?'Number '+f.num:m==='win'?'PANALO!':'TANGGAL!',240,m==='out'?84:52);c.fillText(m==='enter'?'Number '+f.num:m==='win'?'PANALO!':'TANGGAL!',878,126);
  c.fillStyle='#2b0209';fit(c,f.name,270,62);c.fillText(f.name,878,196)}
 else{const left=F.filter(f=>f.status!=='out').length;c.fillStyle='#fff';fit(c,'9',400,150);c.fillText(left,800,176);c.font='700 38px "Passion One",Impact,sans-serif';c.fillText(state==='idle'?'fighters':'natitira',800,226)}
 c.restore()}
function tags(c,list){const px=Math.max(23/Math.max(1,cam.z*.8),12.5/(vs*cam.z)),done=[];c.font=`700 ${px}px "Passion One",Impact,sans-serif`;c.textAlign='center';
 for(const f of[...list].sort((a,b)=>b.y-a.y)){const p=P(f.x,f.y,f.z),lying=f.pose==='ko',w=c.measureText(f.name).width+16,h=px*1.12;let y=p.y-(lying?112:f.pose==='champ'?212:176)*p.s*f.big-h/2,x=p.x,n=0;
  while(n++<9&&done.some(d=>Math.abs(d.x-x)<(d.w+w)/2&&Math.abs(d.y-y)<h))y-=h*.55;done.push({x,y,w});
  c.globalAlpha=f.a;c.fillStyle=f.status==='out'?'#a30f26':f.status==='win'?'#ffd21f':'#2b0209';c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,6);c.fill();c.fillStyle=f.status==='win'?'#2b0209':'#fff';c.fillText(f.name,x,y+px*.34);c.globalAlpha=1}}
function render(){const c=g;c.setTransform(1,0,0,1,0,0);c.fillStyle='#430410';c.fillRect(0,0,cv.width,cv.height);
 const k=dpr*vs*cam.z,j=shake>0&&!calm?shake:0,cr=Math.cos(cam.r)*k,sr=Math.sin(cam.r)*k,ox=cam.x+R(-j,j),oy=cam.y+R(-j,j);c.setTransform(cr,sr,-sr,cr,cv.width/2-ox*cr+oy*sr,cv.height/2-ox*sr-oy*cr);
 c.drawImage(bg,-800,-200);tron(c);
 const ent=screen.mode==='enter'?screen.f:null;
 if(ent){const p=P(ent.x,ent.y,ent.z);c.fillStyle='#fff3b03a';c.beginPath();c.moveTo(p.x-14,-200);c.lineTo(p.x+14,-200);c.lineTo(p.x+80*p.s,p.y);c.lineTo(p.x-80*p.s,p.y);c.fill();ell(c,p.x,p.y,80*p.s,22*p.s,'#fff3b05c')}
 const L=l=>(REF?[...F,REF]:F).filter(f=>f.on&&f.layer===l).sort((a,b)=>a.y-b.y);
 L('ramp').forEach(f=>drawF(c,f,T));ringBase(c);
 rope(c,-.97,-.97,.97,-.97,2);post(c,-.97,-.97);post(c,.97,-.97);rope(c,-.97,-.97,-.97,.97,4);rope(c,.97,-.97,.97,.97,4);
 const inR=L('ring');inR.forEach(f=>drawF(c,f,T));
 rope(c,-.97,.97,.97,.97,7);post(c,-.97,.97);post(c,.97,.97);
 const paintShots=()=>{for(const b of shots){const p=P(b.x,b.y,b.z);
  if(b.k==='beam'){const q=P(b.x2,b.y2,b.z2),j=1+.18*Math.sin(T*70);for(const[m,col]of[[1.9,b.c+'55'],[1.25,b.c],[.6,'#ffffff']])limb(c,col,b.w*m*j,p.x,p.y,q.x,q.y);if(b.w>20){ell(c,q.x,q.y,b.w*1.3*j,b.w*1.3*j,b.c+'88');ell(c,q.x,q.y,b.w*.8,b.w*.8,'#fff')}continue}
  if(b.k==='orb'){const q=b.q*(1+.12*Math.sin(T*50));ell(c,p.x,p.y,q*2.1,q*2.1,'#4fc3ff44');ell(c,p.x,p.y,q*1.35,q*1.35,'#4fc3ff');ell(c,p.x,p.y,q*.8,q*.8,'#fff');continue}c.save();c.translate(p.x,p.y);c.scale(p.s*b.d,p.s);if(b.k==='glove'){limb(c,'#ffb35c',12,-60,0,-24,0);glove(c,0,0,32)}else if(b.k==='rocket'){for(let i=0;i<4;i++)ell(c,-34-i*13,R(-4,4),11-i*2,9-i*2,i%2?'#ffd21f':'#ff7a1a');c.fillStyle='#d5162f';c.beginPath();c.roundRect(-28,-11,50,22,4);c.fill();c.fillStyle='#fff';c.fillRect(-12,-11,9,22);c.fillStyle='#ffd21f';c.beginPath();c.moveTo(22,-15);c.lineTo(48,0);c.lineTo(22,15);c.fill()}else{c.rotate(b.r);slipper(c,30)}c.restore()}};paintShots();
 L('out').forEach(f=>drawF(c,f,T));
 if(hlk>.01&&hlF){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=hlk;c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='multiply';c.globalAlpha=hlk*.75;c.fillStyle='#77777f';c.fillRect(0,0,cv.width,cv.height);c.restore();
  const q=P(hlF.x,hlF.y,hlF.z+80),z=q.s*hlF.big*(150+10*Math.sin(T*22)),a=c.createRadialGradient(q.x,q.y,z*.15,q.x,q.y,z);a.addColorStop(0,'#ffe15acc');a.addColorStop(.45,'#ff5a1a77');a.addColorStop(1,'#ff2a0000');c.globalAlpha=hlk;c.fillStyle=a;c.beginPath();c.arc(q.x,q.y,z,0,TAU);c.fill();c.globalAlpha=1;drawF(c,hlF,T);paintShots()}
 for(const p of fx){c.globalAlpha=clamp(p.l*2.2,0,1);c.save();c.translate(p.x,p.y);c.rotate(p.r||0);if(p.k==='pow'){const s=p.s*(1.3-p.l);c.fillStyle='#ffd21f';c.beginPath();for(let i=0;i<16;i++){const q=i%2?s*.5:s,a=i/16*TAU;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill();ell(c,0,0,s*.36,s*.36,'#fff')}else if(p.k==='dust')ell(c,0,0,p.s*(1.6-p.l),p.s*(1.2-p.l*.7),'#ffd9dc');else{c.fillStyle=p.c;c.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66)}c.restore();c.globalAlpha=1}
 if(!(state==='idle'&&vs*F.length<0)&&(state!=='idle'||vs>.6))tags(c,[...inR.filter(f=>!f.ref&&f.pose!=='champ'&&(slow===1||f.busy)&&(state!=='run'||F.length<12||cam.z>1.35||vs>.6)),...L('out')]);
 if(state==='run'&&!board&&(level>1||lines>.01)){c.setTransform(dpr,0,0,dpr,0,0);const a=Math.max(level>1?.3+.12*Math.sin(RT*(level>2?7:4)):0,lines*.35),gr=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.62);gr.addColorStop(0,'#ff002000');gr.addColorStop(1,`rgba(255,20,40,${a})`);c.fillStyle=gr;c.fillRect(0,0,W,H);
  if(lines>.01&&!calm){c.fillStyle=`rgba(255,255,255,${lines*.55})`;const seed=Math.floor(RT*14),m=Math.hypot(W,H)/2;for(let i=0;i<34;i++){const q=Math.sin(i*91.7+seed*13.1),an=i/34*TAU+q*.08,r0=m*(.66+.2*Math.abs(q)),w=.006+.012*Math.abs(q);c.beginPath();c.moveTo(W/2+Math.cos(an)*r0,H/2+Math.sin(an)*r0);c.lineTo(W/2+Math.cos(an-w)*m*1.1,H/2+Math.sin(an-w)*m*1.1);c.lineTo(W/2+Math.cos(an+w)*m*1.1,H/2+Math.sin(an+w)*m*1.1);c.fill()}}}
 if(flash>0&&!calm){c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=`rgba(255,255,255,${flash*.6})`;c.fillRect(0,0,W,H)}
 if(clock!==null){c.setTransform(dpr,0,0,dpr,0,0);const n=Math.ceil(Math.max(0,clock-RT)),q=clamp(H*.075,24,54);ell(c,W/2,H*.09+q*.6,q*1.15,q*1.15,'#2b0209');ell(c,W/2,H*.09+q*.6,q,q,n<=5?'#e01f3d':'#ffd21f');c.fillStyle=n<=5?'#fff':'#2b0209';c.textAlign='center';c.font=`700 ${q*1.2}px "Passion One",Impact,sans-serif`;c.fillText(n,W/2,H*.09+q)}
 if(bars>.01){c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#1a0106';c.fillRect(0,0,W,H*.09*bars);c.fillRect(0,H-H*.09*bars,W,H*.09*bars)}
 if(banner){const a=clamp((RT-banner.t)*5,0,1)*clamp((banner.t+banner.d-RT)*4,0,1);if(a>0){c.setTransform(dpr,0,0,dpr,0,0);const h=clamp(H*.15,50,130),y=banner.out||banner.top?H*.03:H-h-H*.03,w=Math.min(W,1100),x=(W-w)/2+(1-a)*-60;c.globalAlpha=a;c.fillStyle=banner.out?'#fff':'#ffd21f';c.beginPath();c.moveTo(x+h*.35,y);c.lineTo(x+w,y);c.lineTo(x+w-h*.35,y+h);c.lineTo(x,y+h);c.fill();c.fillStyle='#a30f26';const lw=w*.27;c.beginPath();c.moveTo(x+h*.35,y);c.lineTo(x+lw+h*.35,y);c.lineTo(x+lw,y+h);c.lineTo(x,y+h);c.fill();
  c.textAlign='center';c.fillStyle='#fff';fit(c,banner.a,lw*.78,h*.72);c.fillText(banner.a,x+lw/2+h*.17,y+h*.7);c.fillStyle='#2b0209';fit(c,banner.b,w-lw-h,h*.74);c.fillText(banner.b,x+lw+(w-lw)/2,y+h*.71);c.globalAlpha=1}}
 if(board&&board.a>0)drawBoard(c);
 if(scripted()&&state==='done'){c.setTransform(dpr,0,0,dpr,0,0);const q=clamp(H*.045,16,30);c.font=`700 ${q}px "Passion One",Impact,sans-serif`;const w=c.measureText('Pinili ng host ang panalo').width+q*1.2;c.fillStyle='#fff';c.beginPath();c.roundRect(12,12,w,q*1.55,6);c.fill();c.fillStyle='#a30f26';c.textAlign='left';c.fillText('Pinili ng host ang panalo',12+q*.6,12+q*1.12);c.textAlign='center'}
}

/* ---------- ring fighting ---------- */
const burst=(k,x,y,n=1,o={})=>{if(!ff)for(let i=0;i<n;i++)fx.push({k,x:x+R(-1,1)*(o.w||0),y,vx:R(-1,1)*(o.v||0),vy:R(-1,.1)*(o.v||0),l:o.l||.5,s:o.s||30,g:o.g||0,r:R(0,TAU),vr:o.v?R(-6,6):0,c:o.c?o.c[i%o.c.length]:'#fff'})};
const COL=['#ffd21f','#fff','#1f7ae0','#ff7a1a','#19c38a'];
function brawl(dt){if(frozen||!ring.length)return;for(const f of ring){f.ph+=dt;if(f.busy)continue;f.cool-=dt;
  if(f.hold>0){f.hold-=dt;f.z=f.air&&f.hold>0?Math.sin(f.hold/f.h0*Math.PI)*70:0;if(f.spin&&f.hold>0)f.dir=Math.sin(f.hold*40)>0?1:-1;continue}f.air=f.spin=0;f.z=0;
  if(!f.foe||!ring.includes(f.foe)||f.foe.busy){let o=ring.filter(e=>e!==f&&!e.busy);const free=o.filter(e=>!ring.some(q=>q!==f&&q.foe===e)||e.foe===f);if(free.length)o=free;if(o.length>7)o=o.sort((p,q)=>Math.hypot(p.x-f.x,p.y-f.y)-Math.hypot(q.x-f.x,q.y-f.y)).slice(0,3);f.foe=o.length?o[Math.floor(R(0,o.length))]:null}
  const e=f.foe;if(!e){f.pose='guard';continue}
  const side=f.x<e.x?-1:1,gx=clamp(e.x+side*.17,-.84,.84),dx=gx-f.x,dy=clamp(e.y+.02,-.72,.72)-f.y,d=Math.hypot(dx,dy);f.dir=e.x>f.x?1:-1;
  if(d>.1){const v=Math.min(d,dt*(level>1?.85:.62));f.x+=dx/d*v;f.y+=dy/d*v;f.pose='walk'}
  else if(f.cool<=0){{const m=any(['punch','punch','kick','upper','air','spin']);f.pose=m==='air'?'kick':m==='spin'?'punch':m;f.air=m==='air';f.spin=m==='spin';f.hold=f.h0=f.air||f.spin?.42:.24}f.cool=level>1?R(.25,.8):R(.4,1.2);if(!e.busy){e.pose='hit';e.hold=.3;e.dir=-f.dir;e.x=clamp(e.x+f.dir*.07,-.86,.86)}const p=P((f.x+e.x)/2,e.y,105);burst('pow',p.x,p.y,1,{s:34,l:.3});if(ring.length<7||Math.random()<5/ring.length)Snd.hit();if(Math.random()<.3)f.foe=null}
  else f.pose='guard'}
 for(const a of ring)for(const b of ring)if(a.i<b.i&&!a.busy&&!b.busy){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy*1.2)||.01;if(d<.3){const p=(.3-d)*dt*4;dx/=d;dy/=d;a.x=clamp(a.x-dx*p,-.88,.88);b.x=clamp(b.x+dx*p,-.88,.88);a.y=clamp(a.y-dy*p*1.4,-.75,.75);b.y=clamp(b.y+dy*p*1.4,-.75,.75)}}}
const go=(f,x,y,s,pose='walk')=>{const a=f.x,b=f.y;f.pose=pose;return tween(s,k=>{f.x=lerp(a,x,k);f.y=lerp(b,y,k);f.ph+=.008})};

const slot=i=>{const n=F.length,rows=n>16?3:n>7?2:1,per=Math.ceil(n/rows),r=i/per|0,c=i%per,w=Math.min(per,n-r*per);return[w<2?0:lerp(-.84,.84,c/(w-1)),rows<2?0:lerp(-.62,.66,r/(rows-1))]};
/* 3 seconds each: pose under the screen, walk, jump in, then walk to a spot while the next one comes out */
async function enter(f,i){const t0=T;f.num=i+1;f.hide=false;f.status='in';f.on=true;f.layer='ramp';f.x=0;f.y=-2.55;f.z=-80;f.dir=1;f.pose=['flex','cheer','dance','guard','flex'][i%5];
 screen={mode:'enter',f};banner={a:'#'+f.num,b:f.name,t:RT,d:2.7};ui();look(800,222,2.05);Snd.theme(i);Snd.cheer(.2,1.6);
 if(!calm)for(const x of[610,990])burst('conf',x,270,14,{v:260,g:420,l:.9,s:11,c:COL});
 let told=false;say('enter',f.name,f.num).then(()=>told=true);
 await tween(1.15,k=>{if(i%4===1)f.dir=Math.sin(k*18)>0?1:-1;f.z=-80+Math.abs(Math.sin(k*Math.PI*2))*(i%3===0?34:8)});
 f.dir=1;f.z=-80;chase(f,1.75);await go(f,0,-1.18,.75);
 const[sx,sy]=slot(i);f.pose='cheer';f.layer='ring';await tween(.45,k=>{f.x=lerp(0,sx*.35,k);f.y=lerp(-1.18,-.5,k);f.z=lerp(-80,0,k)+Math.sin(k*Math.PI)*150});
 f.z=0;Snd.thud();shake=5;f.dir=sx>f.x?1:-1;
 go(f,sx,sy,.9).then(()=>{f.dir=sx<0?1:-1;f.pose=['guard','flex','idle'][i%3]});
 await until(()=>told&&T-t0>=3,Math.max(.05,4.2-(T-t0)))}

/* ---------- drama ---------- */
function music(){if(state!=='run'||frozen||board||!ring.length||RT<beat)return;const gap=[0,.5,.4,.32][level];beat=RT+gap/speed*speed;const i=beatN++;Snd.tone('sine',130,42,0,.2,.32);if(i%2)Snd.hiss(1900,0,.09,.13);const n=[0,0,3,0,5,3,-2,0][i%8];Snd.tone('sawtooth',55*2**(n/12),55*2**(n/12),0,gap*.8,level>1?.13:.08);if(level>2&&i%4===0)Snd.tone('square',220*2**(n/12),233*2**(n/12),0,.25,.05)}
const free=()=>ring.filter(f=>!f.busy),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),nearest=(f,l)=>l.filter(o=>o!==f).sort((a,b)=>dist(a,f)-dist(b,f))[0];
const grab=(...l)=>l.forEach(f=>{f.busy=true;f.hold=f.z=f.rot=0;f.air=f.spin=0});
const release=(...l)=>l.forEach(f=>{f.busy=false;f.prop=null;f.z=f.rot=0;f.foe=null;f.hold=0;f.pose=frozen?'tired':'guard';f.cool=R(.2,.6)});
const allFree=()=>until(()=>ring.every(f=>!f.busy),3);
const alarm=(a,b,d=2.2)=>{banner={a,b,top:/^(HALA|LIGTAS)/.test(a),t:RT,d}};
function impact(f,s=80){const p=P(f.x,f.y,Math.max(f.z,0)+105);flash=.8;shake=15;burst('pow',p.x,p.y,1,{s,l:.45});burst('conf',p.x,p.y,10,{v:330,g:500,l:.6,s:10,c:['#ffd21f','#fff','#ff7a1a']})}
async function knock(f,s,d=.35,up=110){f.busy=true;f.pose='fly';const x=f.x,x1=clamp(x+s*d,-.8,.8);await tween(.45,k=>{f.x=lerp(x,x1,k);f.z=lerp(0,-45,k)+Math.sin(k*Math.PI)*up;f.rot=s*Math.PI/2*k});f.pose='ko';Snd.thud();shake=7;await wait(.75);release(f)}
/* over the top rope, but still holding on */
async function hangOut(f,front,sx){const x=f.x,y=f.y,x1=front?clamp(x,-.62,.62):sx*1.09,y1=front?1.05:clamp(y,-.3,.4);f.layer='out';f.pose='fly';await tween(.42,k=>{f.x=lerp(x,x1,k);f.y=lerp(y,y1,k);f.z=lerp(0,-66,k)+Math.sin(k*Math.PI)*125;f.rot=sx*Math.sin(k*Math.PI)*.9});f.rot=0;f.pose='hang'}
async function climbIn(f,front,sx){const x=f.x,y=f.y,x1=front?x:sx*.66,y1=front?.55:y;f.pose='cheer';await tween(.42,k=>{f.x=lerp(x,x1,k);f.y=lerp(y,y1,k);f.z=lerp(-66,0,k)+Math.sin(k*Math.PI)*135;if(k>.5)f.layer='ring'});f.layer='ring';f.z=0;Snd.thud()}
const edge=(v,pf=.65)=>{const front=Math.random()<pf,sx=v.x<0?-1:1;return{front,sx,ex:front?clamp(v.x,-.58,.58):sx*.84,ey:front?.78:clamp(v.y,-.35,.45)}};

async function nearFall(){const l=free(),v=any(l),a=nearest(v,l);if(!a)return wait(.5);grab(v,a);const{front,sx,ex,ey}=edge(v);chase(v,2,80,sx*.05);
 await Promise.all([go(v,ex,ey,.5,'hit'),go(a,ex-sx*.17,ey-.01,.5)]);a.dir=v.x>=a.x?1:-1;v.dir=-a.dir;a.pose=any(['kick','upper','punch']);Snd.smash();impact(v,60);
 slow=.36;chase(v,2.5,75,-sx*.07);say('danger',v.name);alarm('HALA!',`Mahuhulog si ${v.name}!`,2.6);Snd.gasp();Snd.tense(10);await hangOut(v,front,sx);a.pose='guard';await wait(.42);slow=1;
 const o=free(),h=o.length&&Math.random()<.5?nearest(v,o):null;
 if(h){grab(h);power(h);slow=.6;h.dir=a.x>=h.x?1:-1;chase(a,1.9);await go(h,clamp(a.x-h.dir*.2,-.86,.86),a.y+.01,.4);h.pose='kick';h.z=30;slow=.3;Snd.smash();impact(a,85);await wait(.14);slow=1;wait(.4).then(()=>calmDown(h));knock(a,h.dir,.45);say('rescue',h.name,a.name,v.name);alarm('LIGTAS!',`Tinulungan ni ${h.name}`,1.8);await climbIn(v,front,sx);Snd.cheer(.35,2);await wait(.5);release(h,v)}
 else{await climbIn(v,front,sx);say('saved',v.name);alarm('LIGTAS!',v.name,1.6);Snd.cheer(.35,2);v.dir=a.x>=v.x?1:-1;v.pose='upper';Snd.smash();impact(a,70);knock(a,v.dir,.4);await wait(.6);release(v)}}

const PROPS=['bat','arnis','gloves','bazooka','water gun','tsinelas','motor','folding chair','laser','wave','fireworks'],LABEL={motor:'motor','folding chair':'folding chair',laser:'laser',wave:'energy wave',fireworks:'Happy New Year',bat:'baseball bat',arnis:'arnis',gloves:'boxing gloves',bazooka:'bazooka','water gun':'water gun',tsinelas:'tsinelas'};
let bagP=[],bagS=[];const nextOf=(bag,l)=>{if(!bag.length)bag.push(...[...l].sort(()=>Math.random()-.5));return bag.pop()};
/* one prop attack, up to and including the hit; s = side the target gets sent to */
function sparkle(x,y,n=3){for(let i=0;i<n;i++)wait(i*.16).then(()=>{const X=x+R(-170,170)*(i?1:0),Y=y+R(-130,20)*(i?1:0);for(let j=0;j<30;j++){const a=j/30*TAU,v=R(190,300);fx.push({k:'conf',x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(.7,1.2),s:10,g:150,r:a,vr:4,c:COL[(i+j%2)%5]})}Snd.boom()})}
async function strike(w,u,t,s){power(u);u.prop=w;u.dir=s;u.pose='cheer';chase(u,2.5,95,s*.05);LINES_TL['p_'+w]?say('p_'+w,u.name):say('prop',u.name,LABEL[w]);alarm(LABEL[w].toUpperCase()+'!',u.name,2);if(w==='motor'){u.pose='ride';Snd.beep();Snd.engine(.8)}else if(w==='laser')u.pose='guard';else if(w==='wave')u.pose='charge';Snd.tense(7);slow=.4;await wait(.6);slow=1;
 const melee=['bat','arnis','gloves','folding chair'].includes(w),gx=clamp(t.x-s*(melee?.2:w==='motor'?1.35:w==='wave'?.8:.62),-.88,.88);await go(u,gx,t.y+.01,.38,w==='motor'?'ride':'walk');u.dir=t.x>=u.x?1:-1;t.dir=-u.dir;t.pose='guard';const mid={get x(){return(u.x+t.x)/2},get y(){return t.y},z:0};chase(mid,melee?2.5:1.9,85,-s*.06);
 if(w==='motor'){u.pose='ride';chase(mid,1.7,80,-s*.05);Snd.beep();Snd.engine(1.1);await wait(.35);const x0=u.x,x1=t.x-u.dir*.14;chase(u,2.1,80,-s*.07);await tween(.42,k=>{u.x=lerp(x0,x1,k*k);if(Math.random()<.5){const p=P(u.x-u.dir*.1,u.y,8);burst('dust',p.x,p.y,1,{v:60,s:16,l:.35})}});slow=.25;await tween(.1,k=>{u.z=k*34});Snd.smash();Snd.clang();tween(.35,k=>{u.z=34*(1-k)})}
 if(w==='laser'){u.pose='guard';const b={k:'beam',c:'#ff2244',w:9,x:u.x+u.dir*.02,y:u.y,z:134,x2:u.x,y2:t.y,z2:134};Snd.charge(.4);const p=P(u.x,u.y,134);burst('pow',p.x,p.y,1,{s:44,l:.4});await wait(.4);shots.push(b);Snd.zap(1);await tween(.12,k=>{b.x2=lerp(b.x,t.x,k);b.z2=lerp(134,100,k)});for(let i=0;i<8;i++){t.pose='hit';b.z2=R(70,125);shake=6;const q=P(t.x,t.y,b.z2);burst('conf',q.x,q.y,4,{v:240,g:400,l:.4,s:8,c:['#ff2244','#ffd21f','#fff']});await wait(.07)}slow=.3;await wait(.08);Snd.smash();shots.splice(shots.indexOf(b),1)}
 if(w==='wave'){u.pose='charge';const o={k:'orb',q:4,x:u.x-u.dir*.05,y:u.y+.01,z:78};shots.push(o);chase(u,2.7,85,s*.07);Snd.charge(1.15);await tween(1.1,k=>{o.q=lerp(4,30,k);shake=3+k*6;if(Math.random()<.4){const p=P(o.x,o.y,o.z),a=R(0,TAU);fx.push({k:'conf',x:p.x+Math.cos(a)*90,y:p.y+Math.sin(a)*90,vx:-Math.cos(a)*300,vy:-Math.sin(a)*300,l:.28,s:8,g:0,r:0,vr:0,c:'#9fe3ff'})}});shots.splice(shots.indexOf(o),1);u.pose='blast';flash=.8;Snd.wave(1.5);alarm('HAAAAA!',u.name,1.5);const b={k:'beam',c:'#2aa8ff',w:36,x:u.x+u.dir*.12,y:u.y,z:98,x2:u.x+u.dir*.13,y2:t.y,z2:92};shots.push(b);chase(mid,1.8,85,-s*.07);slow=.5;await tween(.18,k=>{b.x2=lerp(b.x,t.x,k)});t.pose='hit';for(let i=0;i<7;i++){shake=15;const q=P(t.x,t.y,92);burst('conf',q.x,q.y,5,{v:380,g:200,l:.5,s:10,c:['#2aa8ff','#fff','#9fe3ff']});await wait(.045)}slow=.3;Snd.boom();shots.splice(shots.indexOf(b),1)}
 if(w==='fireworks'){u.pose='aim';await wait(.3);const b={k:'rocket',x:u.x+u.dir*.14,y:t.y,z:96,r:0,d:u.dir};shots.push(b);Snd.rocket();slow=.4;const x=b.x;await tween(.36,k=>{b.x=lerp(x,t.x-u.dir*.05,k);b.z=96+Math.sin(k*9)*9});shots.splice(shots.indexOf(b),1);Snd.boom();Snd.crackle();const p=P(t.x,t.y,150);sparkle(p.x,p.y-20,5);u.prop=null;u.pose='cheer'}
 if(w==='folding chair'){u.pose='wind';await wait(.4);slow=.22;Snd.whoosh();await wait(.13);u.pose='swing';await wait(.03);Snd.clang();Snd.smash()}
 if(w==='bat'){u.pose='wind';await wait(.4);slow=.22;Snd.whoosh();await wait(.13);u.pose='swing';await wait(.03);Snd.smash()}
 if(w==='arnis'){for(let i=0;i<7;i++){u.pose=i%2?'punch':'swing';t.pose='hit';Snd.clack();const p=P(t.x,t.y,R(70,130));burst('pow',p.x,p.y,1,{s:34,l:.2});shake=4;await wait(.11)}u.pose='wind';slow=.25;await wait(.11);u.pose='swing';Snd.smash()}
 if(w==='gloves'){for(let i=0;i<8;i++){u.pose=i%2?'punch':'guard';t.pose='hit';Snd.hit();const p=P(t.x,t.y,R(80,125));burst('pow',p.x,p.y,1,{s:38,l:.2});shake=5;await wait(.1)}u.pose='tired';slow=.25;await wait(.1);u.pose='upper';Snd.smash()}
 if(w==='water gun'){u.pose='aim';for(let i=0;i<16;i++){const a=P(u.x+u.dir*.13,u.y,98),b=P(t.x,t.y,95);fx.push({k:'conf',x:a.x,y:a.y,vx:(b.x-a.x)/.22,vy:R(-40,10),l:.24,s:15,g:200,r:0,vr:0,c:'#4fc3ff'});Snd.splash();if(i>3){t.pose='hit';burst('conf',b.x,b.y,2,{v:200,g:500,l:.4,s:9,c:['#4fc3ff','#c9efff']})}await wait(.065)}slow=.35;await wait(.05);Snd.smash()}
 if(w==='bazooka'||w==='tsinelas'){const bz=w==='bazooka';u.pose=bz?'aim':'wind';await wait(bz?.5:.3);const b={k:bz?'glove':'slip',x:u.x+u.dir*.12,y:t.y,z:bz?108:118,r:0,d:u.dir};if(bz){Snd.boom();shake=12;const p=P(u.x-u.dir*.12,u.y,110);burst('dust',p.x,p.y,8,{v:120,w:20,s:22,l:.6})}else{u.prop=null;u.pose='swing';Snd.whoosh()}
  shots.push(b);slow=.3;const x=b.x;await tween(.3,k=>{b.x=lerp(x,t.x-u.dir*.06,k);b.r=k*16;if(!bz)b.z=118+Math.sin(k*Math.PI)*30});shots.splice(shots.indexOf(b),1);if(bz){Snd.boom();const p=P(t.x,t.y,80);burst('dust',p.x,p.y,16,{v:260,w:70,s:46,l:.8})}else Snd.smash()}
 t.pose='hit';impact(t,['bazooka','wave','fireworks'].includes(w)?150:100);Snd.cheer(.3,1.6);await wait(.05);slow=1;u.pose=w==='bazooka'||w==='water gun'?'aim':u.pose;wait(.4).then(()=>calmDown(u))}
async function propFight(){const l=free(),t=any(l),u=nearest(t,l);if(!u)return wait(.5);grab(u,t);const w=nextOf(bagP,PROPS),s=t.x>=u.x?(t.x<-.55?-1:1):(t.x>.55?1:-1),dir=t.x-s*.6<-.9||t.x-s*.6>.9?-s:s;
 await strike(w,u,t,dir);if(['bazooka','wave','fireworks','motor'].includes(w))free().filter(f=>dist(f,t)<.42).slice(0,4).forEach(f=>knock(f,f.x>=t.x?1:-1,.3));knock(t,dir,.5,w==='motor'?190:120);chase(t,1.9);await wait(.8);u.pose='flex';release(u)}
async function clash(){const[a,b]=free();if(!b)return wait(.3);grab(a,b);const l=a.x<b.x?a:b,q=l===a?b:a;l.dir=1;q.dir=-1;chase({x:0,y:.1,z:0},2,80,.05);await Promise.all([go(l,-.5,.1,.45),go(q,.5,.1,.45)]);l.dir=1;q.dir=-1;Snd.tense(5);await wait(.25);slow=.4;Snd.whoosh();l.pose=q.pose='kick';await tween(.4,k=>{l.x=lerp(-.5,-.08,k);q.x=lerp(.5,.08,k);l.z=q.z=Math.sin(k*Math.PI*.75)*90});Snd.smash();impact(l,130);slow=1;l.z=q.z=0;Snd.cheer(.35,1.5);await Promise.all([knock(l,-1,.45),knock(q,1,.45)])}
async function flurry(sec){const[a,b]=free();if(!b)return wait(sec);grab(a,b);const l=a.x<b.x?a:b,q=l===a?b:a,m=clamp((a.x+b.x)/2,-.5,.5),end=RT+sec;l.dir=1;q.dir=-1;chase({x:m,y:.2,z:0},2.4,85,any([-.06,.06]));await Promise.all([go(l,m-.11,.2,.25),go(q,m+.11,.2,.25)]);l.dir=1;q.dir=-1;let i=0;while(RT<end){const h=i++%2?l:q,o=h===l?q:l;h.pose=any(['punch','upper','kick']);o.pose=Math.random()<.5?'hit':'guard';Snd.hit();shake=5;const p=P((l.x+q.x)/2,.2,R(80,130));burst('pow',p.x,p.y,1,{s:R(34,60),l:.22});await wait(.13)}release(l,q)}

/* Between eliminations: near falls, props and close-ups for `sec` seconds of real time */
async function action(sec){const end=RT+sec;let drama=false,kind=Math.random()<.5;await until(()=>!talking(),2.6);while(end-RT>.25){const rem=end-RT;if(ring.length<=5)await allFree();
  if(rem>4.6&&(level>1||!drama||Math.random()<.35)){drama=true;kind=!kind;await(kind||rem<6.4?nearFall():propFight());look()}
  else{drama=false;const f=any(free());if(f)chase(f,level>1?R(2.1,2.7):R(1.8,2.3),80,R(-.04,.04));await wait(Math.min(level>1?1:1.5,end-RT));if(end-RT>1.2){look();await wait(.7)}}}
 look();await allFree()}

const STYLES=['bat','bazooka','tsinelas','water gun','motor','folding chair','laser','wave','fireworks','lift','combo','reverse','reverse','helper','helper','letgo','letgo'],EST={lift:4,combo:3.9,reverse:4.7,helper:5.3,letgo:5.2,bazooka:6.5,tsinelas:6.4,bat:6.1,'water gun':6.8,motor:6.5,'folding chair':6.2,laser:7.1,wave:7.3,fireworks:6.2};
/* v was drawn at random; the style only decides how it looks */
async function toss(style){const v=nextOut(),o=()=>ring.filter(f=>f!==v),{front,sx,ex,ey}=edge(v,.5);let a=nearest(v,o()),line=null,after=null;grab(v,a);const to=(f,p='walk',t=.55)=>go(f,ex-sx*.17,ey-.01,t,p);
 if(['lift','kick','combo'].includes(style)){chase(v,2.1,80,sx*.05);await Promise.all([go(v,ex,ey,.55,'hit'),to(a)]);a.dir=v.x>=a.x?1:-1;v.dir=-a.dir;const p=P(v.x,v.y,100);
  if(style==='lift'){a.pose='lift';v.pose='fly';const x0=v.x,y0=v.y;Snd.gasp();Snd.tense(6);await tween(.4,k=>{v.x=lerp(x0,a.x,k);v.y=lerp(y0,a.y+.01,k);v.z=k*165;v.rot=a.dir*Math.PI/2*k});await wait(.6)}
  else if(style==='kick'){a.pose='guard';Snd.tense(5);await wait(.45);a.pose='kick';v.pose='hit';slow=.3;Snd.smash();impact(v,110);await wait(.1)}
  else{for(let i=0;i<7;i++){Snd.hit();burst('pow',p.x+R(-14,14),p.y+R(-20,20),1,{s:46,l:.2});a.pose=any(['punch','upper','kick']);v.pose='hit';shake=5;await wait(.12)}a.pose='upper';Snd.smash();impact(v,110)}}
 else if(PROPS.includes(style)){chase(v,1.8);v.dir=-sx;await go(v,front?sx*.8:ex,ey,.45,'hit');await strike(style,a,v,sx)}
 else if(style==='reverse'){const d=a;chase(d,2.1,80,sx*.05);await Promise.all([go(d,ex,ey,.5,'hit'),to(v,'walk',.5)]);v.dir=sx;d.dir=-sx;v.pose='punch';Snd.smash();impact(d,60);d.pose='hit';say('danger',d.name);alarm('HALA!',`Mahuhulog si ${d.name}!`,2.2);Snd.gasp();Snd.tense(10);await go(v,clamp(ex-sx*.75,-.85,.85),ey-.02,.45);v.dir=sx;await wait(.35);slow=.5;chase(d,2.4,80,-sx*.06);await go(v,ex-sx*.14,ey,.38);d.pose='tired';d.y-=.06;Snd.whoosh();line=['reverse',d.name,v.name];after=()=>{d.pose='cheer'}}
 else if(style==='helper'){const l=o(),d=a,h=nearest(v,l.filter(f=>f!==d))||null;if(h)grab(h);chase(d,2.1,80,sx*.05);await Promise.all([go(d,ex,ey,.45,'hit'),to(v,'walk',.45)]);v.dir=sx;v.pose='punch';Snd.smash();impact(d,60);slow=.4;say('danger',d.name);alarm('HALA!',`Hinuhulog na si ${d.name}!`,2.4);Snd.gasp();Snd.tense(10);chase(d,2.4,75,-sx*.06);await hangOut(d,front,sx);slow=1;await wait(.25);
  const k=h||d;if(h){power(h);slow=.6;h.dir=sx;chase(v,1.9);await go(h,ex-sx*.38,ey-.02,.42);h.dir=sx;h.pose='kick';h.z=26}slow=.3;Snd.smash();impact(v,120);await wait(.1);slow=1;if(h)wait(.35).then(()=>calmDown(h));line=h?['helper',h.name,v.name,d.name]:['reverse',d.name,v.name];a=k;after=async()=>{if(h)h.z=0;await climbIn(d,front,sx);d.pose='cheer'}}
 else{chase(v,2.1,80,sx*.05);await Promise.all([go(v,ex,ey,.5,'hit'),to(a,'walk',.5)]);a.dir=sx;power(a);slow=.4;a.pose='guard';await wait(.16);a.pose='kick';Snd.smash();impact(v,70);wait(.3).then(()=>calmDown(a));say('danger',v.name);alarm('HALA!',`Kumakapit pa si ${v.name}!`,2.8);Snd.gasp();Snd.tense(11);chase(v,2.6,75,-sx*.07);await hangOut(v,front,sx);await wait(.5);slow=1;a.pose='upper';await wait(.2);a.pose='punch';Snd.smash();impact(v,90);line=['letgo',v.name]}
 /* slow motion fall */
 const hung=v.pose==='hang';v.layer='out';v.pose='fly';ring.splice(ring.indexOf(v),1);slow=.27;chase(v,2.4,60,sx*.08);Snd.whoosh();
 const x0=v.x,y0=v.y,z0=v.z,r0=v.rot,x1=front?clamp(ex+sx*R(.05,.22),-.8,.8):sx*R(1.24,1.34),y1=front?1.24:ey+R(-.1,.12),rr=hung?sx*Math.PI/2:r0+sx*TAU+(Math.PI/2-Math.abs(r0))*sx;
 await tween(hung?.42:.6,k=>{v.x=lerp(x0,x1,k);v.y=lerp(y0,y1,k);v.z=lerp(z0,-92,k)+Math.sin(k*Math.PI)*(hung?45:z0>50?120:190);v.rot=lerp(r0,rr,k)});
 slow=1;v.prop=null;v.rot=sx*Math.PI/2;v.pose='ko';v.z=-125;shake=22;flash=.9;Snd.thud();Snd.smash();const q=P(x1,y1,-80);burst('dust',q.x,q.y,12,{v:150,w:60,s:30,l:.7});$('show').dataset.fight=(RT-roundAt).toFixed(1);
 /* everything stops: whistle, tired fighters, show who fell */
 frozen=true;scene('talk');const saved=Promise.resolve(after?.());ring.forEach(f=>{if(!f.busy){f.pose='tired';f.hold=f.z=f.rot=0}});Snd.whistle();Snd.cheer(.3,2.4);Snd.chant(0);
 const n=ring.length+1,gone0=F.filter(f=>f.status==='out');v.place=n;v.by=a.name;screen={mode:'out',f:v};banner={a:'TANGGAL!',b:v.name,out:1,t:RT,d:2.8};
 let told=false;(line?say(...line):say('out',v.name,a.name)).then(()=>told=true);await wait(1.9);await saved;
 look(800,470,1.25);await wait(.6);release(...ring);await wait(.7);await until(()=>told,3);
 /* the board: cross out, drop to the bottom, then wait for the host */
 scene(null);const from=spots(gone0);v.status='out';const gone1=[...gone0,v];board={v,n,from,to:spots(gone1),gone1,a:0,x:0,k:0};
 await tween(.25,k=>board.a=k);await wait(.45);let hit=0;await tween(.42,k=>{board.x=k;if(k>=.4&&!hit){hit=1;Snd.stamp()}if(k>=.95&&hit===1){hit=2;Snd.stamp()}});await wait(.4);
 ui();say('left',n-1);await tween(.75,k=>board.k=k);await host();
 v.on=false;look();await tween(.25,k=>board.a=1-k);board=null;screen={mode:'idle'}}
async function host(){going=false;$('ask').hidden=false;$('start').hidden=true;$('cont').hidden=false;$('cont').focus({preventScroll:true});await until(()=>going,1e9);$('ask').hidden=true;$('cont').hidden=true;$('start').hidden=false}
let roundAt=0,rnd=0,secs=+store.get('secs','0');

async function finals(){const[a,b]=ring[0].x<ring[1].x?ring:[ring[1],ring[0]];level=3;frozen=true;scene('talk');grab(a,b);
 chase({x:0,y:.2,z:0},1.9);say('final',a.name,b.name);Snd.tense(10);await Promise.all([go(a,-.2,.2,.9),go(b,.2,.2,.9)]);a.dir=1;b.dir=-1;a.pose=b.pose='guard';
 for(const f of[a,b]){chase(f,3.1,115,f===a?-.06:.06);alarm('FINALS',f.name,1.3);Snd.tone('sine',70,34,0,.9,.9);await wait(1.35)}
 look();await until(()=>!talking(),2);scene(null);Snd.bell(3);alarm('LABAN!',`${a.name} vs ${b.name}`,1.4);Snd.horn();frozen=false;release(a,b);Snd.chant(.7);Snd.cheer(.4,4);roundAt=RT;const end=RT+15;
 const seq=[()=>flurry(1.3),clash,propFight,nearFall];for(const f of seq){if(end-RT<(f===nearFall?4.4:f===propFight?6.5:2.4))continue;await f();await allFree()}
 while(end-RT>.3)await flurry(Math.min(1.6,end-RT));await until(()=>RT>=end,3);
 /* time out */
 frozen=true;clock=null;Snd.whistle();Snd.bell(2);Snd.chant(0);flash=.8;$('show').dataset.fight=(RT-roundAt).toFixed(1);[a,b].forEach(f=>{f.busy=true;f.prop=null;f.layer='ring';f.pose='tired';f.z=f.rot=0});scene('talk');alarm('TIME OUT!','Referee na ang bahala',2.8);look(800,450,1.3);let told=false;say('time').then(()=>told=true);await wait(1.6);
 REF={...make('',0),hide:false,name:'',g:'m',b:2,ph0:null,skin:'#d99a6c',gear:'#ffffff',trim:'#15151c',hair:'#1c1311',style:0,cape:false,big:1.08,ref:true,x:0,y:-1.4,z:-80,layer:'ring',pose:'walk',status:'ref'};REF.ref=true;
 await tween(.5,k=>{REF.y=lerp(-1.4,-.6,k);REF.z=lerp(-80,0,k)+Math.sin(k*Math.PI)*130});Snd.thud();
 await Promise.all([go(REF,0,.3,.9),go(a,-.205,.3,.9),go(b,.205,.3,.9)]);REF.pose='ref';a.dir=1;b.dir=-1;a.pose=b.pose='held';a.up=b.up=0;REF.ul=REF.ur=0;await until(()=>told,2);
 /* the decision: a coin-fair draw between the last two */
 scene(null);const w=lastWinner(a,b),z=w===a?b:a,set=(f,u)=>{f.up=u;if(f===a)REF.ul=u;else REF.ur=u};say('verdict');Snd.roll(6.2);chase(REF,2,95);await wait(1.5);
 for(const f of[a,b,a,b]){chase(f,2.9,118,f===a?-.05:.05);Snd.tone('sine',72,36,0,.5,.9);await tween(.62,k=>set(f,Math.sin(k*Math.PI)*.4))}
 chase(REF,2.1,100);await tween(.7,k=>{const u=.45*k+.06*Math.sin(k*26);set(a,u);set(b,u)});
 slow=.25;Snd.gasp();await tween(.42,k=>{set(w,lerp(.45,1,k));set(z,lerp(.45,0,k))});slow=1;flash=1;shake=18;Snd.smash();Snd.bell(3);
 z.status='out';z.place=2;return[w,z]}

async function finisher(w,z){const s=w.x<z.x?1:-1;frozen=true;look(800,450,1.3);say('finish',z.g);alarm('TAPUSIN!',`${w.name} vs ${z.name}`,2.2);Snd.gasp();Snd.tense(12);w.up=z.up=0;REF.pose='walk';REF.dir=-s;go(REF,-s*.8,-.7,.9).then(()=>{REF.pose='call';REF.dir=s});z.pose='tired';w.pose='guard';w.dir=s;z.dir=-s;go(z,s*.3,.3,.8).then(()=>{z.pose='tired';z.dir=-s});await go(w,-s*.22,.3,.8);w.dir=s;w.pose='guard';await until(()=>!talking(),1.6);
 /* transform */
 chase(w,2.3,110,s*.05);power(w);w.pose='charge';Snd.charge(1.9);say('giant',w.name);alarm('HIGANTE MODE!',w.name,2.6);const b0=w.big;await tween(1.9,k=>{shake=2+k*9;const u=Math.max(0,k-.25)/.75;w.giant=u*(.85+.15*Math.sin(k*40));w.big=lerp(b0,1.95,u);if(Math.random()<.5){const p=P(w.x+R(-.15,.15),w.y,0);burst('dust',p.x,p.y,1,{v:90,s:20,l:.5})}});w.giant=1;w.big=1.95;w.pose='cheer';flash=1;shake=24;Snd.roar();Snd.boom();Snd.cheer(.5,3);look(800,430,1.35);await wait(1.1);
 /* beat-up */
 w.dir=s;await go(w,z.x-s*.3,.3,.3);w.dir=s;const mid={x:z.x-s*.12,y:.3,z:0};chase(mid,1.9,130,-s*.05);for(let i=0;i<9;i++){w.pose=i%2?'punch':'upper';z.pose='hit';z.dir=i%2?-s:s;Snd.smash();shake=12;const p=P(z.x,z.y,R(60,140));burst('pow',p.x,p.y,1,{s:R(60,95),l:.25});await wait(.15)}
 /* slammed left and right */
 const X=w.x;for(let i=0;i<4;i++){const q=i%2?-s:s;w.pose='slam';w.dir=q;z.pose='fly';const x0=z.x,x1=X+q*.33;await tween(.26,k=>{z.x=lerp(x0,x1,k);z.z=lerp(0,-40,k)+Math.sin(k*Math.PI)*310;z.rot=q*Math.PI/2*(i?1:k)});Snd.thud();Snd.smash();shake=22;const p=P(x1,.3,0);burst('dust',p.x,p.y,7,{v:200,w:50,s:26,l:.5});await wait(.1)}
 /* and the throw */
 w.dir=s;w.pose='lift';const x0=z.x;chase(w,1.7,190);await tween(.35,k=>{z.x=lerp(x0,w.x,k);z.z=lerp(-40,350,k);z.rot=s*Math.PI/2});Snd.tense(5);await wait(.75);w.pose='punch';Snd.whoosh();Snd.roar();z.fly=true;z.layer='out';z.pose='fly';slow=.45;say('bye',z.name);alarm('LIPAD!',z.name,2.4);look(800+s*90,290,.97);const zb=z.big;
 await tween(1.05,k=>{z.x=lerp(w.x,s*1.05,k);z.y=lerp(.3,-3.1,k);z.z=lerp(350,430,k)+Math.sin(k*Math.PI)*60;z.big=lerp(zb,.12,k);z.rot=s*(Math.PI/2+k*TAU*3)});slow=1;calmDown(w);z.on=false;const e=P(z.x,z.y,z.z);burst('pow',e.x,e.y,1,{s:70,l:.7});Snd.tone('sine',2100,2900,0,.7,.25);Snd.tone('sine',3150,4200,.05,.6,.12);flash=.4;await wait(1.1)}

async function match(){state='run';ring=[];bagP=[];bagS=[];F.forEach(f=>{f.status='wait';f.on=false;f.busy=false;f.rot=0;f.z=0;f.a=1;f.num=f.place=0;f.foe=null;f.hide=true});ui();
 const N=F.length;scene('open');rnd=0;Snd.bell(3);Snd.horn();Snd.cheer(.4,3);look(800,330,1.15);alarm('RAFFLE RUMBLE',`${N} fighters, isang kampeon`,4);await say('open',N);await wait(.3);
 for(let i=0;i<N;i++){scene('enter');await enter(F[i],i)}scene('talk');
 await wait(.6);screen={mode:'idle'};look();F.forEach(f=>f.pose=f.i%2?'flex':'cheer');Snd.cheer(.35,3);await say('full',N);
 const bellUp=()=>{Snd.bell(2);Snd.chant(level>1?.6:.4);rnd++;banner={a:'LABAN!',b:`Round ${rnd}`,t:RT,d:1.6};say('round',rnd);frozen=false;roundAt=RT};
 scene(null);ring=[...F];ring.forEach(f=>{f.busy=false;f.cool=R(0,.8)});let five=false;
 while(ring.length>2){level=ring.length<=5?2:1;if(level===2&&!five&&N>5){five=true;frozen=true;scene('talk');look(800,470,1.4);alarm(`LAST ${ring.length}!`,'Walang awa na ito',2.6);Snd.tense(12);await say('last5');await wait(.6);scene(null)}
  const st=nextOf(bagS,STYLES);bellUp();await action((secs||R(13.5,17.3))-EST[st]);$('show').dataset.st=st;await toss(st)}
 const[w,z]=await finals();champ=w;ring=[w];champ.status='win';champ.place=1;state='done';level=1;screen={mode:'win',f:champ};banner={a:'PANALO!',b:champ.name,t:RT,d:1e9};Snd.win();Snd.cheer(.5,8);const p=P(0,.5,80);if(!calm)burst('conf',800,120,60,{w:500,v:120,g:170,l:2.4,s:15,c:COL});scene('talk');let told=false;say('win',champ.name).then(()=>told=true);await wait(2.2);await until(()=>told,3);scene(null);await finisher(w,z);screen={mode:'win',f:champ};banner={a:'PANALO!',b:champ.name,t:RT,d:1e9};Snd.win();Snd.cheer(.5,6);await go(champ,0,.5,.8);champ.dir=1;champ.pose='champ';look(800,440,1.05);
 ui();const li=document.createElement('li');li.textContent=champ.name+(scripted()?' (pinili ng host)':'');$('past').append(li);$('wins').hidden=false;
 for(let i=0;i<8;i++){if(!calm)burst('conf',800,p.y-430,34,{w:600,v:90,g:160,l:2.6,s:15,c:COL});await wait(.5)}
 $('start').textContent='Laban ulit';$('ask').hidden=false;$('again').hidden=F.length<3;banner={...banner,d:RT-banner.t+.2};look()}

/* ---------- page ---------- */
function ui(){const idle=state==='idle',run=state==='run',li=$('ros');
 if(li.children.length!==F.length||li.F!==F){li.F=F;li.replaceChildren(...F.map(f=>{const l=document.createElement('li'),c=document.createElement('canvas'),d=document.createElement('div'),o=document.createElement('button'),b=document.createElement('b'),s=document.createElement('span');c.width=c.height=112;b.textContent=f.name;d.append(b,s);o.append(c,d);o.onclick=()=>edit(f.i);l.append(o);return l}))}
 F.forEach((f,i)=>{const l=li.children[i];const hid=f.hide&&!(peek&&idle),ds=f.status+hid;if(l.dataset.s!==ds){l.dataset.s=ds;const x=l.querySelector('canvas').getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,112,112);x.translate(56,65);x.scale(1.14,1.14);head(x,{...f,hide:hid},false,{out:1,win:5}[f.status]||0)}l.className=f.status;l.style.order=f.status==='out'?100+f.place:0;l.firstChild.disabled=run;l.querySelector('span').textContent={wait:idle?(isSaved(f.name.toUpperCase())?(GUEST?'Handa na':'Naka-save'):'Lagyan ng mukha'):'Papasok pa',in:'Lumalaban',out:'Tanggal, ika-'+f.place,win:'Panalo!'}[f.status]});
 const c=s=>F.filter(f=>f.status===s).length;$('tally').textContent=idle?`${F.length} ang kasali`:`${c('in')+c('win')} nasa ring, ${c('wait')} papasok pa, ${c('out')} tanggal na`;
 $('note').textContent=F.length<2?'Kailangan ng dalawa o higit pang pangalan.':$('names').value.split('\n').filter(s=>s.trim()).length>40?'Hanggang 40 lang. Unang 40 ang kasali.':`${F.length} na pangalan`;
 $('names').disabled=run;$('start').disabled=F.length<2;$('pause').disabled=!run;$('reset').disabled=idle;$('gear').disabled=run;$('fair').textContent=scripted()?'':'Random ang bawat out, kaya pantay ang chance ng lahat.';
 lib();if(idle)$('cap').textContent='Pindutin ang Simulan kapag handa na ang mga pangalan.'}
function clear(){scene(null);jobs=[];follow=null;slow=1;frozen=false;bars=0;board=null;level=1;clock=null;shots=[];REF=null;hl=hlF=null;hlk=0;cam.tr=0;$('cont').hidden=true;$('start').hidden=false;Snd.chant(0);hush();setPause(false);cam.tx=800;cam.ty=450;cam.tz=1;$('ask').hidden=false;$('again').hidden=true;$('start').textContent='Simulan ang laban';line()}
function setPause(p){paused=p;$('pause').textContent=p?'Ituloy':'Pause';if(ac)p?ac.suspend():ac.resume();if(synth)p?synth.pause():synth.resume()}
function begin(){Snd.boot();clear();if(F.length<2)return;$('ask').hidden=true;$('show').scrollIntoView({block:'start'});match()}
$('names').value=NAMES;$('speed').value=String(speed);
$('names').oninput=()=>{SCRIPT.on=false;SCRIPT.win='';SCRIPT.outs=[];store.set('names',$('names').value);clear();saveLine()};
/* ---------- face and body editor ---------- */
let ei=0,src=null,cx=0,cy=0,D=null;const CW=400,CH=480;
/* Saved characters live in the artifact's database when it is there, with this browser as a local copy */
let DB=null;const known=new Set,did=k=>'c'+[...k].map(c=>c.codePointAt(0).toString(36)).join('-');
const LOOK=['g','b','ph0','shp','mk','skin','style','gear','trim','hair','cape','li','big'];
const isSaved=k=>CFG[k]&&(CFG[k].sv||CFG[k].ph);
const local=()=>store.set('cfg',JSON.stringify(CFG));
function relook(){if(state==='run')return;F.forEach((f,i)=>{const n=make(f.name,i);LOOK.forEach(k=>{if(k!=='big'||state==='idle')f[k]=n[k]})});$('ros').F=null;ui();lib()}
async function push(k){const q=CFG[k],d={name:k,g:q.g,b:q.b,lk:q.lk};if(q.ph){d.ph=q.ph;d.sk=q.sk;d.sh=q.sh||'oval';d.mk=q.mk||MK0}try{if(DB){await DB.doc('characters/'+did(k)).set(d);known.add(k);return'account'}}catch{}return local()?'browser':''}
async function drop(k){delete CFG[k];known.delete(k);local();relook();try{if(DB)await DB.doc('characters/'+did(k)).delete()}catch{$('libnote').textContent='Hindi nabura sa account. Subukan ulit.'}}
function subscribe(d){DB=d;d.collection('characters').onSnapshot(s=>{const seen=new Set;s.docs.forEach(x=>{const q=x.data();if(!q||typeof q.name!=='string')return;const k=q.name.slice(0,22).toUpperCase();seen.add(k);known.add(k);const o={g:q.g==='f'?'f':'m',b:clamp(q.b|0,0,4),sv:1};if(Number.isInteger(q.lk))o.lk=Math.abs(q.lk);if(/^data:image\/(jpeg|webp|png);base64,/.test(q.ph||'')){o.ph=q.ph;if(SHAPES[q.sh])o.sh=q.sh;if(Array.isArray(q.mk)&&q.mk.length===6&&q.mk.every(v=>v>=0&&v<=1))o.mk=[...q.mk];if(/^rgb\([\d,]+\)$/.test(q.sk||''))o.sk=q.sk}CFG[k]=o});
  if(!s.metadata?.fromCache)for(const k of[...known])if(!seen.has(k)){known.delete(k);delete CFG[k]}local();relook()},()=>{DB=null;lib()});lib()}
/* The line-up is kept with the account too; one write per pause in typing */
let lineT=0,lineBusy=false,lineOk=false;
function saveLine(){if(!DB||!lineOk)return;clearTimeout(lineT);lineT=setTimeout(async()=>{if(lineBusy)return saveLine();lineBusy=true;try{await DB.doc('lineup/main').set({names:parse(),girls:[...GIRL]})}catch{}lineBusy=false},900)}
async function bootNames(){let l=null;if(DB)try{const s=await DB.doc('lineup/main').get();if(s.exists)l=s.data();lineOk=!s.metadata?.fromCache||s.exists}catch{}
 (l?.girls||[]).forEach(n=>GIRL.add(String(n)));const mine=store.get('names',''),theirs=Array.isArray(l?.names)?l.names.map(String).join('\n'):'';$('names').value=(l?.seed&&mine?mine:theirs)||(GUEST?'':mine||NAMES);store.set('names',$('names').value);clear()}

/* ---------- account: the server only sends this page to someone who is logged in ---------- */
async function door(){subscribe(window.RaffleDB);try{await bootNames()}finally{document.body.classList.remove('loading')}}
$('logout').onclick=async()=>{clear();await window.RaffleDB.logout();location.reload()};
$('backup').onclick=()=>window.RaffleDB.download();
const roster=()=>parse().map(n=>n.toUpperCase());
function setNames(a){$('names').value=a.join('\n');store.set('names',$('names').value);clear();saveLine()}
let libRun=false;
function lib(){const run=state==='run';if(run&&libRun)return;libRun=run;const on=new Set(roster()),ks=Object.keys(CFG).filter(isSaved).sort();$('libnote').textContent=ks.length?`${ks.length} character, naka-save sa browser na ito`:'Wala pa';
 for(const b of['saveall','addall','newc'])$(b).disabled=run;$('addall').disabled=run||!ks.some(k=>!on.has(k));
 $('lib').replaceChildren(...ks.map((k,i)=>{const l=document.createElement('li'),t=document.createElement('button'),c=document.createElement('canvas'),b=document.createElement('b'),s=document.createElement('span'),d=document.createElement('div'),e=document.createElement('button'),x=document.createElement('button'),is=on.has(k);
  c.width=c.height=168;const g2=c.getContext('2d');g2.translate(83,98);g2.scale(1.9,1.9);head(g2,{...make(k,i),hide:!peek});b.textContent=k;s.textContent=is?'Kasali':'Hindi kasali';t.className='t';t.setAttribute('aria-pressed',is);t.append(c,b,s);l.className=is?'on':'';
  t.onclick=()=>{const a=parse();setNames(is?a.filter(n=>n.toUpperCase()!==k):[...a,k])};
  e.textContent='I-edit';e.onclick=()=>{let i=roster().indexOf(k);if(i<0){setNames([...parse(),k]);i=roster().indexOf(k)}if(i>=0)edit(i)};
  x.textContent='Burahin';x.onclick=()=>{if(x.dataset.y)drop(k);else{x.dataset.y=1;x.textContent='Sigurado?';setTimeout(()=>{x.textContent='Burahin';delete x.dataset.y},3000)}};
  t.disabled=e.disabled=x.disabled=run;d.className='d';d.append(e,x);l.append(t,d);return l}))}
const draft=()=>{const f=F[ei],i=f.li,q=D,n={...f};n.g=q.g;n.b=q.b;n.ph0=q.ph;n.shp=q.sh;n.mk=q.mk;n.skin=q.sk||SKIN[i*5%6];n.style=q.g==='f'?[1,5,1,2,5,6][i%6]:[0,3,4,7,2,0,6,4][i%8];return n};
function preview(){if(!D)return;const c=$('prev').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,CW,CH);c.translate(200,440);ell(c,0,-6,110,22,'#2b020999');c.scale(2.2,2.2);body(c,{...draft(),pose:'idle',ph:0,layer:'ring',prop:null,giant:false,emo:EMO,hide:0},.5)}
let orig=null,EMO=0,TOOL='move';
const toCanvas=(m,w,h)=>{const k=Math.min(1,1000/Math.max(w,h)),o=document.createElement('canvas');o.width=Math.round(w*k);o.height=Math.round(h*k);o.getContext('2d').drawImage(m,0,0,o.width,o.height);return o};
function tool(t){TOOL=t;$('tmove').setAttribute('aria-pressed',t==='move');$('terase').setAttribute('aria-pressed',t==='erase')}
/* a saved picture can be cut again, no new upload needed */
function fromSaved(){src=orig=null;$('zoom').value=1;cx=cy=0;const p=D.ph;if(!p)return;const m=new Image;m.onload=()=>{if(D&&D.ph===p&&!src){src=toCanvas(m,m.naturalWidth,m.naturalHeight);orig=toCanvas(m,m.naturalWidth,m.naturalHeight);cropView()}};m.src=p}
const fitK=(w,h)=>Math.max(w/src.width,h/src.height)*+$('zoom').value;
function cropDraw(c,w,h){const k=fitK(w,h),iw=src.width*k,ih=src.height*k,u=w/CW;cx=clamp(cx,-(iw/u+CW)/2+90,(iw/u+CW)/2-90);cy=clamp(cy,-(ih/u+CH)/2+90,(ih/u+CH)/2-90);c.imageSmoothingQuality='high';c.drawImage(src,w/2-iw/2+cx*u,h/2-ih/2+cy*u,iw,ih)}
const HANDLE=[[0,'mata'],[2,'mata'],[4,'bibig']];
function cropView(){const c=$('crop').getContext('2d');c.clearRect(0,0,CW,CH);$('zw').hidden=$('ptools').hidden=!src;
 if(!src){c.fillStyle='#ffd9dc';c.font='700 26px Barlow,Arial';c.textAlign='center';c.fillText('Pumili ng picture',200,235);c.fillText('ng mukha',200,268);c.strokeStyle='#ffd21f';c.lineWidth=5;c.beginPath();shapePath(c,'oval',4,4,CW-8,CH-8);c.stroke();return}
 c.fillStyle='#7d3040';for(let i=0;i<20;i++)for(let j=i%2;j<24;j+=2)c.fillRect(i*20,j*20,20,20);cropDraw(c,CW,CH);if(D.sh!=='libre'){c.fillStyle='#5c0615c8';c.beginPath();c.rect(0,0,CW,CH);shapePath(c,D.sh,0,0,CW,CH);c.fill('evenodd')}c.strokeStyle='#ffd21f';c.lineWidth=5;c.beginPath();shapePath(c,D.sh,2,2,CW-4,CH-4);c.stroke();
 if(TOOL==='move')for(const[n,t]of HANDLE){const x=D.mk[n]*CW,y=D.mk[n+1]*CH,m=n===4;c.lineWidth=7;c.strokeStyle='#2b0209';c.beginPath();c.ellipse(x,y,m?44:27,m?17:19,0,0,TAU);c.stroke();c.lineWidth=3.5;c.strokeStyle=m?'#ff5a7a':'#4fc3ff';c.stroke();c.font='700 19px Barlow,Arial';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#2b0209';c.strokeText(t,x,y+(m?38:-27));c.fillStyle='#fff';c.fillText(t,x,y+(m?38:-27))}
 document.querySelectorAll('#shapes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===D.sh))}
function keep(){if(!src)return;const o=document.createElement('canvas');o.width=250;o.height=300;const c=o.getContext('2d',{willReadFrequently:true});cropDraw(c,250,300);const x=clamp((D.mk[0]+D.mk[2])/2*250-35,0,180),y=clamp((D.mk[1]+D.mk[5])/2*300-18,0,264),d=c.getImageData(x,y,70,36).data;let a=[0,0,0],n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){n++;for(let j=0;j<3;j++)a[j]+=d[i+j]}if(n)D.sk='rgb('+a.map(v=>Math.round(v/n)).join()+')';let u=o.toDataURL('image/webp',.86);if(u.length>240000)u=o.toDataURL('image/jpeg',.85);D.ph=u;pic(D.ph);dirty()}
const dirty=()=>{$('edmsg').textContent='May binago. Pindutin ang '+(GUEST?'Gamitin.':'I-save.');preview()};
function edit(i,msg=''){ei=(i+F.length)%F.length;const f=F[ei],q=cfg(f.name);D={g:q.g,b:q.b,ph:q.ph,sk:q.sk,sh:q.sh||'oval',mk:[...(q.mk||MK0)]};EMO=0;tool('move');fromSaved();emos();$('edname').textContent=isSaved(f.name.toUpperCase())?'I-edit ang character':'Gawing character';$('nm').value=f.name;$('gen').value=q.g;$('bld').value=q.b;$('face').value='';$('edmsg').textContent=msg;$('noface').disabled=!q.ph;cropView();preview();if(!$('ed').open)$('ed').showModal()}
const emos=()=>document.querySelectorAll('#emos button').forEach((b,i)=>b.setAttribute('aria-pressed',i===EMO));
$('emos').append(...EMOS.map((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{EMO=i;emos();preview()};return b}));
$('shapes').append(...Object.entries(SHAPES).map(([k,t])=>{const b=document.createElement('button'),c=document.createElement('canvas');b.type='button';b.dataset.s=k;c.width=80;c.height=96;const x=c.getContext('2d');x.fillStyle='#d99a6c';x.strokeStyle='#2b0209';x.lineWidth=4;if(k==='libre')x.setLineDash([9,7]);x.beginPath();shapePath(x,k,4,4,72,88);x.fill();x.stroke();b.append(c,t);b.onclick=()=>{D.sh=k;cropView();dirty()};return b}));
$('tmove').onclick=()=>{tool('move');cropView()};$('terase').onclick=()=>{tool('erase');cropView();$('edmsg').textContent='Ikuskos sa background para mabura.'};
$('tback').onclick=()=>{if(!orig)return;src=toCanvas(orig,orig.width,orig.height);cropView();keep()};
async function commit(){const f=F[ei],old=f.name.toUpperCase(),nm=$('nm').value.replace(/^\s*\d+[.)]\s*/,'').trim().slice(0,22);if(!nm){$('edmsg').textContent='Lagyan ng pangalan.';return null}
 const k=nm.toUpperCase();if(k!==old&&roster().includes(k)){$('edmsg').textContent='May kasali nang ganyang pangalan.';return null}
 const q={g:D.g,b:D.b,lk:f.li,sv:1};if(D.ph){q.ph=D.ph;q.sk=D.sk;q.sh=D.sh;q.mk=D.mk}CFG[k]=q;const was=k!==old&&isSaved(old);local();
 if(nm!==f.name){const a=parse();a[ei]=nm;setNames(a)}else relook();if(was)await drop(old);
 $('edmsg').textContent='Sine-save...';const w=await push(k);if(GUEST)return`Handa na si ${nm}. Mawawala ito kapag ni-refresh ang page.`;return w==='account'?`Na-save na si ${nm}.`:w?`Na-save na si ${nm} sa browser na ito.`:'Hindi na-save. Puno na o naka-block ang storage ng browser.'}
$('face').onchange=e=>{const file=e.target.files[0];if(!file)return;const m=new Image,u=URL.createObjectURL(file);m.onload=()=>{src=toCanvas(m,m.naturalWidth,m.naturalHeight);orig=toCanvas(m,m.naturalWidth,m.naturalHeight);URL.revokeObjectURL(u);cx=cy=0;$('zoom').value=1;D.mk=[...MK0];tool('move');$('noface').disabled=false;keep();cropView();$('edmsg').textContent='Igitna ang mukha, tapos itapat ang mga bilog sa mata at bibig.'};m.onerror=()=>{$('edmsg').textContent='Hindi mabuksan ang picture. Subukan ang JPG o PNG.'};m.src=u};
$('zoom').oninput=cropView;$('zoom').onchange=keep;$('nm').oninput=()=>{$('edmsg').textContent='May binago. Pindutin ang '+(GUEST?'Gamitin.':'I-save.')};
{let d=null,h=-1;const c=$('crop'),at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*CW/b.width,(e.clientY-b.top)*CH/b.height]};
 const rub=([x0,y0],[x,y])=>{const k=fitK(CW,CH),ox=CW/2-src.width*k/2+cx,oy=CH/2-src.height*k/2+cy,q=src.getContext('2d');q.save();q.globalCompositeOperation='destination-out';q.lineCap='round';q.lineWidth=38/k;q.beginPath();q.moveTo((x0-ox)/k,(y0-oy)/k);q.lineTo((x-ox)/k+.01,(y-oy)/k);q.stroke();q.restore()};
 c.onpointerdown=e=>{if(!src)return $('face').click();d=at(e);c.setPointerCapture(e.pointerId);h=-1;if(TOOL==='move'){let best=46;for(const[n]of HANDLE){const q=Math.hypot(D.mk[n]*CW-d[0],D.mk[n+1]*CH-d[1]);if(q<best){best=q;h=n}}}else{rub(d,d);cropView()}};
 c.onpointermove=e=>{if(!d)return;const p=at(e);if(TOOL==='erase')rub(d,p);else if(h>=0){D.mk[h]=clamp(p[0]/CW,.04,.96);D.mk[h+1]=clamp(p[1]/CH,.04,.96)}else{cx+=p[0]-d[0];cy+=p[1]-d[1]}d=p;cropView()};
 c.onpointerup=c.onpointercancel=()=>{if(d){d=null;keep()}}}
$('gen').onchange=$('bld').onchange=()=>{D.g=$('gen').value;D.b=+$('bld').value;dirty()};
$('noface').onclick=()=>{src=orig=null;delete D.ph;delete D.sk;$('face').value='';$('noface').disabled=true;cropView();dirty()};
$('nextf').onclick=async()=>{const m=await commit();if(m)edit(ei+1,m)};$('edok').onclick=async()=>{const m=await commit();if(m){$('edmsg').textContent=m;$('ed').close();$('libnote').textContent=m}};$('edx').onclick=()=>$('ed').close();
$('saveall').onclick=async()=>{$('saveall').disabled=true;let ok=0;const l=F.map((f,i)=>[f.name.toUpperCase(),f.li]);for(const[k,i]of l){const q=cfg(k);q.sv=1;q.lk??=i}local();for(const[k]of l)if(await push(k)==='account')ok++;relook();$('libnote').textContent=ok===l.length?`Na-save lahat ng ${ok}.`:'Na-save sa browser na ito.'};
$('addall').onclick=()=>{const on=new Set(roster());setNames([...parse(),...Object.keys(CFG).filter(k=>isSaved(k)&&!on.has(k)).sort()].slice(0,40))};
if(GUEST){$('edok').textContent='Gamitin';$('nextf').textContent='Gamitin, sunod';$('names').placeholder='Isang pangalan bawat linya'}
$('peek').onclick=()=>{peek=!peek;$('peek').textContent=peek?'Itago ang mga mukha':'Ipakita ang mga mukha';$('peek').setAttribute('aria-pressed',peek);ui()};
$('newc').onclick=()=>{const on=new Set([...roster(),...Object.keys(CFG)]);let n=1;while(on.has('BAGO '+n))n++;if(parse().length>=40){$('libnote').textContent='Puno na, 40 lang ang kasya.';return}setNames([...parse(),'BAGO '+n]);edit(F.length-1);$('nm').select()};
$('start').onclick=begin;$('cont').onclick=()=>{going=true};$('skip').onclick=()=>skipNow(false);$('skipall').onclick=()=>skipNow(true);
$('again').onclick=()=>{const a=$('names').value.split('\n'),i=a.findIndex(s=>s.replace(/^\s*\d+[.)]\s*/,'').trim().slice(0,22)===champ.name);if(i>=0)a.splice(i,1);$('names').value=a.join('\n');store.set('names',$('names').value);begin()};
$('reset').onclick=clear;
function setView(){const ks=[...new Set(roster())],ok=k=>ks.includes(k);if(!ok(SCRIPT.win))SCRIPT.win='';SCRIPT.outs=Array.from({length:Math.max(0,ks.length-1)},(_,i)=>ok(SCRIPT.outs[i])&&SCRIPT.outs[i]!==SCRIPT.win?SCRIPT.outs[i]:'');
 $('howr').checked=!SCRIPT.on;$('hows').checked=SCRIPT.on;$('custom').hidden=!SCRIPT.on;const fill=(el,v,no)=>{el.replaceChildren(new Option('Random',''),...ks.filter(k=>k===v||!no.has(k)).map(k=>new Option(k,k)));el.value=v};
 fill($('win'),SCRIPT.win,new Set(SCRIPT.outs));const used=new Set([SCRIPT.win,...SCRIPT.outs]);
 if($('outs').children.length!==SCRIPT.outs.length)$('outs').replaceChildren(...SCRIPT.outs.map((_,i)=>{const l=document.createElement('label'),e=document.createElement('select');e.id='out'+i;e.onchange=()=>{SCRIPT.outs[i]=e.value;setView()};l.append(i?`Ika-${i+1}`:'Una',e);return l}));
 SCRIPT.outs.forEach((v,i)=>fill($('out'+i),v,used));ui()}
$('gear').onclick=()=>{setView();$('set').showModal()};$('setok').onclick=()=>$('set').close();
$('howr').onchange=$('hows').onchange=()=>{SCRIPT.on=$('hows').checked;setView()};$('win').onchange=e=>{SCRIPT.win=e.target.value;setView()};$('pause').onclick=()=>setPause(!paused);
$('speed').onchange=e=>{speed=+e.target.value;store.set('speed',speed)};
for(let i=10;i<=20;i++)$('secs').add(new Option(`Round: ${i} seconds`,i));$('secs').value=String(secs);$('secs').onchange=e=>{secs=+e.target.value;store.set('secs',secs)};
$('voxt').onclick=async()=>{const m=$('voxm');if(!soundOn)return void(m.textContent='Naka-off ang Sound. I-on muna sa itaas.');Snd.boot();m.textContent='Nilo-load...';await Promise.all([clipsReady,tape(reel())]);m.textContent=play([LN().open[0][0],LN().open[0][1],LN().full[0][1]])?(TR.lang!=='en'?'Gumagana ang boses.':vgen==='f'?'Boses ng babae':'Boses ng lalaki'):'Hindi ma-load ang boses. I-refresh ang page.'};
$('lang').onchange=e=>{vgen=e.target.value;store.set('vgen',vgen);hush();tape(reel())};
const snd=()=>{$('snd').textContent='Sound: '+(soundOn?'on':'off');$('snd').setAttribute('aria-pressed',soundOn);if(out)out.gain.value=soundOn?.8:0;if(!soundOn)hush()};snd();
$('snd').onclick=()=>{soundOn=!soundOn;store.set('snd',soundOn?'1':'0');snd()};
if(!$('show').requestFullscreen)$('full').hidden=true;
$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():$('show').requestFullscreen())?.catch(()=>{$('full').hidden=true})};
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'Exit full screen':'Full screen');
clear();
let prev=performance.now();
function frame(now){const real=Math.min(.05,(now-prev)/1000);prev=now;const dt=paused?0:real*speed*slow;
 if(dt){T+=dt;RT+=real*speed;runJobs();music();flash=Math.max(0,flash-real*speed*3);if(state==='run')brawl(dt);
  for(const p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.r+=p.vr*dt;p.l-=dt}fx=fx.filter(p=>p.l>0);shake=Math.max(0,shake-dt*40);
  if(follow)follow();const cd=dt/slow,k=1-Math.exp(-cd*5);cam.r=lerp(cam.r,cam.tr,k);lines=lerp(lines,slow<1?1:0,1-Math.exp(-cd*9));hlk=lerp(hlk,hl?1:0,1-Math.exp(-cd*10));bars=lerp(bars,slow<1?1:0,1-Math.exp(-cd*8));cam.x=lerp(cam.x,cam.tx,k);cam.y=lerp(cam.y,cam.ty,k);cam.z=lerp(cam.z,cam.tz,k)}
 render();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
door();
}
