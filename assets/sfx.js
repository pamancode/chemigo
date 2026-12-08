/* ChemiGo SFX — efek suara & musik chiptune, dibuat langsung dengan Web Audio (tanpa file audio).
   API: ChemiSFX.play(kind), ChemiSFX.music(theme|null), ChemiSFX.setEnabled(bool), ChemiSFX.enabled */
(function(){
'use strict';
let ctx=null,master=null,sfxBus=null,musicBus=null,enabled=true,curTheme=null,musicTimer=0,nextNote=0,step=0;
try{const v=localStorage.getItem('chemigo-sound');if(v!==null)enabled=v==='1';}catch{}
function ac(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A();master=ctx.createGain();master.gain.value=.8;master.connect(ctx.destination);sfxBus=ctx.createGain();sfxBus.gain.value=.55;sfxBus.connect(master);musicBus=ctx.createGain();musicBus.gain.value=.16;musicBus.connect(master);}if(ctx.state==='suspended')ctx.resume();return ctx;}
// Browser hanya mengizinkan audio setelah interaksi pertama
const unlock=()=>{if(!enabled)return;ac();if(curTheme&&!musicTimer)startLoop();};
['pointerdown','keydown','touchstart'].forEach(e=>window.addEventListener(e,unlock,{passive:true}));

function tone({f=440,f2=null,t=0,d=.12,type='square',v=.3,a=.005,bus=sfxBus,slide='exp'}){const c=ac();if(!c)return;const s=c.currentTime+t,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(f2)(slide==='lin'?o.frequency.linearRampToValueAtTime(f2,s+d):o.frequency.exponentialRampToValueAtTime(f2,s+d));g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+a);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g);g.connect(bus);o.start(s);o.stop(s+d+.02);}
function noise({t=0,d=.15,v=.3,f=1200,q=1,type='lowpass',f2=null}){const c=ac();if(!c)return;const s=c.currentTime+t,len=Math.ceil(c.sampleRate*d),buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;const src=c.createBufferSource();src.buffer=buf;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,s);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,s+d);fl.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);src.connect(fl);fl.connect(g);g.connect(sfxBus);src.start(s);}
const arp=(notes,gap,o)=>notes.forEach((f,i)=>tone({f,t:i*gap,...o}));

const SFX={
 click:()=>tone({f:880,d:.05,type:'triangle',v:.18}),
 step:()=>tone({f:140,f2:90,d:.06,type:'triangle',v:.12}),
 jump:()=>tone({f:280,f2:720,d:.16,type:'square',v:.16}),
 land:()=>noise({d:.08,v:.12,f:500}),
 coin:()=>{tone({f:988,d:.07,type:'square',v:.14});tone({f:1319,t:.07,d:.22,type:'square',v:.14});},
 atom:()=>{arp([784,988,1175,1568],.055,{d:.14,type:'triangle',v:.2});tone({f:2093,t:.22,d:.25,type:'sine',v:.1});},
 bad:()=>{tone({f:220,f2:150,d:.22,type:'sawtooth',v:.14});tone({f:160,f2:110,t:.1,d:.22,type:'sawtooth',v:.12});},
 stomp:()=>{tone({f:520,f2:120,d:.14,type:'square',v:.2});noise({d:.1,v:.18,f:900});},
 spring:()=>tone({f:180,f2:900,d:.32,type:'triangle',v:.24,slide:'lin'}),
 hurt:()=>{tone({f:440,f2:110,d:.35,type:'sawtooth',v:.2});noise({d:.2,v:.12,f:700});},
 splash:()=>{noise({d:.45,v:.25,f:2500,f2:300,type:'bandpass',q:.8});tone({f:300,f2:80,d:.3,type:'sine',v:.15});},
 checkpoint:()=>arp([523,659,784,1047],.08,{d:.2,type:'square',v:.13}),
 reactor:()=>{noise({d:1.4,v:.18,f:300,f2:3000,type:'bandpass',q:2});tone({f:110,f2:440,d:1.4,type:'sawtooth',v:.08,slide:'lin'});},
 success:()=>arp([659,784,1047],.09,{d:.22,type:'square',v:.15}),
 correct:()=>arp([659,784,1047],.09,{d:.22,type:'square',v:.15}),
 wrong:()=>{tone({f:330,f2:300,d:.18,type:'square',v:.14});tone({f:247,f2:220,t:.18,d:.32,type:'square',v:.14});},
 reaction:()=>{noise({d:.7,v:.15,f:600,f2:2400,type:'bandpass',q:1.5});arp([262,330,392],.12,{d:.3,type:'triangle',v:.15});},
 win:()=>{const m=[523,659,784,1047,784,1047,1319];m.forEach((f,i)=>tone({f,t:i*.11,d:i===m.length-1?.6:.16,type:'square',v:.15}));arp([262,330,392,523],.11,{d:.4,type:'triangle',v:.12});},
 fail:()=>[392,370,349,330].forEach((f,i)=>tone({f,f2:i===3?220:null,t:i*.22,d:i===3?.7:.22,type:'square',v:.14})),
 shoot:()=>tone({f:880,f2:520,d:.07,type:'square',v:.06}),
 hit:()=>noise({d:.05,v:.08,f:1800}),
 boom:()=>{noise({d:.8,v:.4,f:900,f2:120});tone({f:120,f2:40,d:.7,type:'sine',v:.4});},
 start:()=>arp([392,523,659,784],.07,{d:.18,type:'square',v:.14}),
 pause:()=>{tone({f:660,d:.08,type:'square',v:.12});tone({f:440,t:.09,d:.12,type:'square',v:.12});},
};

