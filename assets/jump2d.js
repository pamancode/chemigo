/* ChemiJump 2D — platformer kartun untuk ChemiGo.
   Semua aset digambar dengan Canvas 2D (tanpa file gambar).
   API: const J = ChemiJump2D(stageEl, {onPick, onNext, onSound, getTime})
        J.show(), J.hide(), J.question({text, options, index, total, lives, score, level, correct})
        J.mark(picked, correct, {lives, score}), J.update({lives, score, level}), J.paused */
(function(){
'use strict';
const G=2300,JUMP_V=1020,RUN_V=330;
const LIQUID=[['#4fc3ff','#1976d2'],['#5ee0ff','#0aa5d8'],['#c38bff','#7b3fe0'],['#7cf08a','#1fae4b']];
const C={fur:'#8b5a2b',furDark:'#5e3a1a',face:'#f7cfa2',line:'#3a2412',coat:'#ffffff',coatLine:'#b8c9d9',goggle:'#9fd8ff',band:'#5b6f86'};

function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function seeded(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}
function wrap(ctx,text,maxW){const words=String(text).replace(/(\d) : (?=\d)/g,'$1\u00a0:\u00a0').split(/[ \t\n\r]+/),lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}if(cur)lines.push(cur);return lines;}
function fitLines(ctx,text,maxW,maxLines,sizes,weight,family){for(const s of sizes){ctx.font=`${weight} ${s}px ${family}`;const l=wrap(ctx,text,maxW);if(l.length<=maxLines&&l.every(x=>ctx.measureText(x).width<=maxW))return{lines:l,size:s};}const s=sizes[sizes.length-1];ctx.font=`${weight} ${s}px ${family}`;
  // kata yang terlalu panjang dipecah per huruf agar tidak terpotong/undefined
  const l=[];for(const ln of wrap(ctx,text,maxW)){if(ctx.measureText(ln).width<=maxW){l.push(ln);continue;}let cur='';for(const w of ln.split(' ')){for(const ch of (cur?' ':'')+w){if(ctx.measureText(cur+ch+'-').width>maxW&&cur.trim()){l.push(cur.trim()===cur?cur+(/\S$/.test(cur)&&ch!==' '?'-':''):cur.trim());cur=ch===' '?'':ch;}else cur+=ch;}}if(cur.trim())l.push(cur.trim());}
  if(l.length<=maxLines)return{lines:l,size:s};
  // tidak muat: buang dulu kalimat pembuka cerita (sebelum ':'), isi soalnya tetap utuh
  {const m=/^[^:\d]{7,118}[^:\d\s]:\s/.exec(text),k=m?m[0].length-2:-1;if(k>0&&text.slice(k+1).trim().length>20){const c=text.slice(k+1).trim();return fitLines(ctx,c[0].toUpperCase()+c.slice(1),maxW,maxLines,sizes,weight,family);}}
  const out=l.slice(0,maxLines);let last=out[maxLines-1].replace(/-$/,'');while(ctx.measureText(last+'…').width>maxW&&last.length>1)last=last.slice(0,-1);out[maxLines-1]=last+'…';return{lines:out,size:s,cut:true};}
const FONT="'Fredoka','Baloo 2','Nunito','DM Sans',system-ui,sans-serif";

/* ---------- Karakter: monyet ilmuwan ---------- */
function drawMonkey(ctx,pose,t,blink){
  const L=C.line;ctx.lineJoin='round';ctx.lineCap='round';
  const run=pose==='run'?Math.sin(t*15):0;
  // ekor
  ctx.strokeStyle=L;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-12,-34);ctx.bezierCurveTo(-34,-30,-42,-52,-30,-62);ctx.bezierCurveTo(-20,-70,-12,-60,-20,-54);ctx.stroke();
  ctx.strokeStyle=C.fur;ctx.lineWidth=5.5;ctx.stroke();
  // kaki
  let la=0,ra=0,len=24;
  if(pose==='run'){la=run*.7;ra=-run*.7;}
  else if(pose==='jump'||pose==='celebrate'){la=.55;ra=-.4;len=18;}
  else if(pose==='fall'){la=-.35;ra=.35;len=25;}
  else if(pose==='hurt'){la=.9;ra=-.2;len=20;}
  for(const [hx,a] of [[-8,la],[8,ra]]){ctx.save();ctx.translate(hx,-30);ctx.rotate(a);
    ctx.fillStyle=C.furDark;ctx.strokeStyle=L;ctx.lineWidth=2.5;rr(ctx,-6,0,12,len,6);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6b4a2e';ctx.beginPath();ctx.ellipse(2,len,9,5.5,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
  // ransel
  ctx.fillStyle='#5f9e3a';ctx.strokeStyle=L;ctx.lineWidth=2.5;rr(ctx,-27,-66,16,34,6);ctx.fill();ctx.stroke();ctx.fillStyle='#4a7f2c';rr(ctx,-29,-50,10,14,4);ctx.fill();ctx.stroke();
  // jas lab
  ctx.fillStyle=C.coat;ctx.strokeStyle=L;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(-15,-64);ctx.quadraticCurveTo(-21,-44,-19,-26);ctx.lineTo(19,-26);ctx.quadraticCurveTo(21,-44,15,-64);ctx.quadraticCurveTo(0,-70,-15,-64);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=C.coatLine;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-65);ctx.lineTo(0,-50);ctx.lineTo(7,-65);ctx.moveTo(0,-50);ctx.lineTo(0,-28);ctx.stroke();
  ctx.fillStyle='#e8d2b4';ctx.beginPath();ctx.moveTo(-6,-65);ctx.lineTo(0,-52);ctx.lineTo(6,-65);ctx.closePath();ctx.fill();
  // tali ransel
  ctx.strokeStyle='#4a7f2c';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-13,-64);ctx.quadraticCurveTo(-15,-46,-12,-30);ctx.stroke();
  // lencana atom
  ctx.strokeStyle='#3b82f6';ctx.lineWidth=1.3;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(-9,-47,4.5,1.8,k*Math.PI/3,0,Math.PI*2);ctx.stroke();}
  // lengan
  let al=.35,ar=-.35;
  if(pose==='run'){al=-run*.9+.2;ar=-run*.9-.2;ar=run*.9-.2;}
  else if(pose==='jump'){al=2.4;ar=-2.1;}
  else if(pose==='celebrate'){al=2.6+Math.sin(t*12)*.25;ar=-2.6-Math.sin(t*12)*.25;}
  else if(pose==='fall'){al=1.6;ar=-1.6;}
  else if(pose==='hurt'){al=2.9;ar=-.6;}
  for(const [sx,a] of [[-15,al],[15,ar]]){ctx.save();ctx.translate(sx,-60);ctx.rotate(a);
    ctx.strokeStyle=L;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,20);ctx.stroke();
    ctx.strokeStyle=C.coat;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,13);ctx.stroke();
    ctx.strokeStyle=C.fur;ctx.beginPath();ctx.moveTo(0,15);ctx.lineTo(0,20);ctx.stroke();
    ctx.fillStyle=C.face;ctx.strokeStyle=L;ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(0,23,5.5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
  // kepala
  const hy=-90;
  ctx.fillStyle=C.fur;ctx.strokeStyle=L;ctx.lineWidth=2.6;
  for(const ex of [-24,24]){ctx.beginPath();ctx.arc(ex,hy+2,9,0,Math.PI*2);ctx.fill();ctx.stroke();}
  ctx.fillStyle=C.face;for(const ex of [-24,24]){ctx.beginPath();ctx.arc(ex,hy+2,5,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=C.fur;ctx.beginPath();ctx.arc(0,hy,24,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-4,hy-23);ctx.quadraticCurveTo(2,hy-34,8,hy-27);ctx.quadraticCurveTo(3,hy-28,2,hy-23);ctx.fill();ctx.stroke();
  // wajah
  ctx.fillStyle=C.face;ctx.beginPath();ctx.ellipse(-8,hy-1,10,11,0,0,Math.PI*2);ctx.ellipse(8,hy-1,10,11,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(0,hy+11,15,10.5,0,0,Math.PI*2);ctx.fill();
  // mata
  if(pose==='hurt'){ctx.strokeStyle=L;ctx.lineWidth=2.6;for(const ex of [-8,8]){ctx.beginPath();ctx.moveTo(ex-4,hy-4);ctx.lineTo(ex+3,hy);ctx.lineTo(ex-4,hy+3);ctx.stroke();}}
  else if(blink){ctx.strokeStyle=L;ctx.lineWidth=2.6;for(const ex of [-8,8]){ctx.beginPath();ctx.arc(ex,hy-2,4.5,.2,Math.PI-.2);ctx.stroke();}}
  else if(pose==='celebrate'){ctx.strokeStyle=L;ctx.lineWidth=2.8;for(const ex of [-8,8]){ctx.beginPath();ctx.arc(ex,hy,4.5,Math.PI+.3,-.3);ctx.stroke();}}
  else{for(const ex of [-8,8]){ctx.fillStyle='#fff';ctx.strokeStyle=L;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(ex,hy-2,5.6,7,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#2a1a0e';ctx.beginPath();ctx.arc(ex+1,hy-1,3.8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex+2.3,hy-2.8,1.4,0,Math.PI*2);ctx.fill();}}
  // pipi
  ctx.fillStyle='#ff9f8f88';for(const ex of [-15,15]){ctx.beginPath();ctx.ellipse(ex,hy+8,3.6,2.4,0,0,Math.PI*2);ctx.fill();}
  // hidung & mulut
  ctx.fillStyle=L;ctx.beginPath();ctx.ellipse(-2.5,hy+6,1.3,1,0,0,Math.PI*2);ctx.ellipse(2.5,hy+6,1.3,1,0,0,Math.PI*2);ctx.fill();
  if(pose==='jump'||pose==='celebrate'||pose==='hurt'){ctx.fillStyle='#7a1f1f';ctx.strokeStyle=L;ctx.lineWidth=2;ctx.beginPath();if(pose==='hurt'){ctx.ellipse(0,hy+14,3.5,4,0,0,Math.PI*2);}else{ctx.moveTo(-7,hy+11);ctx.quadraticCurveTo(0,hy+24,7,hy+11);ctx.closePath();}ctx.fill();ctx.stroke();if(pose!=='hurt'){ctx.fillStyle='#ff7b8a';ctx.beginPath();ctx.ellipse(0,hy+17,3.5,2.2,0,0,Math.PI*2);ctx.fill();}}
  else{ctx.strokeStyle=L;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-6,hy+12);ctx.quadraticCurveTo(0,hy+18,6,hy+12);ctx.stroke();}
  // kacamata lab di dahi
  ctx.strokeStyle=C.band;ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(-23,hy-12);ctx.quadraticCurveTo(0,hy-20,23,hy-12);ctx.stroke();
  for(const ex of [-9,9]){ctx.fillStyle=C.goggle;ctx.strokeStyle='#3d4f63';ctx.lineWidth=2.4;rr(ctx,ex-9,hy-23,18,12,5);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.ellipse(ex-3,hy-19,3,1.6,-.4,0,Math.PI*2);ctx.fill();}
}

function drawHeart(ctx,x,y,s,full){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,6);ctx.bezierCurveTo(-14,-4,-9,-15,0,-8);ctx.bezierCurveTo(9,-15,14,-4,0,6);ctx.closePath();ctx.fillStyle=full?'#ef2b3a':'#d9d2cc';ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=full?'#9b0f1c':'#a9a19a';ctx.stroke();if(full){ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(-5,-6,2.5,1.6,-.6,0,Math.PI*2);ctx.fill();}ctx.restore();}
function drawFlask(ctx,x,y,s,liquid){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-4,-14);ctx.lineTo(-4,-5);ctx.lineTo(-12,10);ctx.quadraticCurveTo(-13,14,-9,14);ctx.lineTo(9,14);ctx.quadraticCurveTo(13,14,12,10);ctx.lineTo(4,-5);ctx.lineTo(4,-14);ctx.closePath();ctx.fillStyle='#e8f6ff';ctx.fill();ctx.save();ctx.clip();ctx.fillStyle=liquid||'#29a8ff';ctx.fillRect(-14,2,28,14);ctx.restore();ctx.strokeStyle='#1e3a8a';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#1e3a8a';ctx.fillRect(-6,-16,12,3);ctx.restore();}
function drawCoin(ctx,x,y,r,spin){ctx.save();ctx.translate(x,y);ctx.scale(Math.max(.15,Math.abs(Math.cos(spin))),1);const g=ctx.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#fff3a6');g.addColorStop(.6,'#ffc72c');g.addColorStop(1,'#e59a00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.lineWidth=r*.12;ctx.strokeStyle='#b77200';ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.72,0,Math.PI*2);ctx.strokeStyle='#e9a400';ctx.lineWidth=r*.08;ctx.stroke();ctx.restore();ctx.save();ctx.translate(x,y);ctx.scale(Math.max(.15,Math.abs(Math.cos(spin))),1);drawFlask(ctx,0,0,r/22,'#ffb300');ctx.restore();}
function star(ctx,x,y,r,rot,color){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rad=i%2?r*.38:r;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore();}

function drawDirt(b,x,y,w,h,rnd,grass,cliff){const g=b.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#b0713f');g.addColorStop(1,'#8c552c');b.fillStyle=g;if(cliff){rr(b,x,y,w,h,14);b.fill();}else b.fillRect(x,y,w,h);
    b.save();if(cliff){rr(b,x,y,w,h,14);b.clip();}else{b.beginPath();b.rect(x,y,w,h);b.clip();}
    for(let ry=y+26;ry<y+h;ry+=22)for(let rx=x-10+(Math.round(ry/22)%2)*16;rx<x+w;rx+=34){b.fillStyle=rnd()<.5?'#9a6034':'#a4683a';rr(b,rx+rnd()*4,ry,26+rnd()*6,16,7);b.fill();b.strokeStyle='#7a4723';b.lineWidth=1.5;b.stroke();}
    b.restore();
    if(grass){b.fillStyle='#58b83a';rr(b,x-4,y-6,w+8,24,10);b.fill();b.fillStyle='#7fdc4f';rr(b,x-4,y-8,w+8,16,8);b.fill();b.fillStyle='#58b83a';for(let gx=x;gx<x+w;gx+=14){b.beginPath();b.moveTo(gx,y+14);b.quadraticCurveTo(gx+7,y+26,gx+14,y+14);b.fill();}b.fillStyle='#a6ec74';for(let gx=x+4;gx<x+w;gx+=26){rr(b,gx,y-6,10,4,2);b.fill();}}}

window.ChemiArt={drawMonkey,drawHeart,drawFlask,drawCoin,star,rr,wrap,fitLines,seeded,drawDirt,FONT,LIQUID};
/* ---------- Mesin game ---------- */
window.ChemiJump2D=function(stage,hooks={}){
  const cv=document.createElement('canvas');cv.className='cg-jump2d';cv.setAttribute('aria-label','Arena ChemiJump 2D: klik gelas jawaban atau gunakan panah dan spasi');cv.tabIndex=0;stage.appendChild(cv);
  const ctx=cv.getContext('2d');let bg=null;
  let W=0,H=0,dpr=1,sc=1,vw=960,vh=540,ground=460,cliffW=150,cliffTop=260,lidTop=280,bw=170,beakers=[];
  let visible=false,raf=0,last=0,time=0,blinkT=2;
  const keys={l:false,r:false,jump:false};
  const m={x:70,y:260,vx:0,vy:0,on:null,face:1,pose:'idle',auto:null,hurtT:0};
  let q=null,locked=false,result=null,nextBtn=null,nextShowAt=0,particles=[],coins=[],floatCoin={x:0,y:0},hud={lives:3,score:0,level:1},shake=0,banner=null;
  const api={paused:false};
  const touch=navigator.maxTouchPoints>0;

  function layout(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    sc=H/540;vw=W/sc;vh=540;const minW=W<700?560:780;if(vw<minW){sc=W/minW;vw=minW;vh=H/sc;}
    ground=vh-78;cliffW=vw<700?100:Math.max(120,Math.min(190,vw*.14));cliffTop=ground-(vh>=560?130:196);
    const n=4,left=cliffW+34,right=vw-26,slot=(right-left)/n;bw=Math.min(200,slot-18);const bodyH=Math.min(150,Math.max(118,vh*.26));lidTop=ground-14-bodyH-30;
    const prevB=beakers;beakers=Array.from({length:n},(_,i)=>({i,cx:left+slot*(i+.5),bodyH,state:prevB[i]?.state||'',shakeT:prevB[i]?.shakeT||0,glow:prevB[i]?.glow||0}));
    floatCoin={x:vw*.72,y:Math.max(150,lidTop-90)};
    bg=renderBackground();if(!m.on||m.on==='cliff'){m.x=Math.min(m.x,cliffW-30);m.y=cliffTop;m.on='cliff';}else if(typeof m.on==='number'){m.x=beakers[m.on].cx;m.y=lidTop;}}

  function renderBackground(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const b=c.getContext('2d');b.setTransform(sc*dpr,0,0,sc*dpr,0,0);const rnd=seeded(7);
    const sky=b.createLinearGradient(0,0,0,ground);sky.addColorStop(0,'#5fbef5');sky.addColorStop(.6,'#a9e2fb');sky.addColorStop(1,'#d8f4ff');b.fillStyle=sky;b.fillRect(0,0,vw,vh);
    // awan
    for(let i=0;i<7;i++){const x=rnd()*vw,y=40+rnd()*(ground*.35),s=.6+rnd()*.9;b.fillStyle='#ffffffd9';for(const [dx,dy,r] of [[0,0,26],[24,-10,30],[52,0,24],[26,8,22]]){b.beginPath();b.arc(x+dx*s,y+dy*s,r*s,0,Math.PI*2);b.fill();}}
    // gedung lab jauh
    const fx=ground-40;b.save();b.globalAlpha=.75;
    for(let x=-20;x<vw+60;){const w=60+rnd()*90,h=90+rnd()*150,type=rnd();b.fillStyle='#b8d4ef';b.strokeStyle='#8fb2d6';b.lineWidth=2;
      rr(b,x,fx-h,w,h+40,8);b.fill();b.stroke();
      if(type<.5){b.fillStyle='#8ec5f0';b.beginPath();b.arc(x+w/2,fx-h,w/2.3,Math.PI,0);b.fill();b.stroke();b.fillStyle='#b8d4ef';b.fillRect(x+w/2-2,fx-h-w/2.3-18,4,18);}
      else if(type<.75){b.fillStyle='#c9def3';rr(b,x+w*.2,fx-h-40,w*.6,44,6);b.fill();b.stroke();}
      b.fillStyle='#e9f5ff';for(let wy=fx-h+18;wy<fx;wy+=30)for(let wx=x+12;wx<x+w-14;wx+=22){rr(b,wx,wy,10,16,3);b.fill();}
      if(rnd()<.4){b.strokeStyle='#9fbfdf';b.lineWidth=7;b.beginPath();b.moveTo(x+w,fx-h*.4);b.lineTo(x+w+28,fx-h*.4);b.lineTo(x+w+28,fx);b.stroke();}
      x+=w+10+rnd()*40;}
    b.restore();
    // pepohonan
    for(let x=-30;x<vw+40;x+=70+rnd()*70){const r=30+rnd()*34,y=ground-20-r*.6;b.fillStyle='#7a5230';b.fillRect(x-5,y,10,ground-y);const g=b.createRadialGradient(x-r*.3,y-r*.5,r*.2,x,y-r*.2,r*1.2);g.addColorStop(0,'#8de05a');g.addColorStop(1,'#3f9b34');b.fillStyle=g;for(const [dx,dy,s] of [[0,-r*.4,1],[-r*.6,0,.75],[r*.6,0,.75],[0,-r*1,.7]]){b.beginPath();b.arc(x+dx,y+dy,r*s,0,Math.PI*2);b.fill();}}
    // semak
    for(let x=0;x<vw;x+=40+rnd()*50){const r=16+rnd()*14;b.fillStyle='#5cbf3f';for(const dx of [-r*.7,0,r*.7]){b.beginPath();b.arc(x+dx,ground-4,r*(dx?0.75:1),Math.PI,0);b.fill();}b.fillStyle='#78d653';b.beginPath();b.arc(x-r*.2,ground-r*.5,r*.35,0,Math.PI*2);b.fill();}
    // tanah
    drawDirt(b,0,ground,vw,vh-ground+10,rnd,true);
    // tebing kiri
    drawDirt(b,-10,cliffTop,cliffW+10,ground-cliffTop+4,rnd,true,true);
    // papan atom
    const sx=30,sy=cliffTop-58;b.fillStyle='#8a5a2f';b.strokeStyle='#4a2c12';b.lineWidth=2.5;b.fillRect(sx-4,sy+20,8,40);b.strokeRect(sx-4,sy+20,8,40);rr(b,sx-30,sy-8,60,40,6);b.fill();b.stroke();b.strokeStyle='#5e3b1c';b.lineWidth=1.5;b.beginPath();b.moveTo(sx-28,sy+12);b.lineTo(sx+28,sy+12);b.stroke();b.strokeStyle='#fff3dc';b.lineWidth=2;for(let k=0;k<3;k++){b.beginPath();b.ellipse(sx,sy+12,15,5.5,k*Math.PI/3,0,Math.PI*2);b.stroke();}b.fillStyle='#fff3dc';b.beginPath();b.arc(sx,sy+12,3,0,Math.PI*2);b.fill();
    // pagar
    b.fillStyle='#a86d3c';b.strokeStyle='#5b3717';b.lineWidth=2;const fy=ground-6;for(const px of [cliffW+8,cliffW+40]){rr(b,px,fy-34,10,36,3);b.fill();b.stroke();}rr(b,cliffW+2,fy-26,52,8,3);b.fill();b.stroke();
    return c;}
  function drawBeaker(bk,idx){const x=bk.cx,bot=ground-14,top=lidTop+30,h=bot-top,w=bw;let ox=0;if(bk.shakeT>0)ox=Math.sin(bk.shakeT*50)*5*bk.shakeT;ctx.save();ctx.translate(ox,0);
    // glow benar
    if(bk.state==='good'||bk.state==='reveal'){const a=bk.state==='good'?.95:.7+Math.sin(time*6)*.15,gr=ctx.createRadialGradient(x,top+h/2,10,x,top+h/2,w*.95);gr.addColorStop(0,`rgba(255,236,90,${a})`);gr.addColorStop(1,'rgba(255,236,90,0)');ctx.fillStyle=gr;ctx.fillRect(x-w,top-w*.5,w*2,h+w);}
    // badan gelas
    const [lc1,lc2]=LIQUID[idx%4];ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(x-w/2+4,top);ctx.lineTo(x-w/2+10,bot-18);ctx.quadraticCurveTo(x-w/2+12,bot,x-w/2+30,bot);ctx.lineTo(x+w/2-30,bot);ctx.quadraticCurveTo(x+w/2-12,bot,x+w/2-10,bot-18);ctx.lineTo(x+w/2-4,top);ctx.closePath();
    ctx.fillStyle='rgba(225,245,255,.55)';ctx.fill();
    ctx.save();ctx.clip();const lq=top+h*.2+Math.sin(time*2+idx)*2;const lg=ctx.createLinearGradient(0,lq,0,bot);lg.addColorStop(0,lc1);lg.addColorStop(1,lc2);ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(x-w,lq);for(let k=0;k<=12;k++){const px=x-w/2+k*w/12;ctx.lineTo(px,lq+Math.sin(time*3+k+idx)*2.2);}ctx.lineTo(x+w,bot+5);ctx.lineTo(x-w,bot+5);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<4;k++){const by=bot-((time*30+k*37+idx*13)%(h*.75));ctx.beginPath();ctx.arc(x-w*.25+k*w*.17,by,3+k%2*2,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='rgba(255,255,255,.45)';rr(ctx,x-w/2+14,top+10,8,h-34,4);ctx.fill();ctx.restore();
    ctx.strokeStyle=bk.state==='good'||bk.state==='reveal'?'#ffe14d':bk.state==='bad'?'#ff4d5e':'#ffffff';ctx.lineWidth=bk.state?6:5;ctx.stroke();ctx.strokeStyle='rgba(30,80,140,.45)';ctx.lineWidth=1.5;ctx.stroke();
    // tutup kayu
    const lw=w+8;ctx.fillStyle='#b97a45';ctx.strokeStyle='#5a3314';ctx.lineWidth=2.5;rr(ctx,x-lw/2,lidTop+18,lw,14,4);ctx.fill();ctx.stroke();
    for(const [px,pw] of [[-lw/2+6,lw*.32],[lw/2-6-lw*.32,lw*.32]]){ctx.fillStyle='#a5663a';rr(ctx,x+px,lidTop+2,pw,20,5);ctx.fill();ctx.stroke();ctx.strokeStyle='#7a4723';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x+px+6,lidTop+12);ctx.lineTo(x+px+pw-6,lidTop+12);ctx.stroke();ctx.strokeStyle='#5a3314';ctx.lineWidth=2.5;}
    // balok huruf
    const L=44;ctx.fillStyle='#c98a50';rr(ctx,x-L/2,lidTop-14,L,L,9);ctx.fill();ctx.stroke();ctx.fillStyle='#e0a868';rr(ctx,x-L/2+4,lidTop-10,L-8,8,4);ctx.fill();
    ctx.font=`900 30px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='#5a3314';ctx.strokeText('ABCD'[idx],x,lidTop+9);ctx.fillStyle='#fff';ctx.fillText('ABCD'[idx],x,lidTop+9);
    // teks jawaban
    if(q){const narrow=vw<700,pad=narrow?7:18,maxW=w-pad*2,avail=h-30;const f=fitLines(ctx,q.options[idx]||'',maxW,narrow?5:(avail>100?4:3),narrow?[26,22,19,16,14,13,12]:[26,22,19,16,14,12],'800',FONT);const lh=f.size*1.15,ty=top+h*.58-(f.lines.length-1)*lh/2;ctx.font=`800 ${f.size}px ${FONT}`;ctx.lineWidth=Math.max(3,f.size*.22);ctx.strokeStyle='rgba(10,40,90,.55)';f.lines.forEach((ln,k)=>{ctx.strokeText(ln,x,ty+k*lh);});ctx.fillStyle='#fff';f.lines.forEach((ln,k)=>ctx.fillText(ln,x,ty+k*lh));}
    // tanda
    if(bk.state==='good'||bk.state==='reveal'){const s=Math.min(1,bk.glow*3)*(bk.state==='reveal'?.75:1);ctx.save();ctx.translate(x,lidTop-52);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#14532d';ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-5,13);ctx.lineTo(20,-14);ctx.stroke();ctx.strokeStyle='#3ddc6a';ctx.lineWidth=10;ctx.stroke();ctx.restore();}
    if(bk.state==='bad'){const s=Math.min(1,bk.glow*3);ctx.save();ctx.translate(x,lidTop-52);ctx.scale(s,s);ctx.lineCap='round';ctx.strokeStyle='#7f1d1d';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(-14,-14);ctx.lineTo(14,14);ctx.moveTo(14,-14);ctx.lineTo(-14,14);ctx.stroke();ctx.strokeStyle='#ff4d5e';ctx.lineWidth=9;ctx.stroke();ctx.restore();}
    ctx.restore();}

  function surfaces(){return [{id:'cliff',x1:-50,x2:cliffW-6,y:cliffTop},...beakers.map(b=>({id:b.i,x1:b.cx-bw/2-2,x2:b.cx+bw/2+2,y:lidTop})),{id:'ground',x1:-1e4,x2:1e4,y:ground}];}
  function autoJump(i,onLand){const b=beakers[i];const T=.62,dx=b.cx-m.x,dy=lidTop-m.y,peak=Math.min(m.y,lidTop)-90;// lengkung lewat titik puncak
    m.auto={t:0,T,x0:m.x,y0:m.y,x1:b.cx,y1:lidTop,peak,i,onLand};m.on=null;m.face=dx>=0?1:-1;hooks.onSound?.('jump');}
  function land(id){m.on=id;m.vy=0;burstDust(m.x,m.y);hooks.onSound?.('land');if(typeof id==='number'&&!locked&&q){locked=true;hooks.onPick?.(id);}}
  function step(dt){time+=dt;blinkT-=dt;if(blinkT<-.12)blinkT=2+Math.random()*3;
    beakers.forEach(b=>{if(b.shakeT>0)b.shakeT=Math.max(0,b.shakeT-dt);if(b.state)b.glow+=dt;});
    if(m.hurtT>0)m.hurtT-=dt;
    if(m.auto){const a=m.auto;a.t+=dt;const u=Math.min(1,a.t/a.T);m.x=a.x0+(a.x1-a.x0)*u;const yl=a.y0+(a.y1-a.y0)*u;m.y=yl-(4*(Math.min(a.y0,a.y1)-a.peak))*u*(1-u)*1;m.pose=u<.5?'jump':'fall';if(u>=1){m.y=a.y1;m.auto=null;land(a.i);a.onLand?.();}}
    else{const dir=(keys.r?1:0)-(keys.l?1:0);const canMove=!locked||result;m.vx=canMove?dir*RUN_V:0;if(dir)m.face=dir;
      if(keys.jump&&m.on!==null&&canMove){m.vy=-JUMP_V;m.on=null;keys.jump=false;hooks.onSound?.('jump');}
      const px=m.x,py=m.y;m.vy+=G*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;
      // tembok gelas & tebing
      for(const b of beakers){const half=bw/2+8;if(m.y>lidTop+6&&Math.abs(m.x-b.cx)<half){m.x=px<=b.cx?b.cx-half:b.cx+half;}}
      if(m.y>cliffTop+6&&m.x<cliffW+6)m.x=cliffW+6;
      m.x=Math.max(18,Math.min(vw-18,m.x));
      if(m.on!==null){const s=surfaces().find(s=>s.id===m.on);if(s&&(m.x<s.x1||m.x>s.x2)){m.on=null;}else{m.y=s?s.y:m.y;m.vy=0;}}
      if(m.on===null&&m.vy>=0){for(const s of surfaces()){if(m.x>=s.x1&&m.x<=s.x2&&py<=s.y+1&&m.y>=s.y){m.y=s.y;land(s.id);break;}}}
      if(m.hurtT>0)m.pose='hurt';else if(result&&result.ok&&m.on!==null)m.pose='celebrate';else if(m.on===null)m.pose=m.vy<0?'jump':'fall';else m.pose=Math.abs(m.vx)>1?'run':'idle';}
    particles=particles.filter(p=>(p.life-=dt)>0);particles.forEach(p=>{p.vy+=(p.g??600)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=dt*4;});
    coins=coins.filter(c=>{c.t+=dt;return c.t<c.T;});
    if(shake>0)shake=Math.max(0,shake-dt);}
  function burstDust(x,y){for(let i=0;i<8;i++)particles.push({x,y,vx:(Math.random()-.5)*160,vy:-Math.random()*120,life:.45,max:.45,kind:'dust',r:4+Math.random()*4,rot:0,g:200});}
  function sparkle(x,y,n=22){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=120+Math.random()*260;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-160,life:.9,max:.9,kind:'star',r:6+Math.random()*7,rot:Math.random()*3,g:420,color:['#ffe14d','#fff7b0','#7cf08a','#5ee0ff'][i%4]});}}
  function splash(x,y,color){for(let i=0;i<18;i++){const a=-Math.PI*Math.random(),s=120+Math.random()*220;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.8,max:.8,kind:'drop',r:4+Math.random()*4,rot:0,g:900,color});}}

  function drawHUD(){const pad=16;
    // avatar + hati
    const ax=pad+34,ay=pad+34;ctx.fillStyle='#fff6e8';ctx.strokeStyle='#c8955b';ctx.lineWidth=3;rr(ctx,ax,ay-22,150,44,22);ctx.fill();ctx.stroke();
    for(let k=0;k<3;k++)drawHeart(ctx,ax+48+k*34,ay+2,1.3,k<hud.lives);
    ctx.save();ctx.beginPath();ctx.arc(ax,ay,34,0,Math.PI*2);const ag=ctx.createLinearGradient(0,ay-34,0,ay+34);ag.addColorStop(0,'#7cc9ff');ag.addColorStop(1,'#3a8ee6');ctx.fillStyle=ag;ctx.fill();ctx.clip();ctx.translate(ax,ay+48);ctx.scale(.62,.62);drawMonkey(ctx,'idle',time,blinkT<0);ctx.restore();ctx.beginPath();ctx.arc(ax,ay,34,0,Math.PI*2);ctx.strokeStyle='#2c5fa8';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ax,ay,30,0,Math.PI*2);ctx.stroke();
    // kanan: skor, level, jeda
    const rx=vw-pad;const pb={x:rx-52,y:pad,w:52,h:52};api._pause=pb;
    ctx.fillStyle='#2f7fe6';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(pb.x+26,pb.y+26,25,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff33';ctx.beginPath();ctx.ellipse(pb.x+26,pb.y+16,17,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';rr(ctx,pb.x+17,pb.y+15,6,22,2);ctx.fill();rr(ctx,pb.x+29,pb.y+15,6,22,2);ctx.fill();
    const pill=(txt,y,w)=>{const x=pb.x-10-w;ctx.fillStyle='#b3703b';ctx.strokeStyle='#6b3d17';ctx.lineWidth=3;rr(ctx,x,y,w,34,12);ctx.fill();ctx.stroke();ctx.fillStyle='#c98550';rr(ctx,x+4,y+3,w-8,10,6);ctx.fill();ctx.font=`900 19px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#5a3010';ctx.strokeText(txt,x+w/2,y+18);ctx.fillStyle='#fff';ctx.fillText(txt,x+w/2,y+18);return x;};
    const tm=hooks.getTime?.();const compact=vh>=560;let sx;
    {// skor, level, dan timer sejajar satu baris di samping tombol jeda (semua layar)
      ctx.font=`900 17px ${FONT}`;ctx.textBaseline='middle';ctx.textAlign='center';let x=pb.x-8;const y=pad+9;
      const chip=(txt,fill,edge,col)=>{const w=ctx.measureText(txt).width+22;x-=w;ctx.fillStyle=fill;ctx.strokeStyle=edge;ctx.lineWidth=3;rr(ctx,x,y,w,34,12);ctx.fill();ctx.stroke();ctx.lineWidth=4;if(col==='#fff'){ctx.strokeStyle='#5a3010';ctx.strokeText(txt,x+w/2,y+18);}ctx.fillStyle=col;ctx.fillText(txt,x+w/2,y+18);x-=6;};
      if(tm!=null&&q){const urgent=tm<=5&&!result;chip(result?'✓':'⏱ '+Math.ceil(tm),urgent?'#ffe1e1':'#fff4c7',urgent?'#e11d48':'#e0a400',urgent?'#be123c':'#8a5a00');}
      chip('Lv '+hud.level,'#b3703b','#6b3d17','#fff');chip('Skor '+hud.score,'#b3703b','#6b3d17','#fff');sx=x;}
    // banner soal
    if(q){const leftEdge=ax+150+16,rightEdge=sx-16;let bx,bwid,by=pad+4;let band=!compact&&rightEdge-leftEdge>=300;if(band){ctx.font=`800 20px ${FONT}`;if(fitLines(ctx,q.text,Math.min(rightEdge-leftEdge,720)-92,5,[22,20,18,16,15,14,13],'800',FONT).cut)band=false;}if(band){bx=leftEdge;bwid=rightEdge-leftEdge;}else{bx=pad;bwid=vw-pad*2;by=pad+76;}bwid=Math.min(bwid,720);if(band)bx=leftEdge+((rightEdge-leftEdge)-bwid)/2;else bx=(vw-bwid)/2;if(!band&&!compact){bx=Math.max(pad,cliffW+10);bwid=Math.min(720,vw-bx-pad);}
      ctx.font=`800 20px ${FONT}`;const topBand=by===pad+4,roomy=!topBand&&vh>=560;const f=fitLines(ctx,q.text,bwid-92,roomy?6:topBand?5:4,roomy?[19,18,17,16,15,14]:[22,20,18,16,15,14,13],'800',FONT);const lh=f.size*1.22,bh=Math.max(64,f.lines.length*lh+26);banner={x:bx,y:by,w:bwid,h:bh};
      ctx.fillStyle='#1d4ea8';rr(ctx,bx,by+4,bwid,bh,bh>70?24:32);ctx.fill();ctx.fillStyle='#ffffff';ctx.strokeStyle='#2f6fd6';ctx.lineWidth=4;rr(ctx,bx,by,bwid,bh,bh>70?24:32);ctx.fill();ctx.stroke();
      drawFlask(ctx,bx+40,by+bh/2+1,1.35,'#29a8ff');ctx.font=`800 ${f.size}px ${FONT}`;ctx.fillStyle='#173b8f';ctx.textAlign='left';ctx.textBaseline='middle';f.lines.forEach((ln,k)=>ctx.fillText(ln,bx+70,by+bh/2-(f.lines.length-1)*lh/2+k*lh));
      ctx.font=`800 12px ${FONT}`;ctx.fillStyle='#6b85b8';ctx.textAlign='right';ctx.fillText('SOAL '+(q.index+1)+'/'+q.total,bx+bwid-16,by+bh-11);}}
  function drawTouch(){if(!touch){return;}const y=vh-44;const btn=(x,label,id)=>{ctx.fillStyle='#2f7fe6dd';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,30,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font=`900 26px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y+1);api._touch[id]={x,y,r:34};};api._touch={};btn(46,'◀','l');btn(116,'▶','r');btn(vw-50,'⤒','jump');}
  function drawNext(){if(!result||performance.now()<nextShowAt){nextBtn=null;return;}const w=230,h=58,x=vw/2-w/2,y=ground+Math.max(4,(vh-ground-h)/2);nextBtn={x,y,w,h};const bob=Math.sin(time*5)*3;
    ctx.save();ctx.translate(0,bob);ctx.fillStyle='#c26b00';rr(ctx,x,y+5,w,h,26);ctx.fill();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffd84a');g.addColorStop(1,'#ffab1a');ctx.fillStyle=g;ctx.strokeStyle='#a85b00';ctx.lineWidth=3;rr(ctx,x,y,w,h,26);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff55';rr(ctx,x+12,y+6,w-24,14,7);ctx.fill();
    ctx.font=`900 24px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='#8a4300';const label=result.last?'Lihat hasil ▶':'Lanjut! ▶';ctx.strokeText(label,vw/2,y+h/2+1);ctx.fillStyle='#fff';ctx.fillText(label,vw/2,y+h/2+1);ctx.restore();
    // gelembung hasil
    const msg=result.ok?'Benar! +10':result.timeout?'Waktu habis!':'Ups, kurang tepat!';ctx.font=`900 22px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';const mw=ctx.measureText(msg).width+40,mx=vw/2-mw/2,my=banner?banner.y+banner.h+14:140;ctx.fillStyle=result.ok?'#22c55e':'#ef4444';ctx.strokeStyle=result.ok?'#15803d':'#b91c1c';ctx.lineWidth=3;rr(ctx,mx,my,mw,40,20);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(msg,vw/2,my+21);}
  function drawPause(){ctx.fillStyle='rgba(15,42,80,.55)';ctx.fillRect(0,0,vw,vh);ctx.fillStyle='#fff';ctx.strokeStyle='#2f6fd6';ctx.lineWidth=5;const w=300,h=150,x=vw/2-w/2,y=vh/2-h/2;rr(ctx,x,y,w,h,28);ctx.fill();ctx.stroke();ctx.fillStyle='#173b8f';ctx.font=`900 32px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Jeda',vw/2,y+52);ctx.font=`700 16px ${FONT}`;ctx.fillStyle='#4b6aa8';ctx.fillText('Klik di mana saja untuk lanjut',vw/2,y+100);}

  function frame(now){if(!visible)return;raf=requestAnimationFrame(frame);{const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)layout();}let dt=Math.min(.1,(now-(last||now))/1000);last=now;if(!api.paused){while(dt>0){const h=Math.min(.02,dt);step(h);dt-=h;}}
    ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);let sx=0,sy=0;if(shake>0){sx=(Math.random()-.5)*10*shake;sy=(Math.random()-.5)*10*shake;}ctx.save();ctx.translate(sx,sy);
    if(bg){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,sx*sc*dpr,sy*sc*dpr);ctx.restore();}
    // koin melayang
    const fcY=floatCoin.y+Math.sin(time*2.5)*8;ctx.fillStyle='rgba(255,220,80,.25)';ctx.beginPath();ctx.arc(floatCoin.x,fcY,40,0,Math.PI*2);ctx.fill();drawCoin(ctx,floatCoin.x,fcY,28,time*2);
    beakers.forEach((b,i)=>drawBeaker(b,i));
    // karakter
    ctx.save();ctx.translate(m.x,m.y);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,0,22,6,0,0,Math.PI*2);ctx.fill();ctx.scale(m.face*1.25,1.25);if(m.pose==='celebrate')ctx.translate(0,-Math.abs(Math.sin(time*9))*8);drawMonkey(ctx,m.pose,time,blinkT<0&&m.pose==='idle');ctx.restore();
    // partikel
    for(const p of particles){const a=Math.max(0,p.life/p.max);ctx.globalAlpha=a;if(p.kind==='star')star(ctx,p.x,p.y,p.r,p.rot,p.color);else if(p.kind==='drop'){ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle='#e9dcc5';ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1.5-a*.5),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
    // koin terbang ke skor
    for(const c of coins){const u=c.t/c.T,e=1-Math.pow(1-u,3);const x=c.x0+(c.x1-c.x0)*e,y=c.y0+(c.y1-c.y0)*e-Math.sin(u*Math.PI)*120;drawCoin(ctx,x,y,22*(1-u*.4),time*10);}
    ctx.restore();
    drawHUD();drawNext();drawTouch();
    if(!touch&&q&&!result){ctx.font=`700 14px ${FONT}`;ctx.textAlign='left';ctx.textBaseline='middle';const ht='Klik gelas jawaban · atau ← → jalan, Spasi lompat · tombol 1–4';ctx.lineWidth=4;ctx.strokeStyle='rgba(60,30,10,.7)';ctx.strokeText(ht,16,vh-24);ctx.fillStyle='#fff';ctx.fillText(ht,16,vh-24);}
    if(api.paused)drawPause();}

  function toWorld(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc};}
  const inR=(p,b)=>b&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
  cv.addEventListener('pointerdown',e=>{if(!visible)return;const p=toWorld(e);cv.focus({preventScroll:true});
    if(api.paused){api.paused=false;window.ChemiSFX?.music('jump');return;}
    const pb=api._pause;if(pb&&Math.hypot(p.x-(pb.x+26),p.y-(pb.y+26))<30){api.paused=true;hooks.onSound?.('pause');window.ChemiSFX?.music(null);return;}
    if(touch&&api._touch){for(const [id,b] of Object.entries(api._touch)){if(Math.hypot(p.x-b.x,p.y-b.y)<b.r){if(id==='jump')keys.jump=true;else{keys[id]=true;const up=()=>{keys[id]=false;window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);}e.preventDefault();return;}}}
    if(nextBtn&&inR(p,nextBtn)){hooks.onNext?.();return;}
    if(!q||locked||m.auto)return;
    for(const b of beakers){if(Math.abs(p.x-b.cx)<bw/2+6&&p.y>lidTop-20&&p.y<ground){autoJump(b.i);return;}}});
  function onKey(e,down){if(!visible)return;const tag=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag))return;const k=e.key;
    if(k==='ArrowLeft'){keys.l=down;e.preventDefault();}else if(k==='ArrowRight'){keys.r=down;e.preventDefault();}
    else if(k===' '||k==='ArrowUp'){if(down&&!e.repeat)keys.jump=true;e.preventDefault();}
    else if(down&&/^[1-4]$/.test(k)&&q&&!locked&&!m.auto&&!api.paused){autoJump(+k-1);}
    else if(down&&k==='Enter'&&result&&nextBtn){hooks.onNext?.();}
    else if(down&&(k==='p'||k==='Escape')&&q){api.paused=!api.paused;hooks.onSound?.('pause');window.ChemiSFX?.music(api.paused?null:'jump');}}
  const kd=e=>onKey(e,true),ku=e=>onKey(e,false);
  const ro=new ResizeObserver(()=>{if(visible)layout();});ro.observe(stage);

  api.show=()=>{if(visible)return;window.ChemiSFX?.music('jump');visible=true;cv.style.display='block';layout();last=0;raf=requestAnimationFrame(frame);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);};
  api.hide=()=>{if(visible)window.ChemiSFX?.music(null);visible=false;cv.style.display='none';cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);q=null;result=null;api.paused=false;keys.l=keys.r=keys.jump=false;};
  api.question=o=>{q=o;locked=false;result=null;nextBtn=null;hud.lives=o.lives;hud.score=o.score;hud.level=o.level;beakers.forEach(b=>{b.state='';b.glow=0;b.shakeT=0;});m.auto=null;m.hurtT=0;m.x=Math.max(70,cliffW*.66);m.y=cliffTop-160;m.vy=0;m.vx=0;m.on=null;m.face=1;};
  api.update=o=>Object.assign(hud,o);
  api.mark=(picked,correct,o={})=>{locked=true;const apply=()=>{Object.assign(hud,o.hud||{});const ok=picked===correct;result={ok,timeout:picked<0,last:!!o.last};nextShowAt=performance.now()+850;
      if(picked>=0){const b=beakers[picked];b.state=ok?'good':'bad';b.glow=0;if(!ok){b.shakeT=.6;splash(b.cx,lidTop+40,LIQUID[picked%4][0]);}}
      if(!ok){const c=beakers[correct];if(c){c.state='reveal';c.glow=0;}m.hurtT=1.1;shake=.35;}
      else{const b=beakers[picked];sparkle(b.cx,lidTop-10);coins.push({x0:b.cx,y0:lidTop-40,x1:vw-200,y1:34,t:0,T:.9});}};
    if(picked>=0&&m.on!==picked){if(m.auto&&m.auto.i===picked){const prev=m.auto.onLand;m.auto.onLand=()=>{prev?.();apply();};}else autoJump(picked,apply);}else apply();};
  api.destroy=()=>{api.hide();ro.disconnect();cv.remove();};
  cv.style.display='none';
  return api;};
})();
