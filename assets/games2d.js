/* ChemiGo — 4 mini game 2D (Timbangan Reaksi, Tangkap Atom, Portal Hukum, Kartu Rumus).
   Memakai aset kartun dari jump2d.js (window.ChemiArt).
   API: const G = ChemiGames2D(stageEl, hooks); G.start(kind); G.hide(); G.paused
   hooks: onSound(kind), onFinish({kind,score,correct,total,stars}), onExit(), onMenu(), data:{equations,mass,sortCards,sortWhy,names} */
(function(){
'use strict';
const ART=window.ChemiArt;if(!ART)return;
const {drawMonkey,drawHeart,star,rr,fitLines,seeded,drawFlask,FONT}=ART;
const SUB='₀₁₂₃₄₅₆₇₈₉';const subs=s=>String(s).replace(/\d/g,d=>SUB[d]);
const plain=s=>String(s).replace(/[₀-₉]/g,c=>SUB.indexOf(c));
const parse=f=>{const o={};for(const m of plain(f).matchAll(/([A-Z][a-z]?)(\d*)/g))o[m[1]]=(o[m[1]]||0)+ +(m[2]||1);return o;};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const ATOM={H:['#ffffff','#9aa7b4','#334155'],O:['#ff5a5f','#b42328','#ffffff'],C:['#3f4752','#14181d','#ffffff'],N:['#4f8cff','#1f4fb8','#ffffff'],Na:['#b48cff','#6d3fd1','#ffffff'],Cl:['#5fe07a','#1f9c3e','#0b3d17'],Mg:['#c7f36b','#6c9a1a','#1f3305'],S:['#ffe14d','#c79a00','#4a3600'],Ca:['#ffb35c','#c26a00','#3d2000'],K:['#e3a6ff','#9b3fd1','#ffffff'],Fe:['#d79a72','#8a4b2a','#ffffff']};
const AR={H:1,C:12,N:14,O:16,Na:23,Mg:24,S:32,Cl:35.5,K:39,Ca:40,Fe:56};
function atom(ctx,x,y,r,sym,label=true){const c=ATOM[sym]||['#ccc','#888','#222'];const g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.15,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.lineWidth=Math.max(1.5,r*.12);ctx.strokeStyle=c[1];ctx.stroke();if(label&&r>=8){ctx.font=`800 ${sym.length>1?r*.8:r*.95}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c[2];ctx.fillText(sym,x,y+1);}}
function molecule(ctx,x,y,formula,r){const cnt=parse(formula);const parts=Object.entries(cnt).flatMap(([k,n])=>Array(n).fill(k));const center=parts.find(a=>a!=='H')||parts[0];const rest=[...parts];rest.splice(rest.indexOf(center),1);const R=r*1.55;
 rest.forEach((a,i)=>{const ang=-Math.PI/2+(i-(rest.length-1)/2)*(rest.length>3?1.15:rest.length>2?1.5:2.2);ctx.strokeStyle='#ffffffcc';ctx.lineWidth=r*.35;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(ang)*R,y+Math.sin(ang)*R+R*.6);ctx.stroke();});
 rest.forEach((a,i)=>{const ang=-Math.PI/2+(i-(rest.length-1)/2)*(rest.length>3?1.15:rest.length>2?1.5:2.2);atom(ctx,x+Math.cos(ang)*R,y+Math.sin(ang)*R+R*.6,a==='H'?r*.7:r*.85,a,r>=12);});atom(ctx,x,y,r,center,r>=12);}
function star5(ctx,x,y,r,color){ctx.save();ctx.translate(x,y);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=color==='#ffcc22'?'#c98a00':'#aab2bf';ctx.stroke();ctx.restore();}

window.ChemiGames2D=function(stage,hooks={}){
 const cv=document.createElement('canvas');cv.className='cg-games2d';cv.tabIndex=0;stage.appendChild(cv);const ctx=cv.getContext('2d');
 let W=0,H=0,dpr=1,sc=1,vw=960,vh=540,oy=0,bgCache=null,bgKey='';
 let visible=false,raf=0,last=0,time=0,blinkT=2,kind=null,G=null,phase='intro',res=null,buttons=[],particles=[],msg=null,shakeT=0,ty=0;
 const touch=navigator.maxTouchPoints>0;const api={paused:false};const D=hooks.data||{};
 const snd=k=>hooks.onSound?.(k);
 function layout(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);sc=H/540;vw=W/sc;vh=540;const minW=W<700?600:820;if(vw<minW){sc=W/minW;vw=minW;vh=H/sc;}oy=Math.max(0,(vh-540)/2);bgKey='';}

 /* ---------- latar ---------- */
 const THEME={balance:'lab',catch:'sky',portal:'ruins',memory:'lab'};
 function buildBg(theme){const c=document.createElement('canvas');c.width=Math.ceil(vw*sc*dpr);c.height=Math.ceil(vh*sc*dpr);const b=c.getContext('2d');b.setTransform(sc*dpr,0,0,sc*dpr,0,0);const r=seeded(9);const floorY=oy+470;
  if(theme==='lab'){const g=b.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#e7f6f2');g.addColorStop(1,'#cfe9e3');b.fillStyle=g;b.fillRect(0,0,vw,vh);
   for(let x=60;x<vw;x+=330){b.fillStyle='#bfe6fb';b.beginPath();b.moveTo(x,floorY-150);b.lineTo(x,floorY-300);b.arc(x+70,floorY-300,70,Math.PI,0);b.lineTo(x+140,floorY-150);b.closePath();b.fill();b.strokeStyle='#9fc9c0';b.lineWidth=8;b.stroke();b.fillStyle='#ffffffd0';for(const [dx,dy,rad] of [[40,-280,16],[60,-288,20],[82,-280,15]]){b.beginPath();b.arc(x+dx,floorY+dy,rad,0,Math.PI*2);b.fill();}}
   for(let x=230;x<vw;x+=330){b.fillStyle='#a77b4f';rr(b,x-60,floorY-230,120,8,3);b.fill();rr(b,x-60,floorY-170,120,8,3);b.fill();const cols=['#38bdf8','#22c55e','#f472b6','#a855f7','#f59e0b'];for(let k=0;k<4;k++){b.fillStyle=cols[Math.floor(r()*5)];rr(b,x-50+k*28,floorY-262,16,32,6);b.fill();b.fillStyle=cols[Math.floor(r()*5)];rr(b,x-48+k*27,floorY-200,14,30,6);b.fill();}}
   b.fillStyle='#c8a274';b.fillRect(0,floorY,vw,vh-floorY);b.fillStyle='#b38b5d';for(let x=0;x<vw;x+=90)b.fillRect(x,floorY,3,vh-floorY);b.fillStyle='#a07a4f';b.fillRect(0,floorY,vw,6);}
  else if(theme==='sky'){const g=b.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#5fbef5');g.addColorStop(1,'#dff5ff');b.fillStyle=g;b.fillRect(0,0,vw,vh);for(let i=0;i<7;i++){const x=r()*vw,y=40+r()*200,s=.6+r()*.8;b.fillStyle='#ffffffe0';for(const [dx,dy,rad] of [[0,0,26],[24,-10,30],[52,0,24]]){b.beginPath();b.arc(x+dx*s,y+dy*s,rad*s,0,Math.PI*2);b.fill();}}
   for(let x=0;x<vw;x+=70+r()*60){const rad=30+r()*30;b.fillStyle='#4fae3a';b.beginPath();b.arc(x,floorY-10,rad,Math.PI,0);b.fill();}b.fillStyle='#58b83a';b.fillRect(0,floorY-12,vw,16);b.fillStyle='#9c6436';b.fillRect(0,floorY+4,vw,vh-floorY);b.fillStyle='#8c552c';for(let y=floorY+26;y<vh;y+=24)for(let x=(y/24%2)*20;x<vw;x+=40){rr(b,x,y,30,14,6);b.fill();}}
  else{const g=b.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#7cc8e8');g.addColorStop(1,'#dff3e8');b.fillStyle=g;b.fillRect(0,0,vw,vh);b.fillStyle='#8fb9a2';b.beginPath();b.moveTo(0,floorY-120);for(let x=0;x<=vw;x+=60)b.lineTo(x,floorY-160-r()*90);b.lineTo(vw,floorY);b.lineTo(0,floorY);b.fill();
   b.fillStyle='#7f8a93';for(let x=0;x<vw;x+=46){rr(b,x,floorY-70,44,26,4);b.fill();}b.fillStyle='#6b7680';for(let x=23;x<vw;x+=46){rr(b,x,floorY-44,44,26,4);b.fill();}b.fillStyle='#4fae3a';for(let x=0;x<vw;x+=30+r()*40){b.beginPath();b.arc(x,floorY-70,10+r()*10,Math.PI,0);b.fill();}b.fillStyle='#6d8a4a';b.fillRect(0,floorY-18,vw,vh);b.fillStyle='#58b83a';b.fillRect(0,floorY-18,vw,8);}
  return c;}
 function drawBg(){const k=THEME[kind]+vw+'x'+vh;if(bgKey!==k){bgCache=buildBg(THEME[kind]);bgKey=k;}ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bgCache,0,0);ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);}

 /* ---------- UI helper ---------- */
 const addBtn=(x,y,w,h,action)=>buttons.push({x,y:y+ty,w,h,action});
 function text(t,x,y,size,color,align='center',weight=800){ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
 function para(t,x,y,maxW,sizes,color,maxLines=4,weight='700',align='center'){const f=fitLines(ctx,t,maxW,maxLines,sizes,weight,FONT);const lh=f.size*1.3;f.lines.forEach((ln,k)=>text(ln,x,y+k*lh,f.size,color,align,+weight));return f.lines.length*lh;}
 function btn(label,x,y,w,h,color,action,disabled){const c={blue:['#4f9cff','#2f6fd6','#1c4f9c'],green:['#4ade80','#16a34a','#166534'],red:['#fb7185','#e11d48','#9f1239'],gray:['#e2e8f0','#cbd5e1','#94a3b8']}[color]||['#ffd84a','#ffab1a','#a85b00'];ctx.save();if(disabled)ctx.globalAlpha=.45;ctx.fillStyle=c[2];rr(ctx,x,y+4,w,h,Math.min(h/2,22));ctx.fill();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.strokeStyle=c[2];ctx.lineWidth=3;rr(ctx,x,y,w,h,Math.min(h/2,22));ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff55';rr(ctx,x+8,y+4,w-16,h*.25,6);ctx.fill();ctx.font=`900 ${Math.min(22,h*.45)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle=c[2];ctx.strokeText(label,x+w/2,y+h/2+1);ctx.fillStyle=color==='gray'?'#475569':'#fff';ctx.fillText(label,x+w/2,y+h/2+1);ctx.restore();if(!disabled)addBtn(x,y,w,h,action);}
 function card(x,y,w,h,r=24,edge='#2f6fd6',shadow='#1d4ea8'){ctx.fillStyle=shadow;rr(ctx,x,y+6,w,h,r);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle=edge;ctx.lineWidth=4;rr(ctx,x,y,w,h,r);ctx.fill();ctx.stroke();}
 function pill(t,x,y,w){ctx.fillStyle='#b3703b';ctx.strokeStyle='#6b3d17';ctx.lineWidth=3;rr(ctx,x,y,w,32,12);ctx.fill();ctx.stroke();ctx.fillStyle='#c98550';rr(ctx,x+4,y+3,w-8,9,5);ctx.fill();ctx.font=`900 17px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#5a3010';ctx.strokeText(t,x+w/2,y+17);ctx.fillStyle='#fff';ctx.fillText(t,x+w/2,y+17);}
 function say(t,color,dur=2){msg={t,color:color||'#173b8f',d:dur};}
 function sparkle(x,y,color,n=16){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=100+Math.random()*220;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,life:.8,max:.8,r:5+Math.random()*6,rot:Math.random()*3,color:i%2?color:'#fff7b0'});}}
 function miko(x,y,s,pose,face=1){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,0,22*s,6*s,0,0,Math.PI*2);ctx.fill();ctx.scale(face*s,s);if(pose==='celebrate')ctx.translate(0,-Math.abs(Math.sin(time*9))*8);drawMonkey(ctx,pose,time,blinkT<0&&pose==='idle');ctx.restore();}

 function hud(){const pad=14;
  // avatar + hati
  const ax=pad+30,ay=pad+30;if(G.hearts!=null){ctx.fillStyle='#fff6e8';ctx.strokeStyle='#c8955b';ctx.lineWidth=3;rr(ctx,ax,ay-20,134,40,20);ctx.fill();ctx.stroke();for(let k=0;k<3;k++)drawHeart(ctx,ax+44+k*30,ay+2,1.1,k<G.hearts);}
  ctx.save();ctx.beginPath();ctx.arc(ax,ay,30,0,Math.PI*2);const ag=ctx.createLinearGradient(0,ay-30,0,ay+30);ag.addColorStop(0,'#7cc9ff');ag.addColorStop(1,'#3a8ee6');ctx.fillStyle=ag;ctx.fill();ctx.clip();ctx.translate(ax,ay+43);ctx.scale(.56,.56);drawMonkey(ctx,'idle',time,blinkT<0);ctx.restore();ctx.beginPath();ctx.arc(ax,ay,30,0,Math.PI*2);ctx.strokeStyle='#2c5fa8';ctx.lineWidth=4;ctx.stroke();
  const pbx=vw-pad-48;ctx.fillStyle='#2f7fe6';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(pbx+24,pad+24,23,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';rr(ctx,pbx+15,pad+13,6,22,2);ctx.fill();rr(ctx,pbx+27,pad+13,6,22,2);ctx.fill();buttons.push({x:pbx,y:pad,w:48,h:48,action:'pause'});
  // skor, info, dan timer sejajar satu baris di samping tombol jeda
  ctx.font=`900 17px ${FONT}`;let x=pbx-8;const y=pad+8;const chip=(t,timer)=>{if(!t)return;const w=ctx.measureText(t).width+24;x-=w;if(timer){const urgent=G.time<=10;ctx.fillStyle=urgent?'#ffe1e1':'#fff4c7';ctx.strokeStyle=urgent?'#e11d48':'#e0a400';ctx.lineWidth=3;rr(ctx,x,y,w,32,12);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=urgent?'#be123c':'#8a5a00';ctx.fillText(t,x+w/2,y+17);}else pill(t,x,y,w);x-=6;};
  const info=G.info();chip(info,/^⏱/.test(info));chip('Skor '+G.score);}

 /* ================= GAME 1: Timbangan Reaksi ================= */
 const Balance={title:'Timbangan Reaksi',theme:'lab',how:['Atur koefisien dengan tombol − dan +','Timbangan seimbang jika jumlah setiap atom kiri = kanan','Tekan "Cek" — gunakan koefisien paling sederhana'],
  init(){const eqs=D.equations||[];const pick=shuffle(eqs.filter(e=>e.lvl===1)).slice(0,3).concat(shuffle(eqs.filter(e=>e.lvl>1)).slice(0,2));G={...G,eqs:pick,i:0,score:0,correct:0,total:pick.length,tries:0,coef:null,solved:false,tilt:0,info:()=>'Reaksi '+(G.i+1)+'/'+G.total};this.round();},
  round(){const e=G.eqs[G.i];G.coef=[...e.r,...e.p].map(()=>1);G.tries=0;G.solved=false;},
  counts(){const e=G.eqs[G.i],L={},R={};e.r.forEach((f,j)=>{for(const [k,n] of Object.entries(parse(f)))L[k]=(L[k]||0)+n*G.coef[j];});e.p.forEach((f,j)=>{for(const [k,n] of Object.entries(parse(f)))R[k]=(R[k]||0)+n*G.coef[e.r.length+j];});return {L,R,els:[...new Set([...Object.keys(L),...Object.keys(R)])]};},
  step(dt){const {L,R}=this.counts();const sl=Object.values(L).reduce((a,b)=>a+b,0),sr=Object.values(R).reduce((a,b)=>a+b,0);const bal=this.balanced();const target=bal?0:Math.max(-.2,Math.min(.2,(sr-sl)*.035||(.06*Math.sin(time*3))));G.tilt+=(target-G.tilt)*Math.min(1,dt*5);},
  balanced(){const {L,R,els}=this.counts();return els.every(k=>L[k]===R[k]);},
  draw(){const e=G.eqs[G.i],cx=vw/2,nR=e.r.length;
   // timbangan
   const py=150,beam=Math.max(120,Math.min(300,vw*.32,vw/2-118));ctx.save();ctx.translate(cx,py);ctx.fillStyle='#f5b301';ctx.strokeStyle='#8a5a00';ctx.lineWidth=3;rr(ctx,-60,236,120,18,6);ctx.fill();ctx.stroke();rr(ctx,-9,0,18,240,4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-6,13,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.rotate(G.tilt);rr(ctx,-beam-10,-8,beam*2+20,16,8);ctx.fill();ctx.stroke();ctx.restore();
   const sides=[[-1,e.r,0],[1,e.p,nR]];for(const [sd,list,off] of sides){const hx=cx+sd*beam*Math.cos(G.tilt),hy=py+sd*beam*Math.sin(G.tilt);ctx.strokeStyle='#8a5a00';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx-90,hy+120);ctx.moveTo(hx,hy);ctx.lineTo(hx+90,hy+120);ctx.stroke();ctx.fillStyle='#f5b301';ctx.beginPath();ctx.ellipse(hx,hy+122,110,18,0,0,Math.PI);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(hx,hy+122,110,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    // molekul di atas piring
    const mols=list.flatMap((f,j)=>Array(G.coef[off+j]).fill(f));const PR=4,r=mols.length>8?10:13;mols.forEach((f,k)=>{const row=Math.floor(k/PR),col=k%PR,inRow=Math.min(PR,mols.length-row*PR);molecule(ctx,hx+(col-(inRow-1)/2)*50,hy+98-row*44,f,r);});
    text(sd<0?'REAKTAN':'PRODUK',hx,hy+156,13,'#7a5a1a');}
   // koefisien
   const species=[...e.r,...e.p],n=species.length,cw=Math.min(150,(vw-80)/(n+.6)),total=n*cw+cw*.6,x0=cx-total/2,cy=372;let x=x0;species.forEach((f,j)=>{if(j===nR){text('→',x+cw*.3,cy+30,30,'#173b8f');x+=cw*.6;}else if(j>0){text('+',x-2,cy+30,24,'#173b8f');}
    ctx.fillStyle='#fff';ctx.strokeStyle='#9cc0f5';ctx.lineWidth=3;rr(ctx,x+8,cy,cw-16,64,16);ctx.fill();ctx.stroke();text(String(G.coef[j]),x+cw/2-((cw-16)/4),cy+32,30,'#e07a00','center',900);text(subs(f),x+cw/2+((cw-16)/8),cy+32,20,'#173b8f','center',900);
    const bx=x+8,bw=(cw-16)/2-4;btn('−',bx,cy+72,bw,34,'blue','c-'+j,G.solved||G.coef[j]<=1);btn('+',bx+bw+8,cy+72,bw,34,'yellow','c+'+j,G.solved||G.coef[j]>=6);x+=cw;});
   // tally atom
   const {L,R,els}=this.counts();let tx=cx-els.length*58;els.forEach(k=>{const ok=L[k]===R[k];ctx.fillStyle=ok?'#dcfce7':'#ffe4e6';ctx.strokeStyle=ok?'#16a34a':'#e11d48';ctx.lineWidth=2;rr(ctx,tx,96,108,34,17);ctx.fill();ctx.stroke();atom(ctx,tx+17,113,11,k);text(`${L[k]||0} | ${R[k]||0}`,tx+66,114,16,ok?'#15803d':'#be123c','center',900);tx+=116;});
   if(G.solved){card(cx-230,262,460,80,20,'#16a34a','#166534');text('Seimbang! ⚖ '+e.note,cx,288,15,'#15803d');para('',0,0,1,[12],'#000');btn('Lanjut ▶',cx-80,310,160,40,'green','next');}
   else btn('Cek ⚖',cx-80,490,160,40,'green','check');
   {const mx=cx+beam+120,pose=G.solved?'celebrate':'idle',right=x0+total;if(mx<=vw-40)miko(mx,470,1,pose,-1);else if(vw-right>=80)miko(right+(vw-right)/2,476,.9,pose,-1);else if(x0>=80)miko(x0/2,476,.9,pose,1);else if(vh-ty>=600)miko(Math.min(vw-50,cx+150),vh-16-ty,1,pose,-1);}},
  act(a){if(a.startsWith('c+')||a.startsWith('c-')){const j=+a.slice(2);G.coef[j]=Math.max(1,Math.min(6,G.coef[j]+(a[1]==='+'?1:-1)));snd('click');return;}
   if(a==='check'){if(this.balanced()){const g=G.coef.reduce(gcd);if(g>1){say('Sudah seimbang, tapi sederhanakan koefisiennya (bagi '+g+')','#b45309');snd('bad');G.tries++;return;}G.solved=true;const pts=Math.max(40,100-G.tries*20);G.score+=pts;G.correct++;snd('correct');sparkle(vw/2,200,'#ffd23f',24);say('+'+pts+' poin','#15803d',1.2);}else{G.tries++;snd('wrong');shakeT=.3;const {L,R,els}=this.counts();const bad=els.filter(k=>L[k]!==R[k]);say('Belum seimbang: atom '+bad.join(', ')+' beda jumlah','#b91c1c');}return;}
   if(a==='next'){G.i++;if(G.i>=G.total)return finish();this.round();snd('click');}},
  key(k){if(k==='enter')this.act(G.solved?'next':'check');}};

 /* ================= GAME 2: Tangkap Atom ================= */
 const Catch={title:'Tangkap Atom',theme:'sky',how:['Gerakkan Miko: ← → / A D, geser jari, atau mouse','Tangkap atom yang dibutuhkan rumus; atom salah = −1 hati','Setelah lengkap, tebak Mr senyawanya untuk bonus'],
  init(){const pool=(D.mass||[]).filter(m=>m.terms.reduce((a,t)=>a+t[2],0)<=5);const list=shuffle(pool).slice(0,5);G={...G,list,i:0,score:0,correct:0,total:list.length,hearts:3,x:vw/2,vx:0,drops:[],spawn:0,got:{},q:null,picked:null,info:()=>'Rumus '+(G.i+1)+'/'+G.total};this.round();},
  round(){const m=G.list[G.i];G.got={};m.terms.forEach(t=>G.got[t[0]]=0);G.drops=[];G.q=null;G.picked=null;G.spawn=.4;},
  need(){const m=G.list[G.i];return m.terms.filter(t=>G.got[t[0]]<t[2]);},
  step(dt){if(G.q)return;const k=(keys.r?1:0)-(keys.l?1:0);if(k)G.x+=k*420*dt;else if(G.tx!=null)G.x+=(G.tx-G.x)*Math.min(1,dt*10);G.x=Math.max(50,Math.min(vw-50,G.x));if(k)G.face=k;else if(G.tx!=null&&Math.abs(G.tx-G.x)>4)G.face=Math.sign(G.tx-G.x);
   G.spawn-=dt;if(G.spawn<=0){const m=G.list[G.i],need=this.need();const useNeed=need.length&&Math.random()<.55;const others=Object.keys(ATOM).filter(s=>!m.terms.some(t=>t[0]===s&&G.got[s]<t[2]));const sym=useNeed?need[Math.floor(Math.random()*need.length)][0]:others[Math.floor(Math.random()*others.length)];G.drops.push({x:40+Math.random()*(vw-80),y:120,v:120+G.i*18+Math.random()*60,s:sym,rot:0});G.spawn=.75-G.i*.05;}
   for(const d of G.drops){d.y+=d.v*dt;d.rot+=dt;if(!d.dead&&d.y>oy+280&&d.y<oy+330&&Math.abs(d.x-G.x)<50){d.dead=true;const m=G.list[G.i],t=m.terms.find(t=>t[0]===d.s);if(t&&G.got[d.s]<t[2]){G.got[d.s]++;G.score+=15;snd('atom');sparkle(d.x,d.y,ATOM[d.s][0]);if(!this.need().length){snd('success');this.ask();}}else{G.hearts--;snd('hurt');shakeT=.3;say(t?`Atom ${d.s} sudah cukup!`:`${m.f} tidak butuh ${d.s}`,'#b91c1c',1.4);if(G.hearts<=0)return finish(true);}}}
   G.drops=G.drops.filter(d=>!d.dead&&d.y<vh+40);},
  ask(){const m=G.list[G.i];const mr=m.terms.reduce((a,t)=>a+t[1]*t[2],0);const opts=new Set([mr]);const cands=shuffle([mr+1,mr-1,mr+2,mr+16,mr-16,Math.round(mr*1.5),mr+12,mr-12,mr+4]).filter(v=>v>0&&v!==mr);for(const c of cands){if(opts.size>=3)break;opts.add(c);}G.q={mr,opts:shuffle([...opts])};},
  draw(){const m=G.list[G.i],cx=vw/2;
   ctx.save();ctx.translate(0,oy);for(const d of G.drops){ctx.save();ctx.translate(d.x,d.y-oy);ctx.rotate(Math.sin(d.rot*2)*.2);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,30,10,d.rot*2,0,Math.PI*2);ctx.stroke();atom(ctx,0,0,20,d.s);ctx.restore();}
   // Miko + labu tangkap
   const mx=G.x;miko(mx,466,1.05,G.q?'celebrate':(keys.l||keys.r)?'run':'idle',G.face||1);ctx.save();ctx.translate(mx,300);ctx.strokeStyle='#6b4a2e';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-30,40);ctx.lineTo(-22,70);ctx.moveTo(30,40);ctx.lineTo(22,70);ctx.stroke();ctx.fillStyle='rgba(200,240,255,.75)';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-46,0);ctx.lineTo(46,0);ctx.lineTo(34,38);ctx.quadraticCurveTo(0,52,-34,38);ctx.closePath();ctx.fill();ctx.stroke();const got=Object.entries(G.got).flatMap(([k,n])=>Array(n).fill(k));got.forEach((s,k)=>atom(ctx,-28+k*14,26-(k%2)*8,8,s,false));ctx.restore();
   ctx.restore();
   // target (digambar setelah atom agar tidak tertutup)
   card(cx-170,82,340,64,22);text('Rakit '+m.f,cx-150,104,15,'#4b6aa8','left');let gx=cx-150;for(const t of m.terms){atom(ctx,gx+12,128,11,t[0]);const done=G.got[t[0]]>=t[2];text(G.got[t[0]]+'/'+t[2],gx+30,129,17,done?'#15803d':'#173b8f','left',900);gx+=78;}drawFlask(ctx,cx+138,114,.9,'#29a8ff');
   if(G.q){ctx.fillStyle='rgba(15,42,80,.35)';ctx.fillRect(0,0,vw,vh);const w=Math.min(520,vw-40),x=cx-w/2,y=oy+150;card(x,y,w,230);text('Lengkap! Bonus: berapa Mr '+m.f+'?',cx,y+36,20,'#173b8f','center',900);text(m.terms.map(t=>`${t[2]}×${t[0]}(${t[1]})`).join(' + '),cx,y+70,15,'#6b85b8','center',700);
    const bw=(w-60)/3;G.q.opts.forEach((v,k)=>{const picked=G.picked!=null;const col=picked?(v===G.q.mr?'green':v===G.picked?'red':'gray'):'blue';btn(String(v),x+15+k*(bw+15),y+100,bw,56,col,'mr'+k,picked);});
    if(G.picked!=null)btn(G.i+1<G.total?'Rumus berikutnya ▶':'Lihat hasil ▶',cx-120,y+170,240,44,'yellow','next');}
   if(touch&&!G.q){const y=vh-50;for(const [x,l,id] of [[50,'◀','l'],[vw-50,'▶','r']]){ctx.fillStyle='#2f7fe6cc';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,30,0,Math.PI*2);ctx.fill();ctx.stroke();text(l,x,y+1,24,'#fff','center',900);buttons.push({x:x-34,y:y-34,w:68,h:68,action:'t:'+id});}}},
  act(a){if(a.startsWith('mr')&&G.q&&G.picked==null){const v=G.q.opts[+a.slice(2)];G.picked=v;const ok=v===G.q.mr;if(ok){G.score+=50;G.correct++;snd('correct');}else snd('wrong');return;}if(a==='next'){G.i++;if(G.i>=G.total)return finish();this.round();}},
  pointer(pt,type){if(!G.q&&(type==='down'||type==='move'))G.tx=pt.x;},
  key(k){if(G.q&&/^[1-3]$/.test(k))this.act('mr'+(+k-1));else if(G.q&&k==='enter'&&G.picked!=null)this.act('next');}};

 /* ================= GAME 3: Portal Hukum ================= */
 const LAWS=[['lav','Lavoisier','Kekekalan massa','#f5b301','#fff3c4'],['pro','Proust','Perbandingan tetap','#22c55e','#d9fbe5'],['dal','Dalton','Perbandingan berganda','#a855f7','#f1e4ff'],['gay','Gay-Lussac','Volume gas','#38bdf8','#dff4ff']];
 const Portal={title:'Portal Hukum',theme:'ruins',how:['Baca kartu, lalu kirim ke portal hukum yang tepat','Klik portal atau tekan 1–4','Jawaban benar beruntun = combo poin ×2, ×3'],
  init(){const cards=D.sortCards||[];const deck=shuffle(LAWS.flatMap(([k])=>shuffle(cards.filter(c=>c[0]===k)).slice(0,3)));G={...G,deck,i:0,score:0,correct:0,total:deck.length,combo:0,best:0,time:90,fly:null,wrong:null,info:()=>'⏱ '+Math.ceil(G.time)};},
  step(dt){G.time-=dt;if(G.time<=0){G.time=0;return finish();}if(G.fly){G.fly.t+=dt;if(G.fly.t>.55){G.fly=null;G.i++;if(G.i>=G.total)finish();}}if(G.wrong){G.wrong.t+=dt;if(G.wrong.t>1.6){G.wrong=null;G.i++;if(G.i>=G.total)finish();}}},
  portalRect(k){const n=4,gap=14,w=Math.min(190,(vw-40-gap*3)/n),x0=vw/2-(w*n+gap*3)/2;return {x:x0+k*(w+gap),y:oy+300,w,h:170};},
  draw(){const cx=vw/2;
   for(let k=0;k<4;k++){const r=this.portalRect(k),[id,name,sub,col,soft]=LAWS[k];const hl=G.wrong&&G.deck[G.i]?.[0]===id;
    ctx.fillStyle='#8a939c';ctx.strokeStyle='#4b5563';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(r.x,r.y+r.h);ctx.lineTo(r.x,r.y+r.w*.5);ctx.arc(r.x+r.w/2,r.y+r.w*.5,r.w/2,Math.PI,0);ctx.lineTo(r.x+r.w,r.y+r.h);ctx.closePath();ctx.fill();ctx.stroke();
    const ix=r.x+14,iw=r.w-28;const g=ctx.createRadialGradient(r.x+r.w/2,r.y+r.h*.55,5,r.x+r.w/2,r.y+r.h*.55,r.w*.7);g.addColorStop(0,'#ffffff');g.addColorStop(.35,soft);g.addColorStop(1,col);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(ix,r.y+r.h);ctx.lineTo(ix,r.y+r.w*.5);ctx.arc(r.x+r.w/2,r.y+r.w*.5,iw/2,Math.PI,0);ctx.lineTo(ix+iw,r.y+r.h);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;for(let s=0;s<3;s++){ctx.beginPath();ctx.arc(r.x+r.w/2,r.y+r.h*.55,8+((time*30+s*14)%40),0,Math.PI*2);ctx.stroke();}
    if(hl){ctx.strokeStyle='#22c55e';ctx.lineWidth=6;ctx.beginPath();ctx.arc(r.x+r.w/2,r.y+r.w*.5,r.w/2+4,Math.PI,0);ctx.stroke();}
    ctx.fillStyle='#5b4632';rr(ctx,r.x-4,r.y+r.h-44,r.w+8,48,8);ctx.fill();{const fit=(t,max,wt)=>{let f=max;ctx.font=`${wt} ${f}px ${FONT}`;while(f>8&&ctx.measureText(t).width>r.w-6){f-=.5;ctx.font=`${wt} ${f}px ${FONT}`;}return f;};const t1=String(k+1)+' · '+name;text(t1,r.x+r.w/2,r.y+r.h-28,fit(t1,17,900),'#fff','center',900);text(sub,r.x+r.w/2,r.y+r.h-10,fit(sub,13,700),'#f3e2c4','center',700);}addBtn(r.x,r.y,r.w,r.h,'p'+k);}
   // kartu
   const c=G.deck[G.i];if(c){let x=cx-Math.min(300,vw/2-40),w=Math.min(600,vw-80),y=oy+100,h=150,a=1,s=1;if(G.fly){const r=this.portalRect(G.fly.k),u=G.fly.t/.55;x+=(r.x+r.w/2-(x+w/2))*u;y+=(r.y+r.h*.5-(y+h/2))*u;s=1-u*.85;a=1-u*.6;}if(G.wrong)x+=Math.sin(G.wrong.t*40)*Math.max(0,6-G.wrong.t*12);
    ctx.save();ctx.globalAlpha=a;ctx.translate(x+w/2,y+h/2);ctx.scale(s,s);ctx.translate(-w/2,-h/2);ctx.fillStyle='#c79a5b';rr(ctx,0,6,w,h,18);ctx.fill();ctx.fillStyle='#fff6e0';ctx.strokeStyle='#a87b3c';ctx.lineWidth=4;rr(ctx,0,0,w,h,18);ctx.fill();ctx.stroke();text('KARTU '+(G.i+1)+' / '+G.total,w/2,22,12,'#a87b3c');para(c[1],w/2,58,w-50,[21,19,17,15],'#3b2a14',3,'800');ctx.restore();
    if(G.wrong){const why=(D.sortWhy||{})[c[0]]||'';const bw=Math.min(560,vw-20);card(cx-bw/2,oy+252,bw,46,14,'#e11d48','#9f1239');para('✗ Ini hukum '+LAWS.find(l=>l[0]===c[0])[1]+': '+why,cx,oy+265,bw-24,vw<700?[16,15,14,13,12]:[13,12,11],'#be123c',2,'800');}}
   if(G.combo>1){text('COMBO ×'+Math.min(3,G.combo),cx,oy+80,20,'#e07a00','center',900);}
   {const pose=G.fly?'celebrate':'idle';if(vw-30>cx+400)miko(cx+365,oy+250,.8,pose,-1);else if(vh-12-80>oy+470)miko(vw-46,vh-12,.7,pose,-1);}},
  act(a){if(!a.startsWith('p')||G.fly||G.wrong)return;const k=+a.slice(1),c=G.deck[G.i];if(!c)return;if(LAWS[k][0]===c[0]){G.combo++;G.best=Math.max(G.best,G.combo);const pts=20*Math.min(3,G.combo);G.score+=pts;G.correct++;G.fly={k,t:0};snd('correct');const r=this.portalRect(k);sparkle(r.x+r.w/2,r.y+r.h*.5,LAWS[k][3]);}else{G.combo=0;G.wrong={t:0};snd('wrong');}},
  key(k){if(/^[1-4]$/.test(k))this.act('p'+(+k-1));}};

 /* ================= GAME 4: Kartu Rumus (memory) ================= */
 const Memory={title:'Kartu Rumus',theme:'lab',how:['Balik 2 kartu: cari pasangan rumus dan namanya','Kartu yang cocok tetap terbuka','Makin sedikit langkah, makin banyak bintang'],
  init(){const names=D.names||{};const picks=shuffle(Object.keys(names)).slice(0,6);const cards=shuffle(picks.flatMap((f,i)=>[{pair:i,face:f,type:'f'},{pair:i,face:names[f],type:'n'}])).map(c=>({...c,open:0,done:false}));G={...G,cards,score:0,correct:0,total:6,moves:0,sel:[],lock:0,el:0,info:()=>'Langkah '+G.moves};},
  step(dt){G.el+=dt;for(const c of G.cards){const t=c.done||G.sel.includes(c)?1:0;c.open+=(t-c.open)*Math.min(1,dt*12);}if(G.lock>0){G.lock-=dt;if(G.lock<=0){G.sel=[];}}},
  rect(i){const cols=vw<700?3:4,rows=Math.ceil(12/cols),gap=12,narrow=cols===3,availH=narrow?Math.max(330,Math.min(460,vh-110)):330,ch=Math.min(100,(availH-gap*(rows-1))/rows*(narrow?1:1.2)),cw=Math.min(170,(vw-60-gap*(cols-1))/cols),x0=vw/2-(cw*cols+gap*(cols-1))/2,y0=narrow?100:oy+115;return {x:x0+(i%cols)*(cw+gap),y:y0+Math.floor(i/cols)*(ch+gap),w:cw,h:ch};},
  draw(){G.cards.forEach((c,i)=>{const r=this.rect(i);const sx=Math.abs(Math.cos(c.open*Math.PI));const front=c.open>.5;ctx.save();ctx.translate(r.x+r.w/2,r.y+r.h/2);ctx.scale(Math.max(.02,sx),1);ctx.translate(-r.w/2,-r.h/2);
    if(!front){ctx.fillStyle='#1c4f9c';rr(ctx,0,5,r.w,r.h,14);ctx.fill();const g=ctx.createLinearGradient(0,0,0,r.h);g.addColorStop(0,'#4f9cff');g.addColorStop(1,'#2f6fd6');ctx.fillStyle=g;ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;rr(ctx,0,0,r.w,r.h,14);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(r.w/2,r.h/2,r.h*.32,r.h*.12,k*Math.PI/3+time*.5,0,Math.PI*2);ctx.stroke();}ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(r.w/2,r.h/2,6,0,Math.PI*2);ctx.fill();}
    else{ctx.fillStyle=c.done?'#15803d':'#a87b3c';rr(ctx,0,5,r.w,r.h,14);ctx.fill();ctx.fillStyle=c.done?'#dcfce7':'#fffaf0';ctx.strokeStyle=c.done?'#16a34a':'#d1a866';ctx.lineWidth=3;rr(ctx,0,0,r.w,r.h,14);ctx.fill();ctx.stroke();if(c.type==='f'){text(c.face,r.w/2,r.h/2,Math.min(34,r.h*.36),'#173b8f','center',900);}else{para(c.face,r.w/2,r.h/2-(c.face.length>18?12:0),r.w-16,[17,15,13],'#3b2a14',2,'800');}text(c.type==='f'?'RUMUS':'NAMA',r.w/2,r.h-12,10,c.done?'#15803d':'#a87b3c');}
    ctx.restore();if(!c.done&&!G.sel.includes(c))addBtn(r.x,r.y,r.w,r.h,'m'+i);});
   {const pose=G.correct===G.total?'celebrate':'idle',top=this.rect(0).y,last=this.rect(11),bottom=last.y+last.h;const right=last.x+last.w;if(vw-right>=80)miko((right+vw)/2,Math.min(vh-12,bottom),.85,pose,-1);else if(vh-12-90>bottom)miko(vw-46,vh-12,.75,pose,-1);text('Pasangan: '+G.correct+' / 6',vw/2,vw>=700?oy+75:top-18,16,'#173b8f','center',900);}},
  act(a){if(!a.startsWith('m')||G.lock>0||G.sel.length>=2)return;const c=G.cards[+a.slice(1)];if(!c||c.done||G.sel.includes(c))return;G.sel.push(c);snd('click');if(G.sel.length===2){G.moves++;const [p,q]=G.sel;if(p.pair===q.pair){p.done=q.done=true;G.sel=[];G.correct++;G.score+=50;snd('correct');const r=this.rect(G.cards.indexOf(q));sparkle(r.x+r.w/2,r.y+r.h/2,'#4ade80',12);if(G.correct===G.total){G.score+=Math.max(0,150-G.moves*10);setTimeout(()=>{if(G&&kind==='memory'&&phase==='play')finish();},700);}}else{G.lock=.9;snd('bad');}}},
  stars(){return G.moves<=9?3:G.moves<=13?2:1;}};

 const GAMES={balance:Balance,catch:Catch,portal:Portal,memory:Memory};
 const MUSIC={balance:'lab',catch:'gas',portal:'forest',memory:'lab'};

 function finish(failed){if(phase!=='play')return;phase='result';const g=GAMES[kind];const stars=failed?0:g.stars?g.stars():(G.correct>=G.total?3:G.correct>=Math.ceil(G.total*.6)?2:G.correct>0?1:0);res={stars,failed:!!failed};snd(stars>0?'win':'fail');window.ChemiSFX?.music(null);hooks.onFinish?.({kind,score:G.score,correct:G.correct,total:G.total,stars});}

 function overlay(){const cx=vw/2;
  if(phase==='intro'){ctx.fillStyle='rgba(15,42,80,.45)';ctx.fillRect(0,0,vw,vh);const g=GAMES[kind],w=Math.min(540,vw-40),h=300,x=cx-w/2,y=vh/2-h/2;card(x,y,w,h);text(g.title,cx,y+46,32,'#173b8f','center',900);g.how.forEach((l,k)=>{ctx.fillStyle='#2f6fd6';ctx.beginPath();ctx.arc(x+44,y+98+k*40,13,0,Math.PI*2);ctx.fill();text(String(k+1),x+44,y+99+k*40,14,'#fff','center',900);para(l,x+68,y+98+k*40,w-100,[17,15,13],'#334e7d',1,'700','left');});btn('Mulai! ▶',cx-110,y+h-68,220,52,'yellow','go');}
  if(phase==='result'){ctx.fillStyle='rgba(15,42,80,.5)';ctx.fillRect(0,0,vw,vh);const w=Math.min(540,vw-40),h=300,x=cx-w/2,y=vh/2-h/2;card(x,y,w,h);text(res.failed?'Hati habis!':res.stars>=2?'Hebat!':'Selesai!',cx,y+42,30,res.failed?'#b91c1c':'#15803d','center',900);for(let k=0;k<3;k++)star5(ctx,cx-70+k*70,y+96,k<res.stars?30:26,k<res.stars?'#ffcc22':'#d6dbe4');text('Skor '+G.score,cx,y+146,22,'#173b8f','center',900);text(kind==='memory'?`${G.moves} langkah · ${Math.round(G.el)} detik`:kind==='portal'?`${G.correct}/${G.total} benar · combo terbaik ${G.best}`:`${G.correct}/${G.total} benar`,cx,y+178,16,'#4b6aa8','center',800);
   const bw=Math.min(210,w/2-26);btn('Main lagi ↻',cx-bw-8,y+h-72,bw,52,'yellow','again');btn('Game lain',cx+8,y+h-72,bw,52,'blue','menu');}
  if(api.paused){ctx.fillStyle='rgba(15,42,80,.55)';ctx.fillRect(0,0,vw,vh);const w=300,h=150,x=cx-w/2,y=vh/2-h/2;card(x,y,w,h);text('Jeda',cx,y+52,32,'#173b8f','center',900);text('Klik di mana saja untuk lanjut',cx,y+100,16,'#4b6aa8','center',700);}
  if(msg&&phase==='play'){let fs=16;ctx.font=`900 ${fs}px ${FONT}`;while(fs>11&&ctx.measureText(msg.t).width>vw-80){fs--;ctx.font=`900 ${fs}px ${FONT}`;}const mw=Math.min(vw-40,ctx.measureText(msg.t).width+40),mx=cx-mw/2,my=kind==='catch'?152:kind==='balance'?46:oy+52;ctx.globalAlpha=Math.min(1,msg.d*3);ctx.fillStyle=msg.color;rr(ctx,mx,my,mw,36,18);ctx.fill();text(msg.t,cx,my+19,fs,'#fff','center',900);ctx.globalAlpha=1;}}

 const keys={l:false,r:false};
 function frame(now){if(!visible)return;raf=requestAnimationFrame(frame);{const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)layout();}
  let dt=Math.min(.1,(now-(last||now))/1000);last=now;if(!api.paused){time+=dt;blinkT-=dt;if(blinkT<-.12)blinkT=2+Math.random()*3;if(msg){msg.d-=dt;if(msg.d<=0)msg=null;}if(shakeT>0)shakeT-=dt;particles=particles.filter(q=>(q.life-=dt)>0);particles.forEach(q=>{q.vy+=400*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=dt*4;});if(phase==='play'&&G){let t=dt;while(t>0){const h=Math.min(.02,t);GAMES[kind].step(h);t-=h;if(phase!=='play')break;}}}
  if(!kind||!G)return;drawBg();buttons=[];ctx.save();if(shakeT>0)ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);ty=kind==='balance'?Math.max(0,(vh-540)*.45):0;const nb=buttons.length;if(ty)ctx.translate(0,ty);GAMES[kind].draw();if(ty)for(let i=nb;i<buttons.length;i++)buttons[i].y+=ty;ctx.restore();for(const q of particles){ctx.globalAlpha=Math.max(0,q.life/q.max);star(ctx,q.x,q.y,q.r,q.rot,q.color);ctx.globalAlpha=1;}hud();overlay();}

 function toPt(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc};}
 function act(a){if(a==='pause'){if(phase==='play'){api.paused=true;snd('pause');window.ChemiSFX?.music(null);}return;}if(a==='go'){phase='play';snd('start');window.ChemiSFX?.music(MUSIC[kind]);return;}if(a==='again'){start(kind);return;}if(a==='menu'){hooks.onMenu?.();return;}if(phase==='play')GAMES[kind].act(a);}
 cv.addEventListener('pointerdown',e=>{if(!visible)return;cv.focus({preventScroll:true});if(api.paused){api.paused=false;window.ChemiSFX?.music(MUSIC[kind]);return;}const pt=toPt(e);for(const b of [...buttons].reverse()){if(pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h){if(b.action.startsWith('t:')){const id=b.action.slice(2);keys[id]=true;const up=()=>{keys[id]=false;window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);G.tx=null;e.preventDefault();return;}act(b.action);return;}}if(phase==='play')GAMES[kind].pointer?.(pt,'down');});
 cv.addEventListener('pointermove',e=>{if(!visible||phase!=='play'||api.paused)return;if(e.pointerType==='mouse'||e.buttons)GAMES[kind].pointer?.(toPt(e),'move');});
 function onKey(e,down){if(!visible)return;const tag=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag))return;const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a'){keys.l=down;if(G)G.tx=null;e.preventDefault();return;}if(k==='arrowright'||k==='d'){keys.r=down;if(G)G.tx=null;e.preventDefault();return;}if(!down)return;
  if(k==='p'||k==='escape'){if(phase==='play'){api.paused=!api.paused;snd('pause');window.ChemiSFX?.music(api.paused?null:MUSIC[kind]);}return;}
  if(api.paused)return;if(phase==='intro'&&(k==='enter'||k===' ')){act('go');e.preventDefault();return;}if(phase==='result'&&k==='enter'){act('again');return;}if(phase==='play'){GAMES[kind].key?.(k);if(k===' ')e.preventDefault();}}
 const kd=e=>onKey(e,true),ku=e=>onKey(e,false);
 function start(k){kind=k;G={score:0,correct:0,total:0,info:()=>''};phase='intro';res=null;particles=[];msg=null;api.paused=false;keys.l=keys.r=false;GAMES[k].init();bgKey='';}
 api.start=k=>{if(!GAMES[k])return;if(!visible){visible=true;cv.style.display='block';layout();last=0;raf=requestAnimationFrame(frame);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);}start(k);};
 api.hide=()=>{if(!visible)return;window.ChemiSFX?.music(null);visible=false;cv.style.display='none';cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);api.paused=false;kind=null;};
 api.state=()=>({kind,phase,G});api.act=act;
 cv.style.display='none';return api;};
})();