/* ---------- Musik latar (loop chiptune) ---------- */
const N=n=>n?440*Math.pow(2,(n-69)/12):0;// MIDI -> Hz
const THEMES={
 jump:{bpm:132,lead:[72,0,76,79,0,76,72,0,74,0,77,81,0,77,74,0,76,0,79,84,0,79,76,0,74,77,76,74,72,0,0,0],bass:[48,48,55,55,53,53,50,50,52,52,55,55,53,55,48,48],wave:'square'},
 lab:{bpm:118,lead:[67,0,72,0,76,74,72,0,69,0,72,0,77,76,74,0,71,0,74,0,79,77,76,0,72,74,76,77,79,0,0,0],bass:[48,48,45,45,50,50,43,43,48,48,45,45,50,43,48,48],wave:'square'},
 forest:{bpm:126,lead:[76,79,83,0,81,79,76,0,74,76,79,0,78,76,74,0,72,76,79,84,83,79,76,0,74,78,81,79,76,0,0,0],bass:[52,52,48,48,50,50,55,55,52,52,48,48,50,55,52,52],wave:'triangle'},
 cave:{bpm:104,lead:[69,0,72,0,71,0,68,0,69,0,76,0,74,72,71,0,69,0,72,0,77,0,76,0,74,72,71,68,69,0,0,0],bass:[45,45,45,45,41,41,43,43,45,45,45,45,40,40,45,45],wave:'square'},
 arena:{bpm:140,lead:[69,0,69,72,0,74,76,0,74,72,69,0,67,0,69,0,72,0,72,76,0,79,81,0,79,76,74,72,74,0,0,0],bass:[45,45,45,45,41,41,43,43,45,45,45,45,48,48,43,43],wave:'sawtooth'},
 gas:{bpm:136,lead:[79,83,86,0,84,83,79,0,81,84,88,0,86,84,81,0,79,83,86,91,88,86,84,0,83,81,79,81,83,0,0,0],bass:[55,55,52,52,48,48,50,50,55,55,52,52,48,50,55,55],wave:'triangle'},
};
function schedule(){const c=ctx;if(!c||!curTheme)return;const th=THEMES[curTheme],sp=60/th.bpm/2;// not 1/8
 while(nextNote<c.currentTime+.25){const t=nextNote-c.currentTime;const ln=th.lead[step%th.lead.length];if(ln)tone({f:N(ln),t,d:sp*.9,type:th.wave,v:.5,a:.01,bus:musicBus});if(step%2===0){const bn=th.bass[(step/2)%th.bass.length];tone({f:N(bn-12),t,d:sp*1.8,type:'triangle',v:.8,a:.01,bus:musicBus});}
  if(step%4===0)tone({f:120,f2:50,t,d:.12,type:'sine',v:.5,bus:musicBus});// kick
  if(step%4===2){const c2=ctx,s=c2.currentTime+t,len=Math.ceil(c2.sampleRate*.05),b=c2.createBuffer(1,len,c2.sampleRate),ch=b.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;const src=c2.createBufferSource();src.buffer=b;const fl=c2.createBiquadFilter();fl.type='highpass';fl.frequency.value=6000;const g=c2.createGain();g.gain.setValueAtTime(.25,s);g.gain.exponentialRampToValueAtTime(.001,s+.05);src.connect(fl);fl.connect(g);g.connect(musicBus);src.start(s);}// hi-hat
  nextNote+=sp;step++;}}
function startLoop(){const c=ac();if(!c)return;clearInterval(musicTimer);nextNote=c.currentTime+.08;step=0;musicTimer=setInterval(schedule,60);schedule();}
function stopLoop(){clearInterval(musicTimer);musicTimer=0;}

window.ChemiSFX={
 play(kind){if(!enabled)return;const f=SFX[kind]||SFX.click;try{f();}catch{}},
 music(theme){if(theme===curTheme)return;curTheme=theme&&THEMES[theme]?theme:null;stopLoop();if(curTheme&&enabled&&ctx)startLoop();else if(curTheme&&enabled){try{startLoop();}catch{}}},
 setEnabled(v){enabled=!!v;try{localStorage.setItem('chemigo-sound',enabled?'1':'0');}catch{}if(!enabled){stopLoop();}else{ac();if(curTheme)startLoop();}},
 get enabled(){return enabled;}
};
})();
