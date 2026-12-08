/* Petualangan Monyet: Misi Kimia — platformer 2D side-scrolling untuk ChemiGo.
   Memakai aset kartun dari jump2d.js (window.ChemiArt).
   API: const A = ChemiAdventure2D(stageEl, hooks); A.start(missionIndex); A.hide(); A.paused; A.missions
   hooks: onSound(kind), getQuestion(topic) -> {q,o,a,e}, onMissionDone({id,stars,score,quizOk}), onNextMission(id), onRetry(id), onQuiz(q) */
(function(){
'use strict';
const ART=window.ChemiArt;if(!ART)return;
const {drawMonkey,drawHeart,drawCoin,star,rr,fitLines,seeded,drawDirt,FONT}=ART;
const G=2300,JUMP_V=1030,RUN_V=340,GY=460,PW=34,PH=84;
const ATOM={H:['#ffffff','#9aa7b4','#334155'],O:['#ff5a5f','#b42328','#ffffff'],C:['#3f4752','#14181d','#ffffff'],N:['#4f8cff','#1f4fb8','#ffffff'],Na:['#b48cff','#6d3fd1','#ffffff'],Cl:['#5fe07a','#1f9c3e','#0b3d17']};
function star5(ctx,x,y,r,color){ctx.save();ctx.translate(x,y);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=color==='#ffcc22'?'#c98a00':'#aab2bf';ctx.stroke();ctx.restore();}
const SUB='₀₁₂₃₄₅₆₇₈₉';const subs=s=>String(s).replace(/\d/g,d=>SUB[d]);

/* ---------- Data misi ---------- */
const TH={
 lab:{sky:['#efe6d2','#fbf6ea'],hz:['#b6ff4d','#4caf1e','☣ ASAM','#14532d'],ground:'stone',slime:['#c4f45c','#5fae1c','#2f6b0c'],color:'#f5b301',dark:false},
 forest:{sky:['#58bfe8','#cdf3dc'],hz:['#d8a8ff','#7e22ce','☠ RAWA RACUN','#3b0764'],ground:'grass',slime:['#9be2ff','#2f7fe6','#1e3a8a'],color:'#22c55e',dark:false},
 cave:{sky:['#1f1236','#5a1f45'],hz:['#ffd23a','#e8410f','🔥 LAVA','#5a1000'],ground:'rock',slime:['#e2c2ff','#8b3fe0','#3b0764'],color:'#a855f7',dark:true},
 gas:{sky:['#6cc2ff','#eaf7ff'],hz:null,ground:'grass',slime:['#fde68a','#f59e0b','#92400e'],color:'#38bdf8',dark:false}};
const MISSIONS=[
 {world:'lab',law:'Lavoisier',place:'Laboratorium Timbangan',name:'Kekekalan Massa',product:'H2O',goal:{H:2,O:1},topic:'lav',intro:'Timbangan raksasa butuh air murni! Kumpulkan 2 atom H dan 1 atom O, lalu bawa ke reaktor. Tidak ada atom yang hilang!',fact:'Hukum Lavoisier: massa zat sebelum dan sesudah reaksi selalu sama. 4 g H₂ + 32 g O₂ → 36 g H₂O.',width:2700,
  ground:[[0,700],[860,1500],[1650,2700]],acid:[[700,860],[1500,1650]],
  plats:[[360,330,170,'wood'],[1000,330,190,'grass'],[1260,230,150,'wood'],[1880,320,170,'wood'],[2120,240,150,'grass']],
  springs:[],enemies:[[1180,1000,1420]],
  atoms:[['H',445,290],['H',1335,190],['O',2195,200],['C',1095,290]],
  coins:[[200,400],[260,400],[440,250],[930,400],[1120,290],[1960,280],[2300,400],[2360,400]],flags:[1720],reactor:2520},
 {world:'forest',law:'Proust',place:'Hutan Kristal',name:'Perbandingan Tetap',product:'NaCl',goal:{Na:1,Cl:1},topic:'pro',intro:'Kristal garam di hutan memudar! Satukan 1 atom Na dan 1 atom Cl. Hati-hati rawa racun!',fact:'Hukum Proust: garam dari laut maupun tambang selalu punya perbandingan massa Na : Cl = 23 : 35,5.',width:3500,
  ground:[[0,560],[740,1150],[1340,1700],[1900,2350],[2560,3500]],acid:[[560,740],[1150,1340],[2350,2560]],
  plats:[[620,330,120,'wood'],[900,300,150,'grass'],[1180,320,130,'wood'],[1420,240,140,'wood'],[1590,320,120,'wood'],[2000,320,150,'grass'],[2200,220,140,'wood'],[2420,320,120,'wood'],[2750,300,160,'wood'],[2980,210,150,'grass']],
  springs:[[1620]],enemies:[[1000,760,1130],[2100,1920,2330],[2800,2580,3100],[3250,3120,3450]],
  atoms:[['Na',1495,200],['Cl',3055,170],['O',975,260],['H',2275,180],['N',2825,260]],
  coins:[[300,400],[680,290],[970,260],[1250,280],[1660,280],[2060,280],[2490,280],[2830,260],[3300,400]],flags:[1380,2600],reactor:3320},
 {world:'cave',law:'Dalton',place:'Gua Dalton',name:'Perbandingan Berganda',product:'CO2',goal:{C:1,O:2},topic:'dal',intro:'Gua dipenuhi CO beracun! Ubah jadi CO₂: kumpulkan 1 atom C dan 2 atom O. Jangan jatuh ke lava!',fact:'Hukum Dalton: C dan O membentuk CO dan CO₂. Untuk massa C yang sama, perbandingan massa O-nya 1 : 2, bilangan bulat sederhana.',width:3100,
  ground:[[0,600],[770,1300],[1470,1900],[2080,3100]],acid:[[600,770],[1300,1470],[1900,2080]],
  plats:[[300,320,160,'wood'],[880,320,170,'grass'],[1090,210,150,'wood'],[1340,300,110,'wood'],[1560,330,150,'wood'],[1720,240,140,'wood'],[2280,310,170,'grass'],[2520,220,150,'wood']],
  springs:[[1220]],enemies:[[1000,800,1280],[1700,1500,1880],[2600,2200,2900]],
  atoms:[['C',1165,170],['O',1790,200],['O',2595,180],['H',960,280],['N',2360,270]],
  coins:[[380,280],[440,280],[700,300],[1220,250],[1395,260],[1600,290],[1990,300],[2350,400],[2420,400],[2800,400]],flags:[1520],reactor:2920},
 {world:'gas',law:'Gay-Lussac & Avogadro',place:'Dunia Gas',name:'Volume Gas',product:'NH3',goal:{N:1,H:3},topic:'gay',intro:'Pulau melayang butuh amonia! Kumpulkan 1 atom N dan 3 atom H. Jangan jatuh dari pulau!',fact:'Gay-Lussac & Avogadro: 1 volume N₂ + 3 volume H₂ → 2 volume NH₃. Volume gas sama berisi jumlah molekul yang sama.',width:3400,
  ground:[[0,520],[700,1200],[1380,1800],[2000,2480],[2680,3400]],acid:[[520,700],[1200,1380],[1800,2000],[2480,2680]],
  plats:[[250,320,150,'wood'],[560,250,120,'wood'],[820,320,160,'grass'],[1040,220,140,'wood'],[1260,300,100,'wood'],[1450,320,150,'wood'],[1640,230,140,'grass'],[1880,300,100,'wood'],[2100,320,160,'wood'],[2330,230,140,'wood'],[2540,300,110,'wood'],[2850,300,160,'grass']],
  springs:[[1120],[2420]],enemies:[[950,720,1180],[1550,1400,1780],[3000,2720,3300]],
  atoms:[['N',2400,190],['H',620,210],['H',1110,180],['H',1710,190],['O',900,280],['C',2925,260]],
  coins:[[320,280],[880,280],[1310,260],[1500,280],[1930,260],[2170,280],[2590,260],[2900,260],[3100,400]],flags:[1420,2720],reactor:3220}];
function drawCrystal(b,x,y,h,c){const w=h*.32;b.save();b.translate(x,y);for(const [dx,s,r] of [[0,1,0],[-w*.9,.62,-.35],[w*.9,.7,.3]]){b.save();b.translate(dx,0);b.rotate(r);const hh=h*s,ww=w*s;const g=b.createLinearGradient(-ww,0,ww,0);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);b.fillStyle=g;b.strokeStyle=c[2];b.lineWidth=2;b.beginPath();b.moveTo(-ww/2,0);b.lineTo(-ww/2,-hh*.75);b.lineTo(0,-hh);b.lineTo(ww/2,-hh*.75);b.lineTo(ww/2,0);b.closePath();b.fill();b.stroke();b.fillStyle='rgba(255,255,255,.45)';b.beginPath();b.moveTo(-ww/2+3,-4);b.lineTo(-ww/2+3,-hh*.72);b.lineTo(-2,-hh*.92);b.lineTo(-2,-4);b.fill();b.restore();}b.restore();}
function drawScale(b,x,y,s){b.save();b.translate(x,y);b.scale(s,s);b.fillStyle='#f5b301';b.strokeStyle='#8a5a00';b.lineWidth=3;rr(b,-40,-14,80,14,5);b.fill();b.stroke();b.fillRect(-6,-170,12,156);b.strokeRect(-6,-170,12,156);b.save();b.translate(0,-165);b.rotate(-.06);rr(b,-110,-6,220,12,6);b.fill();b.stroke();for(const sx of [-100,100]){b.beginPath();b.moveTo(sx,0);b.lineTo(sx-34,70);b.moveTo(sx,0);b.lineTo(sx+34,70);b.stroke();b.beginPath();b.ellipse(sx,72,42,10,0,0,Math.PI);b.fill();b.stroke();}b.restore();b.beginPath();b.arc(0,-175,10,0,Math.PI*2);b.fill();b.stroke();b.restore();}
function drawIsland(b,x,y,w){b.save();b.fillStyle='#8a5a34';b.strokeStyle='#5a3314';b.lineWidth=2.5;b.beginPath();b.moveTo(x,y);b.lineTo(x+w,y);b.lineTo(x+w*.75,y+w*.35);b.lineTo(x+w*.5,y+w*.6);b.lineTo(x+w*.3,y+w*.32);b.closePath();b.fill();b.stroke();b.fillStyle='#5cc23e';rr(b,x-5,y-8,w+10,16,8);b.fill();b.restore();}
function drawBlocks(ctx,x,y,w,h,pal){ctx.save();ctx.fillStyle=pal[0];ctx.strokeStyle=pal[2];ctx.lineWidth=2.5;rr(ctx,x,y,w,h,10);ctx.fill();ctx.stroke();ctx.clip();ctx.strokeStyle=pal[1];ctx.lineWidth=2;for(let ry=y+28,r=0;ry<y+h;ry+=28,r++){ctx.beginPath();ctx.moveTo(x,ry);ctx.lineTo(x+w,ry);ctx.stroke();for(let rx=x+(r%2)*30;rx<x+w;rx+=60){ctx.beginPath();ctx.moveTo(rx,ry-28);ctx.lineTo(rx,ry);ctx.stroke();}}ctx.restore();ctx.fillStyle=pal[3];rr(ctx,x-3,y-5,w+6,14,6);ctx.fill();ctx.strokeStyle=pal[2];ctx.lineWidth=2;ctx.stroke();}
const STONE={stone:['#d9cdb4','#bba98a','#7a6648','#f2c94c'],rock:['#4a3560','#33244a','#1a1028','#7c4fb8']};
function drawAtom(ctx,x,y,r,sym,t){const c=ATOM[sym]||['#ccc','#888','#222'];ctx.save();ctx.translate(x,y+Math.sin(t*3+x)*4);
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(0,0,r+7,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,r+12,(r+12)*.35,t*1.5,0,Math.PI*2);ctx.stroke();
  const g=ctx.createRadialGradient(-r*.35,-r*.35,r*.15,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.25,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=c[1];ctx.stroke();
  ctx.font=`800 ${sym.length>1?r*.8:r*.95}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c[2];ctx.fillText(sym,0,1);ctx.restore();}
function drawMolecule(ctx,x,y,formula,s){const plain=String(formula);const parts=[...plain.matchAll(/([A-Z][a-z]?)(\d*)/g)].flatMap(m=>Array(+(m[2]||1)).fill(m[1]));const center=parts.find(a=>a!=='H')||parts[0];const rest=[...parts];rest.splice(rest.indexOf(center),1);
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);const R=46;rest.forEach((a,i)=>{const ang=-Math.PI/2+(i-(rest.length-1)/2)*(rest.length>2?1.6:2.1);ctx.strokeStyle='#e6eef5';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ang)*R,Math.sin(ang)*R+30);ctx.stroke();});
  rest.forEach((a,i)=>{const ang=-Math.PI/2+(i-(rest.length-1)/2)*(rest.length>2?1.6:2.1);drawAtom(ctx,Math.cos(ang)*R,Math.sin(ang)*R+30,a==='H'?15:20,a,0);});drawAtom(ctx,0,0,24,center,0);ctx.restore();}
function drawSlime(ctx,x,y,t,squash,col){col=col||['#c4f45c','#5fae1c','#2f6b0c'];ctx.save();ctx.translate(x,y);const wob=Math.sin(t*8)*3;const h=squash?10:32+wob,w=squash?60:44-wob;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,0,w/2+4,5,0,0,Math.PI*2);ctx.fill();
  const g=ctx.createLinearGradient(0,-h,0,0);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);ctx.fillStyle=g;ctx.strokeStyle=col[2];ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-w/2,0);ctx.quadraticCurveTo(-w/2,-h,0,-h);ctx.quadraticCurveTo(w/2,-h,w/2,0);ctx.closePath();ctx.fill();ctx.stroke();
  if(!squash){ctx.fillStyle='#fff';for(const ex of [-8,8]){ctx.beginPath();ctx.ellipse(ex,-h*.55,5,6,0,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#1d2b0c';for(const ex of [-7,9]){ctx.beginPath();ctx.arc(ex,-h*.52,2.6,0,Math.PI*2);ctx.fill();}ctx.strokeStyle='#1d2b0c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-6,-h*.28);ctx.quadraticCurveTo(0,-h*.18,6,-h*.28);ctx.stroke();ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.ellipse(-10,-h*.8,4,2.5,-.5,0,Math.PI*2);ctx.fill();}
  ctx.restore();}
function drawSpring(ctx,x,y,comp){ctx.save();ctx.translate(x,y);const h=26-comp*12;ctx.strokeStyle='#9aa6b2';ctx.lineWidth=5;ctx.beginPath();for(let i=0;i<=6;i++){const yy=-6-i*(h/6);ctx.lineTo(i%2?-14:14,yy);}ctx.stroke();ctx.fillStyle='#2f7fe6';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=2.5;rr(ctx,-24,-h-16,48,12,5);ctx.fill();ctx.stroke();rr(ctx,-22,-8,44,8,3);ctx.fill();ctx.stroke();ctx.restore();}
function drawFlag(ctx,x,y,on,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='#4b5563';ctx.fillRect(-3,-110,6,110);ctx.fillStyle='#374151';rr(ctx,-12,-8,24,8,3);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(0,-112,6,0,Math.PI*2);ctx.fill();const wv=Math.sin(t*6)*4;ctx.fillStyle=on?'#22c55e':'#ef4444';ctx.strokeStyle=on?'#15803d':'#991b1b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(3,-106);ctx.quadraticCurveTo(28,-100+wv,52,-92);ctx.quadraticCurveTo(28,-84-wv,3,-76);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(22,-91,9,3.5,k*Math.PI/3,0,Math.PI*2);ctx.stroke();}ctx.restore();}
function drawReactor(ctx,x,y,t,fill,product,glow){ctx.save();ctx.translate(x,y);
  if(glow>0){const g=ctx.createRadialGradient(0,-120,10,0,-120,200);g.addColorStop(0,`rgba(255,240,120,${.7*glow})`);g.addColorStop(1,'rgba(255,240,120,0)');ctx.fillStyle=g;ctx.fillRect(-220,-330,440,330);}
  ctx.fillStyle='#3b5b7a';ctx.strokeStyle='#1e3550';ctx.lineWidth=3;rr(ctx,-95,-60,190,60,10);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd23f';for(let i=0;i<6;i++){ctx.save();ctx.translate(-84+i*34,-30);ctx.rotate(.6);ctx.fillRect(-4,-16,10,32);ctx.restore();}
  ctx.fillStyle='#5b7c9c';rr(ctx,-80,-70,160,14,5);ctx.fill();ctx.stroke();
  // tangki kaca
  ctx.fillStyle='rgba(220,245,255,.55)';ctx.strokeStyle='#e8f6ff';ctx.lineWidth=5;rr(ctx,-62,-230,124,162,28);ctx.fill();ctx.stroke();
  ctx.save();rr(ctx,-62,-230,124,162,28);ctx.clip();const lv=-70-140*fill;const lg=ctx.createLinearGradient(0,lv,0,-70);lg.addColorStop(0,'#5ee0ff');lg.addColorStop(1,'#1976d2');ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(-70,lv);for(let k=0;k<=10;k++)ctx.lineTo(-62+k*12.4,lv+Math.sin(t*4+k)*3);ctx.lineTo(70,-60);ctx.lineTo(-70,-60);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<6;k++){const by=-70-((t*50+k*29)%150);if(by>lv){ctx.beginPath();ctx.arc(-40+k*16,by,3+k%3,0,Math.PI*2);ctx.fill();}}ctx.fillStyle='rgba(255,255,255,.4)';rr(ctx,-50,-215,10,130,5);ctx.fill();ctx.restore();
  ctx.strokeStyle='#1e3550';ctx.lineWidth=2;rr(ctx,-62,-230,124,162,28);ctx.stroke();
  // corong & pipa
  ctx.fillStyle='#8aa4bd';ctx.strokeStyle='#1e3550';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-50,-292);ctx.lineTo(50,-292);ctx.lineTo(16,-246);ctx.lineTo(16,-228);ctx.lineTo(-16,-228);ctx.lineTo(-16,-246);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#9fb6cc';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(62,-120);ctx.lineTo(110,-120);ctx.lineTo(110,-30);ctx.stroke();ctx.strokeStyle='#1e3550';ctx.lineWidth=2;ctx.stroke();
  // layar
  ctx.fillStyle='#14304d';rr(ctx,-58,-330,116,34,8);ctx.fill();ctx.stroke();ctx.font=`800 18px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=glow>0?'#7cf08a':'#7dd3fc';ctx.fillText(glow>0?subs(product)+' ✓':'REAKTOR',0,-312);
  ctx.restore();}

window.ChemiAdventure2D=function(stage,hooks={}){
  const cv=document.createElement('canvas');cv.className='cg-adv2d';cv.tabIndex=0;cv.setAttribute('aria-label','Petualangan Monyet: gunakan panah atau A/D untuk jalan dan Spasi untuk lompat');stage.appendChild(cv);const ctx=cv.getContext('2d');
  let W=0,H=0,dpr=1,sc=1,vw=960,vh=540,yOff=0,layers=null;
  let visible=false,raf=0,last=0,time=0,blinkT=2;
  const touch=navigator.maxTouchPoints>0;const keys={l:false,r:false,jump:false,jumpHeld:false};
  const api={paused:false,missions:MISSIONS};
  let L=null,lastWorld=null,mi=0,state='intro',p=null,cam=0,hearts=3,score=0,inv={},atoms=[],coins=[],enemies=[],springs=[],flags=[],particles=[],msg=null,checkpoint=null,react=null,quiz=null,res=null,buttons=[],tutorialShown=false;

  function layout(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);sc=H/540;vw=W/sc;vh=540;const minW=W<700?620:820;if(vw<minW){sc=W/minW;vw=minW;vh=H/sc;}yOff=vh-540;layers=buildLayers();}
  function buildLayers(){const T=L?TH[L.world]:TH.lab,wk=L?L.world:'lab';const mk=(w,draw)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*sc*dpr);c.height=Math.ceil(vh*sc*dpr);const b=c.getContext('2d');b.setTransform(sc*dpr,0,0,sc*dpr,0,0);b.translate(0,yOff);draw(b,w);return {c,w};};
    const LW=1400;const twice=(b,w,x,fn)=>{fn(x);if(x>w-300)fn(x-w);if(x<300)fn(x+w);};
    const sky=document.createElement('canvas');sky.width=Math.ceil(vw*sc*dpr);sky.height=Math.ceil(vh*sc*dpr);{const b=sky.getContext('2d');b.setTransform(sc*dpr,0,0,sc*dpr,0,0);const g=b.createLinearGradient(0,0,0,vh);g.addColorStop(0,T.sky[0]);g.addColorStop(1,T.sky[1]);b.fillStyle=g;b.fillRect(0,0,vw,vh);
      if(wk==='cave'){const r=seeded(7);b.fillStyle='rgba(255,180,90,.06)';for(let i=0;i<30;i++){b.beginPath();b.arc(r()*vw,r()*vh,1+r()*2.5,0,Math.PI*2);b.fill();}}}
    const cloud=(b,X,y,s,c)=>{b.fillStyle=c||'#ffffffe0';for(const [dx,dy,rad] of [[0,0,26],[24,-10,30],[52,0,24],[26,8,22]]){b.beginPath();b.arc(X+dx*s,y+dy*s,rad*s,0,Math.PI*2);b.fill();}};
    let far,mid,near;
    if(wk==='lab'){
      far=mk(LW,(b,w)=>{b.fillStyle='#e3d6bb';b.fillRect(0,-yOff,w,GY+yOff);for(let x=0;x<w;x+=280){twice(b,w,x,X=>{b.fillStyle='#bfe6fb';b.beginPath();b.moveTo(X+60,GY-40);b.lineTo(X+60,GY-250);b.arc(X+140,GY-250,80,Math.PI,0);b.lineTo(X+220,GY-40);b.closePath();b.fill();b.strokeStyle='#b39c74';b.lineWidth=10;b.stroke();b.fillStyle='#ffffffcc';cloud(b,X+100,GY-230,.6);b.fillStyle='#cdbb98';b.fillRect(X-10,-yOff,24,GY+yOff);b.fillStyle='#b39c74';b.fillRect(X-16,GY-60,36,20);});}
        b.fillStyle='#b39c74';b.fillRect(0,GY-48,w,12);});
      mid=mk(LW,(b,w)=>{const r=seeded(31);for(let x=120;x<w;x+=470){twice(b,w,x,X=>{b.fillStyle='#a8916a';rr(b,X-60,GY-60,120,60,8);b.fill();drawScale(b,X,GY-60,.9);});}for(let x=360;x<w;x+=470){twice(b,w,x,X=>{b.fillStyle='#8a6d47';rr(b,X-70,GY-170,140,10,4);b.fill();rr(b,X-70,GY-100,140,10,4);b.fill();const cols=['#38bdf8','#22c55e','#f472b6','#a855f7'];for(let k=0;k<4;k++){b.fillStyle=cols[(k+Math.floor(r()*4))%4];rr(b,X-58+k*32,GY-206,18,36,6);b.fill();rr(b,X-50+k*30,GY-134,16,34,6);b.fill();}});}});
      near=mk(LW,(b,w)=>{const r=seeded(41);for(let x=0;x<w;x+=110+r()*120){const rad=14+r()*12;twice(b,w,x,X=>{b.fillStyle='#4fae3a';for(const dx of [-rad*.7,0,rad*.7]){b.beginPath();b.arc(X+dx,GY+2,rad*(dx?0.75:1),Math.PI,0);b.fill();}});}});
    }else if(wk==='forest'){
      far=mk(LW,(b,w)=>{const r=seeded(5);b.fillStyle='#9ad4c4';b.beginPath();b.moveTo(0,GY);for(let x=0;x<=w;x+=70)b.lineTo(x,GY-140-Math.abs(Math.sin(x*.006))*120-r()*30);b.lineTo(w,GY);b.fill();for(let i=0;i<5;i++){const x=r()*w,y=-yOff*.3+90+r()*120;twice(b,w,x,X=>{cloud(b,X,y-30,.7);drawIsland(b,X,y,90+r()*40);});}});
      mid=mk(LW,(b,w)=>{const r=seeded(21);for(let x=0;x<w;x+=120+r()*90){const rad=36+r()*36,y=GY-30-rad*.6;twice(b,w,x,X=>{b.fillStyle='#6b4423';b.fillRect(X-8,y,16,GY-y);const g=b.createRadialGradient(X-rad*.3,y-rad*.5,rad*.2,X,y-rad*.2,rad*1.3);g.addColorStop(0,'#7bd96a');g.addColorStop(1,'#2c8a3c');b.fillStyle=g;for(const [dx,dy,s] of [[0,-rad*.4,1],[-rad*.6,0,.75],[rad*.6,0,.75],[0,-rad,.7]]){b.beginPath();b.arc(X+dx,y+dy,rad*s,0,Math.PI*2);b.fill();}});}});
      near=mk(LW,(b,w)=>{const r=seeded(23);const pal=[['#e9d5ff','#9333ea','#581c87'],['#bae6fd','#0ea5e9','#075985'],['#fbcfe8','#db2777','#831843']];for(let x=40;x<w;x+=150+r()*140){const h=40+r()*50,c=pal[Math.floor(r()*3)];twice(b,w,x,X=>drawCrystal(b,X,GY+6,h,c));}for(let x=0;x<w;x+=60+r()*60){const rad=14+r()*10;twice(b,w,x,X=>{b.fillStyle='#46a83a';b.beginPath();b.arc(X,GY+4,rad,Math.PI,0);b.fill();});}});
    }else if(wk==='cave'){
      far=mk(LW,(b,w)=>{const r=seeded(13);b.fillStyle='#2e1d48';b.beginPath();b.moveTo(0,-yOff);for(let x=0;x<=w;x+=40)b.lineTo(x,-yOff+40+r()*60+(x%160<40?90:0));b.lineTo(w,-yOff);b.fill();b.fillStyle='#3a2556';b.beginPath();b.moveTo(0,GY);for(let x=0;x<=w;x+=60)b.lineTo(x,GY-80-r()*140);b.lineTo(w,GY);b.fill();b.fillStyle='rgba(255,120,40,.25)';for(let x=200;x<w;x+=520)twice(b,w,x,X=>{const g=b.createRadialGradient(X,GY-60,10,X,GY-60,160);g.addColorStop(0,'rgba(255,140,40,.45)');g.addColorStop(1,'rgba(255,140,40,0)');b.fillStyle=g;b.fillRect(X-160,GY-220,320,220);});});
      mid=mk(LW,(b,w)=>{const r=seeded(17);b.fillStyle='#24163a';for(let x=0;x<w;x+=50+r()*60){const h=40+r()*110;twice(b,w,x,X=>{b.beginPath();b.moveTo(X-18,-yOff);b.lineTo(X,-yOff+h+60);b.lineTo(X+18,-yOff);b.fill();});}const pal=[['#f0abfc','#c026d3','#701a75'],['#c4b5fd','#7c3aed','#3b0764']];for(let x=80;x<w;x+=230+r()*160){const h=60+r()*70,c=pal[Math.floor(r()*2)];twice(b,w,x,X=>{const g=b.createRadialGradient(X,GY-h/2,5,X,GY-h/2,h);g.addColorStop(0,'rgba(216,140,255,.45)');g.addColorStop(1,'rgba(216,140,255,0)');b.fillStyle=g;b.fillRect(X-h,GY-h*1.5,h*2,h*1.5);drawCrystal(b,X,GY-10,h,c);});}});
      near=mk(LW,(b,w)=>{const r=seeded(19);b.fillStyle='#1a1028';for(let x=0;x<w;x+=90+r()*90){const h=20+r()*40;twice(b,w,x,X=>{b.beginPath();b.moveTo(X-16,GY+6);b.lineTo(X,GY+6-h);b.lineTo(X+16,GY+6);b.fill();});}});
    }else{
      far=mk(LW,(b,w)=>{const r=seeded(3);for(let i=0;i<10;i++){const x=r()*w,y=-yOff*.3+40+r()*260,s=.6+r()*1;twice(b,w,x,X=>cloud(b,X,y,s));}for(let x=300;x<w;x+=700)twice(b,w,x,X=>{const y=-yOff*.3+110;b.fillStyle='#f87171';b.beginPath();b.arc(X,y,34,Math.PI,0);b.quadraticCurveTo(X+34,y+30,X+8,y+50);b.lineTo(X-8,y+50);b.quadraticCurveTo(X-34,y+30,X-34,y);b.fill();b.fillStyle='#fde047';b.fillRect(X-4,y-34,8,84);b.fillStyle='#92400e';rr(b,X-10,y+60,20,14,3);b.fill();b.strokeStyle='#92400e';b.lineWidth=1.5;b.beginPath();b.moveTo(X-8,y+50);b.lineTo(X-8,y+60);b.moveTo(X+8,y+50);b.lineTo(X+8,y+60);b.stroke();});});
      mid=mk(LW,(b,w)=>{const r=seeded(29);for(let x=60;x<w;x+=330+r()*120){const iw=120+r()*80,y=GY-140-r()*120;twice(b,w,x,X=>{drawIsland(b,X,y,iw);b.fillStyle='rgba(190,235,255,.85)';b.strokeStyle='#5aa9d6';b.lineWidth=2;for(let k=0;k<3;k++){const th=40+k*22;rr(b,X+iw*.3+k*16,y-th,14,th,6);b.fill();b.stroke();}});}});
      near=mk(LW,(b,w)=>{const r=seeded(37);for(let i=0;i<14;i++){const x=r()*w;twice(b,w,x,X=>cloud(b,X,GY+60+r()*40,1.2+r(),'#ffffff'));}b.strokeStyle='rgba(255,255,255,.75)';b.lineWidth=2;for(let i=0;i<18;i++){const x=r()*w,y=GY-60-r()*300,rad=5+r()*10;twice(b,w,x,X=>{b.beginPath();b.arc(X,y,rad,0,Math.PI*2);b.stroke();});}});
    }
    return {sky,far,mid,near};}
  function drawLayer(l,f){const off=((cam*f)%l.w+l.w)%l.w;const px=sc*dpr;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(l.c,-off*px,0);ctx.drawImage(l.c,(l.w-off)*px,0);if((2*l.w-off)<vw)ctx.drawImage(l.c,(2*l.w-off)*px,0);ctx.restore();}

  function start(i){mi=Math.max(0,Math.min(MISSIONS.length-1,i));L=MISSIONS[mi];hearts=3;score=0;inv={};Object.keys(L.goal).forEach(k=>inv[k]=0);
    atoms=L.atoms.map(([s,x,y])=>({s,x,y,got:false}));coins=L.coins.map(([x,y])=>({x,y,got:false}));enemies=L.enemies.map(([x,a,b])=>({x,y:GY,a,b,dir:1,dead:0}));springs=L.springs.map(([x,y])=>({x,y:y||GY,comp:0}));flags=L.flags.map(x=>({x,on:false}));
    checkpoint={x:90,y:GY};p={x:90,y:GY-200,vx:0,vy:0,on:false,face:1,pose:'idle',inv:0,coy:0};cam=0;react=null;quiz=null;res=null;msg=null;particles=[];state='intro';if(W>1&&lastWorld!==L.world){layers=buildLayers();}lastWorld=L.world;}
  function say(text,color,dur=2.2){msg={text,color:color||'#173b8f',t:dur};}
  function hurt(respawn){if(p.inv>0&&!respawn)return;hearts--;hooks.onSound?.(respawn&&TH[L.world].hz?'splash':'hurt');shakeT=.35;p.inv=1.4;if(hearts<=0){state='failed';res={stars:0};hooks.onSound?.('fail');window.ChemiSFX?.music(null);buttonsReset();return;}if(respawn){p.x=checkpoint.x;p.y=checkpoint.y-160;p.vx=0;p.vy=0;say(TH[L.world].hz?'Aduh! Kembali ke checkpoint':'Jatuh dari pulau! Kembali ke checkpoint','#b91c1c');}else{p.vy=-560;p.vx=-p.face*260;p.knock=.25;}}
  let shakeT=0;
  function solidTop(x,prevY,y){// tanah
    let best=null;for(const [a,b] of L.ground){if(x>=a-2&&x<=b+2&&prevY<=GY+1&&y>=GY)best=GY;}
    for(const [px,py,w] of L.plats){if(x>=px-4&&x<=px+w+4&&prevY<=py+1&&y>=py&&(best===null||py<best))best=py;}
    return best;}
  function onGroundAt(x,y){for(const [a,b] of L.ground)if(Math.abs(y-GY)<1.5&&x>=a-2&&x<=b+2)return true;for(const [px,py,w] of L.plats)if(Math.abs(y-py)<1.5&&x>=px-4&&x<=px+w+4)return true;return false;}
  function inGap(x){return !L.ground.some(([a,b])=>x>=a&&x<=b);}
  function acidAt(x){return L.acid.some(([a,b])=>x>a&&x<b);}
  function need(){return Object.keys(L.goal).filter(k=>inv[k]<L.goal[k]).map(k=>(L.goal[k]-inv[k])+' '+k);}

  function step(dt){time+=dt;blinkT-=dt;if(blinkT<-.12)blinkT=2+Math.random()*3;if(msg){msg.t-=dt;if(msg.t<=0)msg=null;}if(shakeT>0)shakeT-=dt;
    particles=particles.filter(q=>(q.life-=dt)>0);particles.forEach(q=>{q.vy+=(q.g??600)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=dt*4;});
    springs.forEach(s=>s.comp=Math.max(0,s.comp-dt*4));enemies.forEach(e=>{if(e.dead>0){e.dead+=dt;return;}e.x+=e.dir*70*dt;if(e.x<e.a){e.x=e.a;e.dir=1;}if(e.x>e.b){e.x=e.b;e.dir=-1;}});
    if(state==='reactor'){react.t+=dt;if(react.t>2.4&&!quiz){quiz={q:hooks.getQuestion?.(L.topic)||{q:'Atom tidak dapat diciptakan atau dimusnahkan dalam reaksi. Ini adalah hukum…',o:['Lavoisier','Proust','Dalton','Gay-Lussac'],a:0,e:'Hukum kekekalan massa (Lavoisier).'},picked:null};state='quiz';hooks.onQuiz?.(quiz.q,answerQuiz);buttonsReset();}}
    if(state!=='play'){p.pose=state==='reactor'||(state==='result'&&res?.stars>0)?'celebrate':state==='failed'?'hurt':'idle';return;}
    if(p.inv>0)p.inv-=dt;if(p.knock>0)p.knock-=dt;
    const dir=(keys.r?1:0)-(keys.l?1:0);if(!(p.knock>0)){p.vx=dir*RUN_V;if(dir)p.face=dir;}
    if(p.on)p.coy=.1;else p.coy-=dt;
    if(keys.jump&&p.coy>0){p.vy=-JUMP_V;p.on=false;p.coy=0;keys.jump=false;hooks.onSound?.('jump');}
    if(!keys.jumpHeld&&p.vy<-350)p.vy=-350;// lompat pendek bila tombol dilepas
    const px=p.x,py=p.y;p.vy=Math.min(1500,p.vy+G*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.x=Math.max(20,Math.min(L.width-20,p.x));
    if(p.on&&!onGroundAt(p.x,py))p.on=false;
    if(p.vy>=0){const top=solidTop(p.x,py,p.y);if(top!==null){p.y=top;p.vy=0;if(!p.on){for(let i=0;i<5;i++)particles.push({x:p.x,y:p.y,vx:(Math.random()-.5)*150,vy:-Math.random()*90,life:.4,max:.4,kind:'dust',r:4+Math.random()*3,rot:0,g:200});}p.on=true;}}
    else p.on=false;
    // pegas
    for(const s of springs){if(p.vy>=0&&Math.abs(p.x-s.x)<28&&p.y>=s.y-30&&py<=s.y-24){p.y=s.y-30;p.vy=-1480;p.on=false;s.comp=1;hooks.onSound?.('spring');}}
    // jatuh ke asam / lubang
    if(TH[L.world].hz&&p.y>GY+14&&inGap(p.x)&&acidAt(p.x)){for(let i=0;i<14;i++)particles.push({x:p.x,y:GY+20,vx:(Math.random()-.5)*260,vy:-Math.random()*380,life:.7,max:.7,kind:'drop',r:5,rot:0,g:900,color:'#9cff3a'});hurt(true);}
    else if(p.y>vh+120)hurt(true);
    // musuh
    for(const e of enemies){if(e.dead)continue;if(Math.abs(p.x-e.x)<34&&p.y>e.y-40&&p.y-PH<e.y){if(p.vy>0&&py<=e.y-26){e.dead=.001;p.vy=-650;score+=20;hooks.onSound?.('stomp');for(let i=0;i<10;i++)particles.push({x:e.x,y:e.y-14,vx:(Math.random()-.5)*260,vy:-Math.random()*260,life:.6,max:.6,kind:'drop',r:4,rot:0,g:700,color:'#9be33b'});say('+20 Slime dikalahkan!','#15803d',1.2);}else hurt(false);}}
    // atom
    for(const a of atoms){if(a.got)continue;if(Math.abs(p.x-a.x)<34&&Math.abs((p.y-PH/2)-a.y)<60){a.got=true;if(L.goal[a.s]&&inv[a.s]<L.goal[a.s]){inv[a.s]++;score+=25;hooks.onSound?.('atom');sparkle(a.x,a.y,ATOM[a.s][0]);const n=need();say(n.length?`Atom ${a.s} didapat! Butuh lagi: ${n.join(', ')}`:`Lengkap! Bawa ke reaktor ➜`,'#15803d');}else{score=Math.max(0,score-10);hooks.onSound?.('bad');say(L.goal[a.s]?`Atom ${a.s} sudah cukup (−10)`:`${subs(L.product)} tidak butuh atom ${a.s} (−10)`,'#b45309');for(let i=0;i<8;i++)particles.push({x:a.x,y:a.y,vx:(Math.random()-.5)*200,vy:-Math.random()*200,life:.5,max:.5,kind:'dust',r:5,rot:0,g:300});}}}
    for(const c of coins){if(!c.got&&Math.abs(p.x-c.x)<30&&Math.abs((p.y-PH/2)-c.y)<55){c.got=true;score+=10;hooks.onSound?.('coin');sparkle(c.x,c.y,'#ffd23f',6);}}
    for(const f of flags){if(!f.on&&p.x>f.x-10&&Math.abs(p.y-GY)<2){f.on=true;checkpoint={x:f.x+30,y:GY};say('Checkpoint!','#15803d',1.4);hooks.onSound?.('checkpoint');}}
    // reaktor
    if(p.x>L.reactor-120&&p.x<L.reactor+120&&p.on){const n=need();if(!n.length){state='reactor';react={t:0};p.vx=0;hooks.onSound?.('reactor');}else if(!msg||msg.text.indexOf('Butuh')!==0)say('Butuh: '+n.join(', ')+'. Cari lagi!','#b45309',1.6);}
    if(p.on&&Math.abs(p.vx)>1)p.pose='run';else if(!p.on)p.pose=p.vy<0?'jump':'fall';else p.pose='idle';if(p.knock>0)p.pose='hurt';
    cam+=(Math.max(0,Math.min(L.width-vw,p.x-vw*.4))-cam)*Math.min(1,dt*8);}
  function sparkle(x,y,color,n=16){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=100+Math.random()*220;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,life:.8,max:.8,kind:'star',r:5+Math.random()*6,rot:Math.random()*3,g:400,color:i%2?color:'#fff7b0'});}}
  function answerQuiz(i){if(state!=='quiz'||quiz.picked!==null)return;quiz.picked=i;const ok=i===quiz.q.a;hooks.onAnswer?.(quiz.q,ok);hooks.onSound?.(ok?'correct':'wrong');if(ok)score+=50;const stars=1+(ok?1:0)+(hearts===3?1:0);res={stars,ok};setTimeout(()=>{if(state!=='quiz')return;state='result';buttonsReset();hooks.onSound?.('win');hooks.onMissionDone?.({id:mi,stars,score,quizOk:ok,hearts});},1300);}
  api.answer=answerQuiz;
  function buttonsReset(){buttons=[];}

  /* ---------- Gambar ---------- */
  function drawWorld(){const x0=cam-40,x1=cam+vw+40;
    // asam di celah
    const T=TH[L.world];if(T.hz)for(const [a,b] of L.acid){if(b<x0||a>x1)continue;const g=ctx.createLinearGradient(0,GY+10,0,vh+10);g.addColorStop(0,T.hz[0]);g.addColorStop(1,T.hz[1]);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a,vh+20);ctx.lineTo(a,GY+22);for(let x=a;x<=b;x+=12)ctx.lineTo(x,GY+22+Math.sin(time*4+x*.08)*3);ctx.lineTo(b,vh+20);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';for(let k=0;k<4;k++){const bx=a+((k*53+time*20)%(b-a)),by=GY+30+((time*40+k*17)%30);ctx.beginPath();ctx.arc(bx,by,3+k%2*2,0,Math.PI*2);ctx.fill();}
      ctx.font=`800 13px ${FONT}`;ctx.fillStyle=T.hz[3];ctx.textAlign='center';ctx.fillText(T.hz[2],(a+b)/2,GY+52);}
    // tanah
    L.ground.forEach(([a,b],i)=>{if(b<x0||a>x1)return;if(T.ground==='grass')drawDirt(ctx,a,GY,b-a,vh-GY+40,seeded(i+5),true,true);else drawBlocks(ctx,a,GY,b-a,vh-GY+40,STONE[T.ground]);});
    // platform
    L.plats.forEach(([x,y,w,t],i)=>{if(x+w<x0||x>x1)return;if(t==='grass'){if(T.ground==='grass')drawDirt(ctx,x,y,w,46,seeded(i+50),true,true);else drawBlocks(ctx,x,y,w,40,STONE[T.ground]);}else{ctx.fillStyle='#b97a45';ctx.strokeStyle='#5a3314';ctx.lineWidth=2.5;rr(ctx,x,y,w,22,6);ctx.fill();ctx.stroke();ctx.strokeStyle='#7a4723';ctx.lineWidth=1.3;for(let k=x+30;k<x+w-10;k+=34){ctx.beginPath();ctx.moveTo(k,y+3);ctx.lineTo(k,y+19);ctx.stroke();}ctx.fillStyle='#d49a60';rr(ctx,x+4,y+3,w-8,5,3);ctx.fill();ctx.fillStyle='#6b3d17';for(const bx of [x+10,x+w-14]){ctx.beginPath();ctx.arc(bx,y+11,2.2,0,Math.PI*2);ctx.fill();}}});
    // reaktor
    const fill=state==='reactor'?Math.min(1,react.t/2):state==='quiz'||state==='result'?1:.25;drawReactor(ctx,L.reactor,GY,time,fill,L.product,state==='reactor'||state==='quiz'||state==='result'?1:0);
    ctx.font=`800 14px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#173b8f';
    flags.forEach(f=>drawFlag(ctx,f.x,GY,f.on,time));springs.forEach(s=>drawSpring(ctx,s.x,s.y,s.comp));
    coins.forEach(c=>{if(!c.got&&c.x>x0&&c.x<x1)drawCoin(ctx,c.x,c.y+Math.sin(time*3+c.x)*4,16,time*2+c.x);});
    atoms.forEach(a=>{if(!a.got&&a.x>x0&&a.x<x1){drawAtom(ctx,a.x,a.y,20,a.s,time);if(!L.goal[a.s]){ctx.font=`800 11px ${FONT}`;ctx.fillStyle='rgba(120,40,0,.0)';}}});
    enemies.forEach(e=>{if(e.dead>.5||e.x<x0||e.x>x1)return;ctx.globalAlpha=e.dead?1-e.dead*2:1;drawSlime(ctx,e.x,e.y,time,!!e.dead,T.slime);ctx.globalAlpha=1;});
    // atom terbang ke reaktor
    if(state==='reactor'){const list=Object.entries(L.goal).flatMap(([k,n])=>Array(n).fill(k));list.forEach((s,i)=>{const u=Math.max(0,Math.min(1,(react.t-i*.18)/1.1));if(u<=0||u>=1)return;const sx=p.x,sy=p.y-PH-20,ex=L.reactor,ey=GY-300;const x=sx+(ex-sx)*u,y=sy+(ey-sy)*u-Math.sin(u*Math.PI)*120;drawAtom(ctx,x,y,16,s,time);});if(react.t>1.6)drawMolecule(ctx,L.reactor,GY-400,L.product,Math.min(1,(react.t-1.6)*2));}
    if(state==='quiz'||state==='result')drawMolecule(ctx,L.reactor,GY-400,L.product,1);
    // pemain
    if(!(p.inv>0&&Math.floor(time*16)%2&&state==='play')){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(0,0,22,6,0,0,Math.PI*2);ctx.fill();ctx.scale(p.face*1.1,1.1);if(p.pose==='celebrate')ctx.translate(0,-Math.abs(Math.sin(time*9))*8);drawMonkey(ctx,p.pose,time,blinkT<0&&p.pose==='idle');ctx.restore();}
    for(const q of particles){const a=Math.max(0,q.life/q.max);ctx.globalAlpha=a;if(q.kind==='star')star(ctx,q.x,q.y,q.r,q.rot,q.color);else if(q.kind==='drop'){ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle='#e9dcc5';ctx.beginPath();ctx.arc(q.x,q.y,q.r*(1.5-a*.5),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}}

  function btn(label,x,y,w,h,color,action){const c=color==='blue'?['#4f9cff','#2f6fd6','#1c4f9c']:color==='green'?['#4ade80','#16a34a','#166534']:['#ffd84a','#ffab1a','#a85b00'];ctx.fillStyle=c[2];rr(ctx,x,y+4,w,h,h/2);ctx.fill();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.strokeStyle=c[2];ctx.lineWidth=3;rr(ctx,x,y,w,h,h/2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff55';rr(ctx,x+10,y+5,w-20,h*.25,6);ctx.fill();ctx.font=`900 ${Math.min(22,h*.42)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle=c[2];ctx.strokeText(label,x+w/2,y+h/2+1);ctx.fillStyle='#fff';ctx.fillText(label,x+w/2,y+h/2+1);buttons.push({x,y,w,h,action});}
  function card(x,y,w,h){ctx.fillStyle='#1d4ea8';rr(ctx,x,y+6,w,h,26);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#2f6fd6';ctx.lineWidth=5;rr(ctx,x,y,w,h,26);ctx.fill();ctx.stroke();}
  function text(t,x,y,size,color,align='center',weight=800){ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
  function para(t,x,y,maxW,size,color,maxLines=4){const f=fitLines(ctx,t,maxW,maxLines,[size,size-2,size-4],'700',FONT);const lh=f.size*1.3;f.lines.forEach((ln,k)=>text(ln,x,y+k*lh,f.size,color,'center',700));return f.lines.length*lh;}

  function drawHUD(){const pad=16;buttons=[];
    const ax=pad+32,ay=pad+32;ctx.fillStyle='#fff6e8';ctx.strokeStyle='#c8955b';ctx.lineWidth=3;rr(ctx,ax,ay-21,142,42,21);ctx.fill();ctx.stroke();for(let k=0;k<3;k++)drawHeart(ctx,ax+46+k*32,ay+2,1.2,k<hearts);
    ctx.save();ctx.beginPath();ctx.arc(ax,ay,32,0,Math.PI*2);const ag=ctx.createLinearGradient(0,ay-32,0,ay+32);ag.addColorStop(0,'#7cc9ff');ag.addColorStop(1,'#3a8ee6');ctx.fillStyle=ag;ctx.fill();ctx.clip();ctx.translate(ax,ay+46);ctx.scale(.6,.6);drawMonkey(ctx,'idle',time,blinkT<0);ctx.restore();ctx.beginPath();ctx.arc(ax,ay,32,0,Math.PI*2);ctx.strokeStyle='#2c5fa8';ctx.lineWidth=4;ctx.stroke();
    // kanan
    const pb={x:vw-pad-50,y:pad};ctx.fillStyle='#2f7fe6';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(pb.x+25,pb.y+25,24,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';rr(ctx,pb.x+16,pb.y+14,6,22,2);ctx.fill();rr(ctx,pb.x+28,pb.y+14,6,22,2);ctx.fill();buttons.push({x:pb.x,y:pb.y,w:50,h:50,action:'pause'});
    let hx=pb.x-8;const pill=(t,y)=>{ctx.font=`900 18px ${FONT}`;const w=ctx.measureText(t).width+26;hx-=w;const x=hx;hx-=6;ctx.fillStyle='#b3703b';ctx.strokeStyle='#6b3d17';ctx.lineWidth=3;rr(ctx,x,y,w,32,12);ctx.fill();ctx.stroke();ctx.fillStyle='#c98550';rr(ctx,x+4,y+3,w-8,9,5);ctx.fill();ctx.font=`900 18px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#5a3010';ctx.strokeText(t,x+w/2,y+17);ctx.fillStyle='#fff';ctx.fillText(t,x+w/2,y+17);return x;};
    pill('Dunia '+(mi+1)+'/'+MISSIONS.length,pad+9);const sx=pill('Skor '+score,pad+9);
    // banner tujuan
    const left=ax+142+14,right=sx-14;let bw=Math.min(560,right-left),bx=left+(right-left-bw)/2,by=pad+2;if(bw<300){bx=pad;bw=vw-pad*2;by=pad+72;}
    ctx.fillStyle='#1d4ea8';rr(ctx,bx,by+4,bw,58,26);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#2f6fd6';ctx.lineWidth=4;rr(ctx,bx,by,bw,58,26);ctx.fill();ctx.stroke();
    text(L.law+' · buat '+subs(L.product),bx+18,by+19,15,'#4b6aa8','left',800);
    let gx=bx+18;const gy=by+40;for(const [k,n] of Object.entries(L.goal)){drawAtom(ctx,gx+11,gy-2,11,k,0);const done=inv[k]>=n;text(inv[k]+'/'+n,gx+28,gy,17,done?'#15803d':'#173b8f','left',900);gx+=78;}
    {const ht=need().length?'Kumpulkan atom ➜ bawa ke reaktor':'Lengkap! Ke reaktor ➜';ctx.font=`800 13px ${FONT}`;if(gx+8<bx+bw-16-ctx.measureText(ht).width)text(ht,bx+bw-16,by+40,13,need().length?'#6b85b8':'#15803d','right',800);}
    // progres level
    const pw=Math.min(260,vw*.3),px=vw/2-pw/2,py=vh-18;ctx.fillStyle='rgba(0,0,0,.25)';rr(ctx,px,py-5,pw,10,5);ctx.fill();ctx.fillStyle='#ffd23f';rr(ctx,px,py-5,pw*Math.min(1,p.x/L.reactor),10,5);ctx.fill();drawFlask(ctx,px+pw+12,py,.7,'#29a8ff');
    if(msg){ctx.font=`900 18px ${FONT}`;const mw=Math.min(vw-40,ctx.measureText(msg.text).width+40),mx=vw/2-mw/2,my=by+(bw<300?70:76);ctx.globalAlpha=Math.min(1,msg.t*3);ctx.fillStyle=msg.color;rr(ctx,mx,my,mw,38,19);ctx.fill();text(msg.text,vw/2,my+20,17,'#fff','center',900);ctx.globalAlpha=1;}
    if(touch&&state==='play'){const y=vh-56;const tb=(x,l,id)=>{ctx.fillStyle='#2f7fe6cc';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,32,0,Math.PI*2);ctx.fill();ctx.stroke();text(l,x,y+1,26,'#fff','center',900);buttons.push({x:x-36,y:y-36,w:72,h:72,action:'t:'+id});};tb(50,'◀','l');tb(124,'▶','r');tb(vw-56,'⤒','jump');}
    else if(state==='play'&&time<10){ctx.font=`700 14px ${FONT}`;ctx.textAlign='left';ctx.lineWidth=4;ctx.strokeStyle='rgba(60,30,10,.7)';const ht='← → / A D jalan · Spasi lompat (tahan = lebih tinggi) · injak slime!';ctx.strokeText(ht,16,vh-40);ctx.fillStyle='#fff';ctx.fillText(ht,16,vh-40);}}
  const drawFlask=ART.drawFlask;

  function drawOverlay(){
    if(state==='intro'){ctx.fillStyle='rgba(15,42,80,.45)';ctx.fillRect(0,0,vw,vh);const w=Math.min(560,vw-40),h=300,x=vw/2-w/2,y=vh/2-h/2;card(x,y,w,h);text('DUNIA '+(mi+1)+' · '+L.law.toUpperCase()+' · '+L.place.toUpperCase(),vw/2,y+38,15,TH[L.world].color==='#f5b301'?'#b07800':TH[L.world].color);text('Buat '+subs(L.product)+'!',vw/2,y+78,32,'#173b8f','center',900);para(L.intro,vw/2,y+122,w-60,18,'#334e7d',3);let gx=vw/2-Object.keys(L.goal).length*44+44;for(const [k,n] of Object.entries(L.goal)){drawAtom(ctx,gx,y+200,20,k,time);text('×'+n,gx+34,y+202,22,'#173b8f','left',900);gx+=88;}btn('Mulai! ▶',vw/2-110,y+h-66,220,54,'yellow','go');}
    if(state==='quiz'){ctx.fillStyle='rgba(15,42,80,.5)';ctx.fillRect(0,0,vw,vh);const w=Math.min(720,vw-30),x=vw/2-w/2;const q=quiz.q;ctx.font=`800 20px ${FONT}`;const narrowQ=vw<700;const f=fitLines(ctx,q.q,w-60,narrowQ?7:6,narrowQ?[22,20,18,16,15,14]:[22,20,18,16,15,14],'800',FONT);const qh=f.lines.length*f.size*1.3;const oh=56,gap=10,cols=narrowQ?1:2,rows=Math.ceil(4/cols);const h=90+qh+rows*(oh+gap)+30;const y=Math.max(10,vh/2-h/2);card(x,y,w,h);
      text('🔬 Kunci reaktor: jawab soal ini!',vw/2,y+28,15,'#4b6aa8');f.lines.forEach((ln,k)=>text(ln,vw/2,y+64+k*f.size*1.3,f.size,'#173b8f','center',800));
      const ow=(w-40-(cols-1)*gap)/cols;q.o.forEach((o,i)=>{const cx=x+20+(i%cols)*(ow+gap),cy=y+80+qh+Math.floor(i/cols)*(oh+gap);let fillc='#eef5ff',st='#9cc0f5';if(quiz.picked!==null){if(i===q.a){fillc='#dcfce7';st='#16a34a';}else if(i===quiz.picked){fillc='#ffe4e6';st='#e11d48';}}ctx.fillStyle=fillc;ctx.strokeStyle=st;ctx.lineWidth=3;rr(ctx,cx,cy,ow,oh,16);ctx.fill();ctx.stroke();ctx.fillStyle='#2f6fd6';rr(ctx,cx+10,cy+11,34,34,10);ctx.fill();text('ABCD'[i],cx+27,cy+29,18,'#fff','center',900);const of=fitLines(ctx,o,ow-66,2,[17,15,13],'800',FONT);of.lines.forEach((ln,k)=>text(ln,cx+56,cy+oh/2-(of.lines.length-1)*of.size*.6+k*of.size*1.2,of.size,'#173b8f','left',800));if(quiz.picked===null)buttons.push({x:cx,y:cy,w:ow,h:oh,action:'q:'+i});});
      if(quiz.picked!==null){text(quiz.picked===q.a?'Benar! Reaktor menyala ✓':'Belum tepat. '+'Jawaban: '+'ABCD'[q.a],vw/2,y+h-18,16,quiz.picked===q.a?'#15803d':'#b91c1c','center',900);}}
    if(state==='result'||state==='failed'){ctx.fillStyle='rgba(15,42,80,.5)';ctx.fillRect(0,0,vw,vh);const w=Math.min(560,vw-40),h=state==='failed'?260:330,x=vw/2-w/2,y=vh/2-h/2;card(x,y,w,h);
      if(state==='failed'){text('Misi gagal',vw/2,y+52,32,'#b91c1c','center',900);para('Hati habis! Coba lagi, hati-hati dengan asam, lubang, dan slime. Injak slime dari atas untuk mengalahkannya.',vw/2,y+100,w-60,17,'#334e7d',3);btn('Coba lagi ↻',vw/2-110,y+h-74,220,54,'yellow','retry');}
      else{text('DUNIA '+(mi+1)+' SELESAI!',vw/2,y+40,26,'#15803d','center',900);for(let k=0;k<3;k++)star5(ctx,vw/2-70+k*70,y+92,k<res.stars?30:26,k<res.stars?'#ffcc22':'#d6dbe4');text('Skor '+score,vw/2,y+140,20,'#173b8f','center',900);para(L.fact,vw/2,y+175,w-60,16,'#334e7d',3);
        if(mi<MISSIONS.length-1){btn('Dunia berikutnya ▶',vw/2+8,y+h-70,Math.min(240,w/2-24),52,'yellow','next');btn('Ulangi ↻',vw/2-8-Math.min(200,w/2-24),y+h-70,Math.min(200,w/2-24),52,'blue','retry');}else{const bw=Math.min(240,w/2-24);btn('Selesai 🏆',vw/2+8,y+h-70,bw,52,'green','done');btn('Ulangi ↻',vw/2-8-Math.min(200,w/2-24),y+h-70,Math.min(200,w/2-24),52,'blue','retry');}}}
    if(api.paused){ctx.fillStyle='rgba(15,42,80,.55)';ctx.fillRect(0,0,vw,vh);const w=300,h=150,x=vw/2-w/2,y=vh/2-h/2;card(x,y,w,h);text('Jeda',vw/2,y+52,32,'#173b8f','center',900);text('Klik di mana saja untuk lanjut',vw/2,y+100,16,'#4b6aa8','center',700);}}

  function frame(now){if(!visible)return;raf=requestAnimationFrame(frame);{const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)layout();}
    let dt=Math.min(.1,(now-(last||now))/1000);last=now;if(!api.paused&&L){while(dt>0){const h=Math.min(.02,dt);step(h);dt-=h;}}
    if(!L)return;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(layers.sky,0,0);ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);
    drawLayer(layers.far,.2);drawLayer(layers.mid,.42);drawLayer(layers.near,.7);
    ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);ctx.save();let sx=0,sy=0;if(shakeT>0){sx=(Math.random()-.5)*10;sy=(Math.random()-.5)*10;}ctx.translate(-cam+sx,yOff+sy);drawWorld();ctx.restore();
    drawHUD();drawOverlay();}

  function toWorld(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc};}
  function act(a){if(a==='pause'){api.paused=true;hooks.onSound?.('pause');window.ChemiSFX?.music(null);return;}if(a==='go'){state='play';hooks.onSound?.('start');return;}if(a==='retry'){hooks.onRetry?.(mi);start(mi);return;}if(a==='next'){hooks.onNextMission?.(mi+1);return;}if(a==='done'){hooks.onAllDone?.();return;}if(a.startsWith('q:'))answerQuiz(+a.slice(2));}
  cv.addEventListener('pointerdown',e=>{if(!visible)return;cv.focus({preventScroll:true});if(api.paused){api.paused=false;window.ChemiSFX?.music(L?.world);return;}const pt=toWorld(e);for(const b of [...buttons].reverse()){if(pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h){if(b.action.startsWith('t:')){const id=b.action.slice(2);if(id==='jump'){keys.jump=true;keys.jumpHeld=true;const up=()=>{keys.jumpHeld=false;window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);}else{keys[id]=true;const up=()=>{keys[id]=false;window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);}e.preventDefault();}else act(b.action);return;}}});
  function onKey(e,down){if(!visible)return;const tag=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag))return;const k=e.key.toLowerCase();
    if(k==='arrowleft'||k==='a'){keys.l=down;e.preventDefault();}else if(k==='arrowright'||k==='d'){keys.r=down;e.preventDefault();}
    else if(k===' '||k==='arrowup'||k==='w'){if(down&&!e.repeat){keys.jump=true;}keys.jumpHeld=down;e.preventDefault();if(down&&state==='intro')act('go');}
    else if(down&&k==='enter'){if(state==='intro')act('go');else if(state==='result')act(mi<MISSIONS.length-1?'next':'done');else if(state==='failed')act('retry');}
    else if(down&&/^[1-4]$/.test(k)&&state==='quiz')answerQuiz(+k-1);
    else if(down&&(k==='p'||k==='escape')&&state==='play'){api.paused=!api.paused;hooks.onSound?.('pause');window.ChemiSFX?.music(api.paused?null:L.world);}}
  const kd=e=>onKey(e,true),ku=e=>onKey(e,false);
  api.show=()=>{if(visible)return;visible=true;cv.style.display='block';layout();last=0;raf=requestAnimationFrame(frame);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);};
  api.hide=()=>{if(visible)window.ChemiSFX?.music(null);visible=false;cv.style.display='none';cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);api.paused=false;keys.l=keys.r=keys.jump=keys.jumpHeld=false;};
  api.start=i=>{api.show();start(i);window.ChemiSFX?.music(L.world);};
  api._warp=(x,all)=>{p.x=x;p.y=GY-120;p.vy=0;cam=Math.max(0,Math.min(L.width-vw,x-vw*.4));if(all)Object.keys(L.goal).forEach(k=>inv[k]=L.goal[k]);};api.state=()=>({state,mi,hearts,score,inv:{...inv},x:p?.x});
  cv.style.display='none';return api;};
})();
