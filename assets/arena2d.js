/* Atom Arena — MOBA 2D tampak atas untuk ChemiGo. Peta 3 jalur, menara, pasukan atom, 4 Kuil Hukum.
   API: const A = ChemiArena2D(stageEl, hooks); A.start(); A.hide(); A.paused
   hooks: onSound(kind), getQuestion(topic)->{q,o,a,e}, onFinish({score,stars,win,shrines,kills,towers}), onMenu() */
(function(){
'use strict';
const ART=window.ChemiArt;if(!ART)return;
const {drawMonkey,rr,fitLines,seeded,star,FONT}=ART;
const MW=2000,MH=1400;
const BLUE={x:210,y:1190},RED={x:1790,y:210};
const LANES=[[BLUE,{x:200,y:200},RED],[BLUE,RED],[BLUE,{x:1800,y:1200},RED]];
const RIVER=[[-20,30],[420,330],[760,560],[1000,700],[1240,840],[1580,1070],[2020,1370]];
const SHRINES=[{id:'lav',name:'Lavoisier',buff:'Kekekalan Massa',desc:'HP pulih + perisai',x:420,y:560,col:'#f5b301'},{id:'pro',name:'Proust',buff:'Perbandingan Tetap',desc:'Serangan +40%',x:1050,y:340,col:'#22c55e'},{id:'dal',name:'Dalton',buff:'Berganda',desc:'Serangan ganda',x:950,y:1060,col:'#a855f7'},{id:'gay',name:'Gay-Lussac',buff:'Volume Gas',desc:'Cepat + jangkauan',x:1580,y:800,col:'#38bdf8'}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segDist(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;let t=l?((p.x-a.x)*dx+(p.y-a.y)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
function pathLen(path){let L=0;for(let i=1;i<path.length;i++)L+=dist(path[i-1],path[i]);return L;}
function pointAt(path,f){let d=pathLen(path)*f;for(let i=1;i<path.length;i++){const s=dist(path[i-1],path[i]);if(d<=s){const t=d/s;return {x:path[i-1].x+(path[i].x-path[i-1].x)*t,y:path[i-1].y+(path[i].y-path[i-1].y)*t};}d-=s;}return {...path[path.length-1]};}
const HEROES={
 lav:{name:'Lavoisier',role:'Tank',desc:'Pertahanan massa',col:'#d08a3c',icon:'⚖',hp:950,dmg:30,range:140,spd:205,as:.8,stats:[5,2,2,2],skills:[['Palu Massa','Hantam tanah, damage area di sekitar',5],['Perisai Kekal','Perisai 300 — massa tidak hilang',10],['Hukum Kekekalan','Ledakan besar + pulihkan 30% HP',35]]},
 pro:{name:'Proust',role:'Mage',desc:'Serangan rasio',col:'#38bdf8',icon:'❄',hp:560,dmg:44,range:225,spd:220,as:.75,stats:[2,4,5,3],skills:[['Kristal Rasio','Tembakan kristal menembus 2 musuh',4],['Lompatan Kristal','Melompat cepat ke depan',8],['Badai Kristal','Badai es besar di sekitar',35]]},
 dal:{name:'Dalton',role:'Assassin',desc:'Serangan berganda',col:'#dc2626',icon:'⚔',hp:620,dmg:24,range:150,spd:250,as:.55,stats:[3,5,2,5],skills:[['Tebasan Berganda','Maju & tebas 2× (rasio 1 : 2)',5],['Langkah Bayangan','Dash menghindar',7],['Atom Tak Terbagi','Teleport ke musuh, 1 serangan besar',30]]},
 avo:{name:'Avogadro',role:'Support',desc:'Manipulasi gas',col:'#5eead4',icon:'🌀',hp:700,dmg:30,range:200,spd:225,as:.7,stats:[3,2,4,4],skills:[['Gelombang Gas','Gelombang lebar menembus 3 musuh',5],['Volume Sama','Pulihkan HP & pasukan, lebih cepat',10],['Bilangan Avogadro','Panggil 6 pasukan atom + pulihkan',40]]}};
const TEAM={blue:{c:'#3b82f6',d:'#1e3a8a',l:'#93c5fd'},red:{c:'#ef4444',d:'#7f1d1d',l:'#fca5a5'}};

let TREES=[];
function buildMap(flat){const c=document.createElement('canvas');c.width=MW;c.height=MH;const b=c.getContext('2d');const r=seeded(42);
 b.fillStyle='#3d8a3a';b.fillRect(0,0,MW,MH);for(let i=0;i<1400;i++){b.fillStyle=r()<.5?'rgba(255,255,255,.04)':'rgba(0,40,0,.07)';b.beginPath();b.arc(r()*MW,r()*MH,6+r()*26,0,Math.PI*2);b.fill();}
 // sungai
 const river=(w,col)=>{b.strokeStyle=col;b.lineWidth=w;b.lineCap='round';b.lineJoin='round';b.beginPath();RIVER.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.stroke();};river(150,'#2d6a4f');river(120,'#1e6091');river(80,'#2a7fb8');b.strokeStyle='rgba(255,255,255,.25)';b.lineWidth=2;for(let i=0;i<120;i++){const k=Math.floor(r()*(RIVER.length-1)),t=r(),[x1,y1]=RIVER[k],[x2,y2]=RIVER[k+1];const x=x1+(x2-x1)*t+(r()-.5)*70,y=y1+(y2-y1)*t+(r()-.5)*70;b.beginPath();b.moveTo(x-10,y);b.quadraticCurveTo(x,y-5,x+10,y);b.stroke();}
 // markas
 for(const [p,t] of [[BLUE,'blue'],[RED,'red']]){const g=b.createRadialGradient(p.x,p.y,40,p.x,p.y,290);g.addColorStop(0,t==='blue'?'#c7d2e0':'#e0c7c7');g.addColorStop(1,'rgba(150,140,120,0)');b.fillStyle=g;b.beginPath();b.arc(p.x,p.y,290,0,Math.PI*2);b.fill();b.fillStyle='#b9ac90';b.beginPath();b.arc(p.x,p.y,170,0,Math.PI*2);b.fill();b.strokeStyle='#8a7d62';b.lineWidth=6;b.stroke();b.strokeStyle=TEAM[t].c+'88';b.lineWidth=4;b.beginPath();b.arc(p.x,p.y,130,0,Math.PI*2);b.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;b.beginPath();b.moveTo(p.x+Math.cos(a)*60,p.y+Math.sin(a)*60);b.lineTo(p.x+Math.cos(a)*165,p.y+Math.sin(a)*165);b.strokeStyle='#a2967a';b.lineWidth=2;b.stroke();}}
 // jalur batu
 const lane=(w,col)=>{for(const L of LANES){b.strokeStyle=col;b.lineWidth=w;b.lineCap='round';b.lineJoin='round';b.beginPath();L.forEach((p,i)=>i?b.lineTo(p.x,p.y):b.moveTo(p.x,p.y));b.stroke();}};lane(120,'#7d6f55');lane(104,'#b9ac90');lane(80,'#c8bc9f');
 b.strokeStyle='rgba(120,105,80,.45)';b.lineWidth=2;for(const L of LANES){const len=pathLen(L);for(let d=0;d<len;d+=34){const p=pointAt(L,d/len),q=pointAt(L,Math.min(1,(d+1)/len));const ang=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2;b.beginPath();b.moveTo(p.x+Math.cos(ang)*40,p.y+Math.sin(ang)*40);b.lineTo(p.x-Math.cos(ang)*40,p.y-Math.sin(ang)*40);b.stroke();}}
 // kuil
 for(const s of SHRINES){b.fillStyle='#8f8670';b.beginPath();b.arc(s.x,s.y,92,0,Math.PI*2);b.fill();b.fillStyle='#b5aa8c';b.beginPath();b.arc(s.x,s.y,80,0,Math.PI*2);b.fill();b.strokeStyle=s.col;b.lineWidth=4;b.setLineDash([12,10]);b.beginPath();b.arc(s.x,s.y,66,0,Math.PI*2);b.stroke();b.setLineDash([]);}
 // pohon hutan
 const ok=p=>p.x>30&&p.y>30&&p.x<MW-30&&p.y<MH-30&&LANES.every(L=>{for(let i=1;i<L.length;i++)if(segDist(p,L[i-1],L[i])<105)return false;return true;})&&RIVER.every((q,i)=>i===0||segDist(p,{x:RIVER[i-1][0],y:RIVER[i-1][1]},{x:q[0],y:q[1]})>95)&&SHRINES.every(s=>dist(p,s)>150)&&dist(p,BLUE)>320&&dist(p,RED)>320;
 const trees=[];for(let i=0;i<2600&&trees.length<330;i++){const p={x:r()*MW,y:r()*MH};if(ok(p))trees.push({...p,s:22+r()*26,k:r()});}
 // tepi peta: hutan lebat
 for(let x=0;x<MW;x+=46){trees.push({x,y:10+r()*20,s:34,k:r()});trees.push({x,y:MH-10-r()*20,s:34,k:r()});}for(let y=0;y<MH;y+=46){trees.push({x:10+r()*20,y,s:34,k:r()});trees.push({x:MW-10-r()*20,y,s:34,k:r()});}
 TREES=trees;if(!flat){trees.sort((a,b)=>a.y-b.y);}for(const t of flat?[]:trees){b.fillStyle='rgba(0,0,0,.25)';b.beginPath();b.ellipse(t.x+6,t.y+t.s*.5,t.s*.9,t.s*.45,0,0,Math.PI*2);b.fill();}
 for(const t of flat?[]:trees){const g=b.createRadialGradient(t.x-t.s*.3,t.y-t.s*.4,t.s*.1,t.x,t.y,t.s*1.1);g.addColorStop(0,t.k<.3?'#7fcf5a':'#5fb04a');g.addColorStop(1,t.k<.3?'#2f7a2a':'#215e2a');b.fillStyle=g;for(const [dx,dy,f] of [[0,0,1],[-t.s*.5,t.s*.2,.7],[t.s*.5,t.s*.2,.7]]){b.beginPath();b.arc(t.x+dx,t.y+dy,t.s*f,0,Math.PI*2);b.fill();}}
 // batu & lentera
 for(let i=0;i<60;i++){const p={x:r()*MW,y:r()*MH};if(!ok(p))continue;b.fillStyle='#7c8288';b.beginPath();b.ellipse(p.x,p.y,14+r()*10,10+r()*6,r(),0,Math.PI*2);b.fill();b.fillStyle='#9aa1a8';b.beginPath();b.ellipse(p.x-3,p.y-3,8,5,0,0,Math.PI*2);b.fill();}
 return c;}


/* ---------- Renderer 3D isometrik (Three.js) ---------- */
function make3D(stage,before){const T=window.THREE;if(!T)return null;let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch(e){return null;}
 const gl=renderer.domElement;gl.className='cg-arena3d';stage.insertBefore(gl,before);renderer.outputColorSpace=T.SRGBColorSpace;
 const K=1/40;const scene=new T.Scene();scene.background=new T.Color('#8fd3f4');scene.fog=new T.Fog('#8fd3f4',40,90);
 const cam=new T.PerspectiveCamera(36,1,.1,220);scene.add(new T.HemisphereLight('#e8f6ff','#456b3a',1.15));const sun=new T.DirectionalLight('#fff1d6',1.5);sun.position.set(-20,40,25);scene.add(sun);
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,metalness:0,flatShading:true,...o});
 const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c);})();
 const glow=(col,size)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(size,size,1);return s;};
 const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c);})();
 const blob=(r)=>{const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.03;return m;};
 const G={sph:new T.SphereGeometry(1,20,14),ico:new T.IcosahedronGeometry(1,0),oct:new T.OctahedronGeometry(1,0),cyl:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,8),tor:new T.TorusGeometry(1,.06,6,32),ring:new T.RingGeometry(.92,1,48)};
 let built=false;const objs=new Map();let heroTex,heroCv,heroSprite,rangeRing;const projPool=[];const fxObjs=[];
 function build(mapCanvas){if(built)return;built=true;const tex=new T.CanvasTexture(mapCanvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const ground=new T.Mesh(new T.PlaneGeometry(MW*K,MH*K),new T.MeshStandardMaterial({map:tex,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.position.set(MW*K/2,0,MH*K/2);scene.add(ground);
  const cliff=new T.Mesh(new T.BoxGeometry(MW*K+.4,4,MH*K+.4),[M('#7a5230'),M('#7a5230'),M('#5fae46'),M('#5a3a20'),M('#7a5230'),M('#7a5230')]);cliff.position.set(MW*K/2,-2.01,MH*K/2);scene.add(cliff);
  const rock=new T.Mesh(new T.ConeGeometry(MW*K*.62,9,7),M('#6b4a2e'));rock.rotation.x=Math.PI;rock.position.set(MW*K/2,-8.5,MH*K/2);rock.scale.z=MH/MW;scene.add(rock);
  const sea=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({color:'#5ec2e8',roughness:.3,metalness:.1}));sea.rotation.x=-Math.PI/2;sea.position.set(MW*K/2,-6,MH*K/2);scene.add(sea);
  // pohon (instanced)
  const n=TREES.length,trunk=new T.InstancedMesh(new T.CylinderGeometry(.12,.18,1,6),M('#6b4423'),n),crown=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),M('#ffffff'),n*2);const m4=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),sc=new T.Vector3(),col=new T.Color();let ci=0;
  TREES.forEach((t,i)=>{const s=t.s*K*1.0;m4.compose(v.set(t.x*K,s*.7,t.y*K),q.identity(),sc.set(1,s*1.4,1));trunk.setMatrixAt(i,m4);for(let k=0;k<2;k++){const r=s*(k?.75:1);m4.compose(v.set(t.x*K+(k?r*.4:0),s*1.5+(k?r*.8:0),t.y*K+(k?r*.2:0)),q.setFromAxisAngle(new T.Vector3(0,1,0),t.k*6+k),sc.set(r,r*.9,r));crown.setMatrixAt(ci,m4);col.set(t.k<.3?'#6cc04a':t.k<.7?'#3f9a3c':'#2f7d36');if(k)col.offsetHSL(0,0,.06);crown.setColorAt(ci,col);ci++;}});scene.add(trunk);scene.add(crown);
  // obor/lentera di tepi jalur
  for(const L of LANES)for(let f=.1;f<.95;f+=.12){const p=pointAt(L,f);const ang=f*13;const x=p.x+Math.cos(ang)*58,y=p.y+Math.sin(ang)*58;const post=new T.Mesh(G.cyl,M('#5b6168'));post.scale.set(.07,.7,.07);post.position.set(x*K,.35,y*K);scene.add(post);const g=glow('#ffb347',.9);g.position.set(x*K,.8,y*K);scene.add(g);}
  
  rangeRing=new T.Mesh(G.ring,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.18,depthWrite:false}));rangeRing.rotation.x=-Math.PI/2;rangeRing.position.y=.05;scene.add(rangeRing);}

 const heroModels={};
 function heroModel(id){if(heroModels[id])return heroModels[id];const g=new T.Group(),body=new T.Group();g.add(body);const P={};const add=(geo,mat,x,y,z,sx,sy,sz,parent=body)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy??sx,sz??sx);parent.add(m);return m;};
  if(id==='lav'){const br=M('#b07a3a',{metalness:.6,roughness:.35}),dk=M('#5b3a1a',{metalness:.5,roughness:.4}),gl=M('#ff9a2e',{emissive:'#ff7a00',emissiveIntensity:1.2});
   add(G.cyl,dk,-.35,.45,0,.18,.9,.18);add(G.cyl,dk,.35,.45,0,.18,.9,.18);add(new T.BoxGeometry(1,1,1),br,0,1.35,0,1.25,1,.85);add(G.sph,gl,0,1.4,.43,.22,.22,.08);add(G.sph,br,0,2.1,0,.36);add(new T.BoxGeometry(1,1,1),dk,0,2.08,.3,.4,.12,.06);add(G.cone,M('#c0392b'),0,2.55,-.05,.08,.4,.3);
   P.armL=new T.Group();P.armL.position.set(-.85,1.7,0);body.add(P.armL);add(G.sph,br,0,0,0,.32,.32,.32,P.armL);add(G.cyl,br,0,-.55,0,.26,.8,.26,P.armL);add(new T.BoxGeometry(1,1,1),dk,0,-1,0,.42,.3,.42,P.armL);
   P.armR=new T.Group();P.armR.position.set(.85,1.7,0);body.add(P.armR);add(G.sph,br,0,0,0,.32,.32,.32,P.armR);add(new T.BoxGeometry(1,1,1),dk,.25,-.6,.2,.15,1.4,.9,P.armR);add(G.sph,gl,.34,-.6,.2,.05,.4,.05,P.armR);}
  else if(id==='pro'){const wh=M('#f1f5f9',{roughness:.5}),bl=M('#2563eb'),ice=M('#7dd3fc',{emissive:'#38bdf8',emissiveIntensity:.8,roughness:.15,transparent:true,opacity:.9}),skin=M('#e8c3a0',{flatShading:false});
   add(G.cone,wh,0,.85,0,.62,1.7,.62);add(G.cyl,bl,0,1.1,0,.36,.12,.36);add(G.sph,skin,0,1.95,0,.3);add(G.sph,M('#e5e7eb',{flatShading:false}),0,2.05,-.05,.33,.3,.33);for(const dx of [-.35,.35])add(G.oct,ice,dx,1.65,-.05,.14,.32,.14);
   P.armR=new T.Group();P.armR.position.set(.42,1.55,0);body.add(P.armR);add(G.cyl,M('#cbd5e1',{metalness:.4}),.15,-.1,.15,.04,2.2,.04,P.armR);add(G.oct,ice,.15,1.05,.15,.18,.38,.18,P.armR);P.glow=glow('#7dd3fc',1.4);P.glow.position.set(.15,1.05,.15);P.armR.add(P.glow);}
  else if(id==='dal'){const rd=M('#b91c1c'),dk=M('#1f2937'),gd=M('#b08a3e',{metalness:.6,roughness:.3});
   add(G.cyl,dk,-.17,.4,0,.1,.8,.1);add(G.cyl,dk,.17,.4,0,.1,.8,.1);add(G.cone,rd,0,.95,-.05,.55,1.3,.5);add(new T.BoxGeometry(1,1,1),dk,0,1.35,0,.55,.7,.35);add(G.cyl,gd,0,1.08,0,.3,.08,.22);add(G.cone,rd,0,2.05,-.02,.34,.75,.34);add(G.sph,M('#111827'),0,1.86,.08,.2);
   P.armR=new T.Group();P.armR.position.set(.38,1.5,0);body.add(P.armR);add(G.cyl,dk,0,-.3,0,.07,.55,.07,P.armR);add(new T.BoxGeometry(1,1,1),M('#e5e7eb',{metalness:.8,roughness:.2}),0,-.55,.45,.04,.06,.9,P.armR);
   P.armL=new T.Group();P.armL.position.set(-.38,1.5,0);body.add(P.armL);add(G.cyl,dk,0,-.3,0,.07,.55,.07,P.armL);}
  else{const tl=M('#7fbfb3',{roughness:.6}),dk=M('#4d8a80'),skin=M('#d7ebe6',{flatShading:false});
   add(G.cone,tl,0,.85,0,.65,1.7,.65);add(G.cyl,dk,0,1.12,0,.34,.1,.34);add(G.sph,skin,0,1.92,0,.3);const hair=add(G.sph,M('#9fd4ca',{flatShading:false}),0,2,-.08,.34,.32,.36);for(const dx of [-.5,.5])add(G.cone,tl,dx,1.45,0,.18,.6,.18).rotation.z=dx>0?-.9:.9;
   P.armR=new T.Group();P.armR.position.set(.45,1.5,0);body.add(P.armR);add(G.cyl,M('#334155'),.12,-.1,.1,.04,2.1,.04,P.armR);const curl=add(G.tor,M('#334155'),.12,1.1,.1,.22,.22,.22,P.armR);curl.rotation.y=Math.PI/2;P.glow=glow('#5eead4',1.6);P.glow.position.set(.12,1.1,.1);P.armR.add(P.glow);}
  const ring=new T.Mesh(G.ring,new T.MeshBasicMaterial({color:'#60a5fa',transparent:true,opacity:.9,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;ring.scale.setScalar(.8);g.add(ring,blob(.9));
  const sh=new T.Mesh(new T.SphereGeometry(1.3,20,14),new T.MeshBasicMaterial({color:'#facc15',transparent:true,opacity:.18,depthWrite:false}));sh.position.y=1.2;g.add(sh);P.shield=sh;
  g.scale.setScalar(1.35);g.userData={body,P};g.visible=false;scene.add(g);heroModels[id]=g;return g;}
 const TC={blue:['#3b82f6','#93c5fd'],red:['#ef4444','#fca5a5']};
 function makeObj(e){const g=new T.Group();
  if(e.type==='tower'){const base=new T.Mesh(G.cyl,M('#8a8f96'));base.scale.set(.75,.5,.75);base.position.y=.25;const body=new T.Mesh(new T.CylinderGeometry(.42,.62,2.4,8),M('#9aa0a8'));body.position.y=1.7;const cap=new T.Mesh(new T.CylinderGeometry(.7,.55,.35,8),M('#b4b9c0'));cap.position.y=3;const cr=new T.Mesh(G.oct,M(TC[e.team][0],{emissive:TC[e.team][0],emissiveIntensity:.8}));cr.scale.set(.42,.7,.42);cr.position.y=3.9;const gl=glow(TC[e.team][1],1.8);gl.material.opacity=.7;gl.position.y=3.9;const rub=new T.Mesh(G.ico,M('#6b6f75'));rub.scale.set(.8,.4,.8);rub.position.y=.2;rub.visible=false;g.add(base,body,cap,cr,gl,rub,blob(1.2));g.userData={live:[body,cap,cr,gl],rub,cr};}
  else if(e.type==='core'){const p1=new T.Mesh(G.cyl,M('#a2967a'));p1.scale.set(2,.4,2);p1.position.y=.2;const p2=new T.Mesh(G.cyl,M('#c4b796'));p2.scale.set(1.5,.3,1.5);p2.position.y=.55;g.add(p1,p2);const crs=[];for(const [dx,h,w] of [[-.75,1.6,.38],[.75,1.8,.38],[0,3,.6]]){const c=new T.Mesh(G.oct,M(TC[e.team][0],{emissive:TC[e.team][0],emissiveIntensity:.7,roughness:.25}));c.scale.set(w,h*.5,w);c.position.set(dx,1+h*.5,dx?.2:0);g.add(c);crs.push(c);}const gl=glow(TC[e.team][1],4);gl.material.opacity=.55;gl.position.y=2.6;g.add(gl,blob(2.6));const sh=new T.Mesh(new T.SphereGeometry(2.6,24,16),new T.MeshBasicMaterial({color:TC[e.team][1],transparent:true,opacity:.07,depthWrite:false}));sh.position.y=1.6;g.add(sh);g.userData={crs,shield:sh};}
  else if(e.type==='minion'){if(e.team==='blue'){const b=new T.Mesh(G.sph,M('#60a5fa',{roughness:.35,flatShading:false}));b.scale.setScalar(.36);b.position.y=.55;const o=new T.Mesh(G.tor,new T.MeshBasicMaterial({color:'#e0f2fe'}));o.scale.setScalar(.55);o.position.y=.55;o.rotation.x=1.2;g.add(b,o);g.userData={body:b,orbit:o};}else{const b=new T.Mesh(G.sph,M('#ef4444',{roughness:.3,flatShading:false}));b.scale.set(.42,.32,.42);b.position.y=.3;g.add(b);g.userData={body:b};}
   for(const dx of [-.12,.12]){const ey=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:'#fff'}));ey.scale.setScalar(.08);ey.position.set(dx,e.team==='blue'?.62:.42,.33);const pu=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:'#111'}));pu.scale.setScalar(.04);pu.position.set(dx,e.team==='blue'?.62:.42,.4);g.add(ey,pu);}if(e.ranged){const st=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:'#ffd23f'}));st.scale.setScalar(.08);st.position.y=e.team==='blue'?1.05:.8;g.add(st);}g.add(blob(.5));}
  else if(e.type==='bot'){const b=new T.Mesh(G.sph,M('#e11d48',{roughness:.25,flatShading:false}));b.scale.set(.85,.68,.85);b.position.y=.65;const cr=new T.Mesh(new T.CylinderGeometry(.42,.48,.35,8,1,true),M('#facc15',{metalness:.5,roughness:.3,side:T.DoubleSide}));cr.position.y=1.42;for(let k=0;k<5;k++){const sp=new T.Mesh(G.cone,M('#facc15',{metalness:.5,roughness:.3}));sp.scale.set(.09,.22,.09);const a=k/5*Math.PI*2;sp.position.set(Math.cos(a)*.42,1.68,Math.sin(a)*.42);g.add(sp);}g.add(b,cr);for(const dx of [-.25,.25]){const ey=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:'#fff'}));ey.scale.setScalar(.14);ey.position.set(dx,.85,.68);const pu=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:'#111'}));pu.scale.setScalar(.07);pu.position.set(dx,.85,.8);g.add(ey,pu);}g.add(blob(1.1));g.userData={body:b};}
  scene.add(g);return g;}
 const shrineObjs=[];
 function buildShrines(list){for(const s of list){const g=new T.Group();const p=new T.Mesh(G.cyl,M('#9c937a'));p.scale.set(1.9,.25,1.9);p.position.y=.12;const ped=new T.Mesh(new T.CylinderGeometry(.35,.5,.8,6),M('#7c7462'));ped.position.y=.65;const cr=new T.Mesh(G.oct,M(s.col,{emissive:s.col,emissiveIntensity:.8,roughness:.2}));cr.scale.set(.45,.8,.45);cr.position.y=2;const ring=new T.Mesh(G.tor,new T.MeshBasicMaterial({color:s.col}));ring.rotation.x=Math.PI/2;ring.scale.setScalar(1.65);ring.position.y=.3;const gl=glow(s.col,3.4);gl.position.y=2;g.add(p,ped,cr,ring,gl);for(let k=0;k<4;k++){const pi=new T.Mesh(new T.BoxGeometry(.28,1.3,.28),M('#8f8670'));const a=k*Math.PI/2+.78;pi.position.set(Math.cos(a)*1.55,.75,Math.sin(a)*1.55);g.add(pi);}g.position.set(s.x*K,0,s.y*K);scene.add(g);shrineObjs.push({g,cr,ring,gl});}}
 function sync(S,time,drawHero){if(!shrineObjs.length)buildShrines(S.shrines);
  S.shrines.forEach((s,i)=>{const o=shrineObjs[i],ready=s.state==='ready';o.cr.position.y=2+Math.sin(time*2+i)*.15;o.cr.rotation.y=time;o.cr.material.emissiveIntensity=ready?.9:.15;o.gl.visible=ready;o.ring.scale.setScalar(1.65+(ready?Math.sin(time*3)*.08:0));o.ring.material.opacity=ready?1:.3;o.ring.material.transparent=!ready;});
  const seen=new Set();for(const e of S.ents){if(e.type==='hero')continue;let o=objs.get(e);if(!o){o=makeObj(e);objs.set(e,o);}seen.add(e);o.visible=!e.dead;o.position.set(e.x*K,0,e.y*K);const u=o.userData;
   if(e.type==='tower'){const alive=e.hp>0;u.live.forEach(m=>m.visible=alive);u.rub.visible=!alive;if(alive)u.cr.rotation.y=time*1.5;}
   else if(e.type==='core'){u.crs.forEach((c,k)=>{c.position.y=(k===2?2.5:1.8)+Math.sin(time*2+k)*.12;c.rotation.y=time*.6;});u.shield.visible=!e.__vuln;}
   else if(e.type==='minion'){const bob=Math.abs(Math.sin(time*8+e.x));u.body.position.y=(e.team==='blue'?.55:.3)+bob*.12;if(u.orbit)u.orbit.rotation.z=time*3;o.rotation.y=Math.atan2(...dirOf(e));}
   else if(e.type==='bot'){u.body.scale.y=.68+Math.sin(time*6)*.04;o.rotation.y=e.face>0?.5:-.5;}
   if(e.hitT>0)o.scale.setScalar(1.08);else o.scale.setScalar(1);}
  for(const [e,o] of objs)if(!seen.has(e)){scene.remove(o);objs.delete(e);}
  // hero
  const h=S.hero;for(const k in heroModels)heroModels[k].visible=false;const hm=heroModel(h.id);hm.visible=!h.dead;if(!h.dead){hm.position.set(h.x*K,0,h.y*K);const d=h.dir||{x:h.face,y:0};const want=Math.atan2(d.x,d.y);let cur=hm.rotation.y,diff=((want-cur+Math.PI*3)%(Math.PI*2))-Math.PI;hm.rotation.y=cur+diff*.25;const {body,P}=hm.userData;const mv=h.moving||h.dash;body.position.y=mv?Math.abs(Math.sin(time*12))*.12:Math.sin(time*2)*.03;if(P.armL)P.armL.rotation.x=mv?Math.sin(time*12)*.7:0;if(P.armR)P.armR.rotation.x=h.cd>h.as-.15?-1.1:(mv?-Math.sin(time*12)*.5:0);body.rotation.z=h.dash?.25:0;P.shield.visible=h.shield>0;if(P.glow)P.glow.scale.setScalar(1.2+Math.sin(time*4)*.2);hm.scale.setScalar(h.hitT>0?1.45:1.35);}
  rangeRing.visible=!h.dead;const rr=h.range*(h.buff.gay>0?1.25:1)*K;rangeRing.scale.set(rr,rr,1);rangeRing.position.x=h.x*K;rangeRing.position.z=h.y*K;
  // proyektil
  let pi=0;for(const p of S.proj){let o=projPool[pi];if(!o){o=new T.Group();const c=new T.Mesh(G.sph,new T.MeshBasicMaterial({color:'#fff'}));c.scale.setScalar(.12);const g=glow('#fff',1);o.add(c,g);o.userData={c,g};scene.add(o);projPool[pi]=o;}o.visible=true;o.userData.g.material.color.set(p.col);o.userData.g.scale.setScalar(p.size*K*5);o.userData.c.scale.setScalar(p.size*K*.9);o.position.set(p.x*K,p.h??1.2,p.y*K);pi++;}for(;pi<projPool.length;pi++)projPool[pi].visible=false;
  // efek
  let fi=0;for(const f of S.fx){if(f.kind==='spark')continue;let o=fxObjs[fi];if(!o){o=new T.Mesh(G.ring,new T.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false,side:T.DoubleSide}));o.rotation.x=-Math.PI/2;scene.add(o);fxObjs[fi]=o;}const a=f.life/f.max;o.visible=true;o.material.color.set(f.c||'#f59e0b');o.material.opacity=a*(f.kind==='ult'?.9:.8);const r=f.r*K*(f.kind==='ult'?(1.1-a*.5):(1-a*.7));o.scale.set(r,r,r);o.position.set(f.x*K,.08,f.y*K);fi++;}for(;fi<fxObjs.length;fi++)fxObjs[fi].visible=false;}
 function dirOf(e){const n=e.path&&e.path[e.wp];if(!n)return [0,1];return [n.x-e.x,n.y-e.y];}
 const tgt=new T.Vector3();let camInit=false;
 function render(S,dt){const h=S.hero;const hx=(h.dead?BLUE.x:h.x)*K,hz=(h.dead?BLUE.y:h.y)*K;if(!camInit){tgt.set(hx,0,hz);camInit=true;}tgt.x+=(hx-tgt.x)*Math.min(1,dt*6);tgt.z+=(hz-tgt.z)*Math.min(1,dt*6);cam.position.set(tgt.x,19,tgt.z+14);cam.lookAt(tgt.x,0,tgt.z+.6);renderer.render(scene,cam);}
 const v3=new T.Vector3();
 function project(x,y,hgt,W,H){v3.set(x*K,hgt,y*K).project(cam);return {x:(v3.x+1)/2*W,y:(1-v3.y)/2*H,vis:v3.z<1&&v3.x>-1.2&&v3.x<1.2&&v3.y>-1.2&&v3.y<1.2};}
 function resize(W,H,dpr){renderer.setPixelRatio(Math.min(dpr,1.5));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
 function viewRect(){// perkiraan area terlihat untuk minimap
  const a=project(0,0,0,1,1);return {cx:tgt.x/K,cy:tgt.z/K};}
 return {gl,build,sync,render,project,resize,viewRect,reset(){for(const [e,o] of objs)scene.remove(o);objs.clear();camInit=false;}};}
window.ChemiArena2D=function(stage,hooks={}){
 const cv=document.createElement('canvas');cv.className='cg-arena2d';cv.tabIndex=0;stage.appendChild(cv);const ctx=cv.getContext('2d');
 const R3=make3D(stage,cv);if(R3)R3.gl.style.display='none';
 let W=0,H=0,dpr=1,sc=1,vw=960,vh=540,map=null;let visible=false,raf=0,last=0,time=0,phase='intro',buttons=[],res=null;
 const api={paused:false};const touch=navigator.maxTouchPoints>0;const snd=k=>hooks.onSound?.(k);
 let S=null,heroId='lav';// state pertandingan
 const keys={u:0,d:0,l:0,r:0};let joy=null;
 function layout(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);sc=H/540;vw=W/sc;vh=540;const minW=W<700?600:820;if(vw<minW){sc=W/minW;vw=minW;vh=H/sc;}R3?.resize(W,H,dpr);}

 /* ---------- setup ---------- */
 function newMatch(){S={t:0,limit:600,ents:[],proj:[],fx:[],texts:[],feed:[],wave:3,score:0,kills:0,deaths:0,towersDown:{blue:0,red:0},minionKills:0,shrinesTaken:0,quiz:null,cam:{x:0,y:0}};
  const add=e=>{S.ents.push(e);return e;};
  for(const team of ['blue','red']){const core=team==='blue'?BLUE:RED;add({type:'core',team,x:core.x,y:core.y,hp:3000,max:3000,r:60});
   LANES.forEach((L,li)=>{for(const [f,tier] of team==='blue'?[[.2,'inner'],[.36,'outer']]:[[.8,'inner'],[.64,'outer']]){const p=pointAt(L,f);add({type:'tower',team,lane:li,tier,x:p.x,y:p.y,hp:1400,max:1400,r:34,cd:0,range:270,dmg:70});}});}
  const HD=HEROES[heroId];S.hero=add({type:'hero',id:heroId,name:HD.name,team:'blue',x:BLUE.x+90,y:BLUE.y-90,hp:HD.hp,max:HD.hp,r:22,cd:0,range:HD.range,dmg:HD.dmg,spd:HD.spd,as:HD.as,face:1,q:0,e:0,rr:0,dead:0,buff:{},shield:0,dash:null,shrineT:0,moving:false});
  S.bot=add({type:'bot',team:'red',x:RED.x-90,y:RED.y+90,hp:780,max:780,r:28,cd:0,range:165,dmg:30,spd:185,face:-1,skill:4,dead:0});
  S.shrines=SHRINES.map(s=>({...s,state:'ready',t:0,owner:null}));
  S.cam.x=S.hero.x-vw/2;S.cam.y=S.hero.y-vh/2;}
 function spawnWave(){for(const team of ['blue','red'])LANES.forEach((L,li)=>{const path=team==='blue'?L:[...L].reverse();for(let k=0;k<3;k++){const start=path[0],nxt=path[1];const ang=Math.atan2(nxt.y-start.y,nxt.x-start.x);S.ents.push({type:'minion',team,lane:li,path,wp:1,x:start.x+Math.cos(ang)*(150+k*-34)+(k-1)*14,y:start.y+Math.sin(ang)*(150+k*-34)+(k-1)*14,hp:130,max:130,r:14,cd:Math.random()*.5,range:70,dmg:13,spd:85,ranged:k===2});}});}

 /* ---------- logika ---------- */
 const enemies=team=>S.ents.filter(e=>e.team!==team&&e.hp>0&&!e.dead);
 function targetable(e){if(e.type==='tower'&&e.tier==='inner'){return !S.ents.some(o=>o.type==='tower'&&o.team===e.team&&o.lane===e.lane&&o.tier==='outer'&&o.hp>0);}if(e.type==='core')return S.ents.some(o=>o.type==='tower'&&o.team===e.team&&o.tier==='inner'&&o.hp<=0);return true;}
 function nearest(u,range,filter){let best=null,bd=range;for(const e of enemies(u.team)){if(filter&&!filter(e))continue;if(!targetable(e))continue;const d=dist(u,e)-e.r;if(d<bd){bd=d;best=e;}}return best;}
 function damage(t,amt,src){if(t.hp<=0||t.dead)return;if(t.type==='hero'){if(t.dash)return;if(t.shield>0){const a=Math.min(t.shield,amt);t.shield-=a;amt-=a;}}if(!targetable(t))return;t.hp-=amt;t.hitT=.15;if(amt>=1)S.texts.push({x:t.x+(Math.random()-.5)*20,y:t.y-t.r-10,t:'-'+Math.round(amt),c:t.team==='blue'?'#fecaca':'#fff7b0',life:.8});
  if(t.hp<=0){t.hp=0;onDeath(t,src);}}
 function onDeath(t,src){const byHero=src===S.hero;if(t.type==='minion'){t.dead=1;if(t.team==='red'&&byHero){S.score+=10;S.minionKills++;}}
  else if(t.type==='hero'){t.dead=6+Math.floor(S.t/60);S.deaths++;feed(t.name+' tumbang! Bangkit dalam '+t.dead+' dtk','#ef4444');snd('hurt');}
  else if(t.type==='bot'){t.dead=9;S.kills++;S.score+=150;feed('Raja Slime dikalahkan! +150','#22c55e');snd('stomp');boom(t.x,t.y,'#ef4444',90);}
  else if(t.type==='tower'){S.towersDown[t.team]++;if(t.team==='red'){S.score+=200;feed('Menara merah hancur! +200','#22c55e');}else feed('Menara biru kita hancur!','#ef4444');boom(t.x,t.y,TEAM[t.team].c,120);snd('boom');}
  else if(t.type==='core'){boom(t.x,t.y,TEAM[t.team].c,200);snd('boom');end(t.team==='red'?'win':'lose');}}
 function feed(t,c){S.feed.unshift({t,c,life:4});S.feed=S.feed.slice(0,4);}
 function boom(x,y,c,r){S.fx.push({kind:'ring',x,y,c,r,life:.6,max:.6});for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,s=80+Math.random()*220;S.fx.push({kind:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c,life:.7,max:.7,r:4+Math.random()*5});}}
 function shoot(src,tgt,dmg,col,spd=620,size=8){S.proj.push({x:src.x,y:src.y-(R3?0:(src.type==='tower'?60:src.type==='hero'?30:10)),h:src.type==='tower'?3.9:src.type==='hero'?1.6:.8,tgt,dmg,col,spd,size,src});}
 function buffOn(k){return S.hero.buff[k]>0;}

 function step(dt){S.t+=dt;const h=S.hero,bot=S.bot;
  if(S.t>=S.limit){const b=S.towersDown.red,r=S.towersDown.blue;return end(b>r?'win':b<r?'lose':'draw');}
  S.wave-=dt;if(S.wave<=0){spawnWave();S.wave=28;if(S.t<2)feed('Pasukan atom berangkat!','#3b82f6');}
  for(const k in h.buff)if(h.buff[k]>0)h.buff[k]-=dt;
  // hero
  if(h.dead>0){h.dead-=dt;if(h.dead<=0){h.dead=0;h.hp=h.max;h.x=BLUE.x+90;h.y=BLUE.y-90;feed(h.name+' kembali ke arena!','#3b82f6');}}
  else{let mx=(keys.r?1:0)-(keys.l?1:0),my=(keys.d?1:0)-(keys.u?1:0);if(joy&&joy.active){mx=joy.dx;my=joy.dy;}const m=Math.hypot(mx,my);const spd=h.spd*(buffOn('gay')?1.35:1);
   if(h.dash){h.dash.t-=dt;h.x+=h.dash.vx*dt;h.y+=h.dash.vy*dt;if(h.dash.t<=0)h.dash=null;}
   else if(m>.15){mx/=Math.max(1,m);my/=Math.max(1,m);h.x+=mx*spd*dt;h.y+=my*spd*dt;h.dir={x:mx,y:my};if(Math.abs(mx)>.1)h.face=mx>0?1:-1;h.moving=true;}else h.moving=false;
   h.x=Math.max(40,Math.min(MW-40,h.x));h.y=Math.max(40,Math.min(MH-40,h.y));
   h.q=Math.max(0,h.q-dt);h.e=Math.max(0,h.e-dt);h.rr=Math.max(0,h.rr-dt);h.cd-=dt;
   const range=h.range*(buffOn('gay')?1.25:1),dmg=h.dmg*(buffOn('pro')?1.4:1);
   if(h.cd<=0){const t=nearest(h,range,e=>e.type!=='core'||targetable(e));if(t){const HC=HEROES[h.id].col;shoot(h,t,dmg,HC,700,9);if(h.id==='dal')setTimeout(()=>{if(S&&t.hp>0&&!h.dead)shoot(h,t,dmg,'#fca5a5',760,8);},120);if(buffOn('dal')){const t2=nearest(h,range,e=>e!==t);shoot(h,t2||t,dmg*.8,'#d8b4fe',700,8);}h.cd=h.as;h.face=t.x>h.x?1:-1;snd('shoot');}}
   if(dist(h,BLUE)<230)h.hp=Math.min(h.max,h.hp+90*dt);
   // kuil
   let inShrine=null;for(const s of S.shrines){if(dist(h,s)<70&&s.state==='ready')inShrine=s;}if(inShrine){h.shrineT+=dt;if(h.shrineT>1.2){h.shrineT=0;openQuiz(inShrine);}}else h.shrineT=0;}
  for(const s of S.shrines){if(s.state==='cool'){s.t-=dt;if(s.t<=0){s.state='ready';s.owner=null;}}}
  // bot
  if(bot.dead>0){bot.dead-=dt;if(bot.dead<=0){bot.dead=0;bot.hp=bot.max;bot.x=RED.x-90;bot.y=RED.y+90;}}
  else{bot.cd-=dt;bot.skill-=dt;const dH=h.dead?1e9:dist(bot,h);let goal=null;
   if(bot.hp<bot.max*.3)goal=RED;else if(dH<430&&!underTower(h.x,h.y,'blue'))goal=dH>bot.range-20?h:null;
   else{const front=S.ents.filter(e=>e.type==='minion'&&e.team==='red'&&e.lane===1&&!e.dead).sort((a,b)=>dist(a,BLUE)-dist(b,BLUE))[0];const tower=S.ents.filter(e=>e.type==='tower'&&e.team==='blue'&&e.lane===1&&e.hp>0).sort((a,b)=>dist(a,RED)-dist(b,RED))[0];goal=front||(tower?{x:tower.x+(RED.x-tower.x)*.25,y:tower.y+(RED.y-tower.y)*.25}:BLUE);if(front&&dist(bot,front)<90)goal=null;}
   if(goal){const d=dist(bot,goal);if(d>5){bot.x+=(goal.x-bot.x)/d*bot.spd*dt;bot.y+=(goal.y-bot.y)/d*bot.spd*dt;bot.face=goal.x>bot.x?1:-1;}}
   if(dist(bot,RED)<230)bot.hp=Math.min(bot.max,bot.hp+110*dt);
   if(bot.cd<=0){const t=dH<bot.range+h.r?h:nearest(bot,bot.range,e=>e.type!=='hero'||!underTower(e.x,e.y,'blue'));if(t){shoot(bot,t,bot.dmg,'#a3e635',560,10);bot.cd=.85;}}
   if(bot.skill<=0&&dH<480&&!h.dead){S.proj.push({x:bot.x,y:bot.y-20,vx:(h.x-bot.x)/dH*520,vy:(h.y-bot.y)/dH*520,dmg:75,col:'#84cc16',size:16,team:'red',life:1.2,src:bot});bot.skill=6;}}
  // minion
  for(const u of S.ents){if(u.type!=='minion'||u.dead)continue;u.cd-=dt;const t=nearest(u,u.ranged?170:120);if(t&&dist(u,t)-t.r<=(u.ranged?150:u.range)){if(u.cd<=0){if(u.ranged)shoot(u,t,u.dmg,u.team==='blue'?'#93c5fd':'#fca5a5',480,6);else damage(t,u.dmg,u);u.cd=1;}}
   else{const goal=t||u.path[u.wp];if(goal){const d=dist(u,goal);if(!t&&d<20&&u.wp<u.path.length-1)u.wp++;else if(d>1){u.x+=(goal.x-u.x)/d*u.spd*dt;u.y+=(goal.y-u.y)/d*u.spd*dt;}}}}
  // dorongan antar unit
  const mov=S.ents.filter(e=>(e.type==='minion'&&!e.dead)||((e.type==='hero'||e.type==='bot')&&!e.dead));for(let i=0;i<mov.length;i++)for(let j=i+1;j<mov.length;j++){const a=mov[i],b=mov[j],d=dist(a,b),m=a.r+b.r;if(d>0&&d<m){const p=(m-d)/2,nx=(a.x-b.x)/d,ny=(a.y-b.y)/d;if(a.type==='minion'){a.x+=nx*p;a.y+=ny*p;}if(b.type==='minion'){b.x-=nx*p;b.y-=ny*p;}}}
  // menara
  for(const t of S.ents){if(t.type!=='tower'||t.hp<=0)continue;t.cd-=dt;if(t.cd>0)continue;const foes=enemies(t.team).filter(e=>e.type!=='tower'&&e.type!=='core'&&dist(e,t)<t.range);if(!foes.length)continue;const minions=foes.filter(e=>e.type==='minion');const tgt=(minions.length?minions:foes).sort((a,b)=>dist(a,t)-dist(b,t))[0];shoot(t,tgt,tgt.type==='minion'?t.dmg*1.6:t.dmg*1.5,TEAM[t.team].l,760,11);t.cd=1.1;}
  // proyektil
  for(const p of S.proj){if(p.tgt){const t=p.tgt;if(t.hp<=0||t.dead){p.done=true;continue;}const tx=t.x,ty=t.y-(R3?0:(t.type==='tower'?40:t.type==='core'?40:12)),d=Math.hypot(tx-p.x,ty-p.y);if(d<p.spd*dt+t.r*.4){damage(t,p.dmg,p.src);p.done=true;if(p.src===S.hero)snd('hit');S.fx.push({kind:'spark',x:tx,y:ty,vx:0,vy:-30,c:p.col,life:.25,max:.25,r:10});}else{p.x+=(tx-p.x)/d*p.spd*dt;p.y+=(ty-p.y)/d*p.spd*dt;}}
   else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)p.done=true;for(const e of enemies(p.team)){if(e.type==='core'&&!targetable(e))continue;if(dist(p,e)<e.r+p.size){damage(e,p.dmg,p.src);p.done=true;S.fx.push({kind:'ring',x:p.x,y:p.y,c:p.col,r:40,life:.3,max:.3});if(p.pierce){p.done=false;p.pierce--;p.hit=(p.hit||new Set()).add(e);}break;}}}}
  S.proj=S.proj.filter(p=>!p.done);S.ents=S.ents.filter(e=>!(e.type==='minion'&&e.dead));
  for(const f of S.fx){f.life-=dt;if(f.kind==='spark'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92;}}S.fx=S.fx.filter(f=>f.life>0);
  for(const t of S.texts){t.life-=dt;t.y-=30*dt;}S.texts=S.texts.filter(t=>t.life>0);for(const f of S.feed)f.life-=dt;S.feed=S.feed.filter(f=>f.life>0);
  // kamera
  const tx=Math.max(0,Math.min(MW-vw,h.x-vw/2)),ty=Math.max(0,Math.min(MH-vh,h.y-vh/2));S.cam.x+=(tx-S.cam.x)*Math.min(1,dt*6);S.cam.y+=(ty-S.cam.y)*Math.min(1,dt*6);}
 function underTower(x,y,team){return S.ents.some(t=>t.type==='tower'&&t.team===team&&t.hp>0&&Math.hypot(t.x-x,t.y-y)<t.range);}

 /* ---------- skill ---------- */
 function skill(k){const h=S.hero;if(phase!=='play'||h.dead||S.quiz||api.paused)return;const HD=HEROES[h.id],mul=buffOn('pro')?1.4:1;
  const aim=()=>{const t=nearest(h,520);if(t){const d=dist(h,t)||1;return {x:(t.x-h.x)/d,y:(t.y-h.y)/d};}return h.dir||{x:h.face,y:0};};
  const moveDir=()=>h.dir&&(keys.l||keys.r||keys.u||keys.d||joy?.active)?h.dir:aim();
  const aoe=(r,d,col)=>{S.fx.push({kind:'ult',x:h.x,y:h.y,r,c:col,life:.7,max:.7});for(const e of enemies('blue'))if(dist(e,h)<r+e.r&&e.type!=='core')damage(e,d*mul,h);};
  const cds={q:HD.skills[0][2],e:HD.skills[1][2],r:HD.skills[2][2]},slot={q:'q',e:'e',r:'rr'}[k];if(!slot||h[slot]>0)return;h[slot]=cds[k];
  if(h.id==='lav'){if(k==='q'){aoe(170,85,'#f59e0b');snd('stomp');}if(k==='e'){h.shield=Math.max(h.shield,300);snd('checkpoint');feed('Perisai Kekal aktif','#f5b301');}if(k==='r'){aoe(260,180,'#f97316');h.hp=Math.min(h.max,h.hp+h.max*.3);snd('reactor');feed('HUKUM KEKEKALAN! Massa → energi','#f59e0b');}}
  else if(h.id==='pro'){if(k==='q'){const a=aim();S.proj.push({x:h.x,y:h.y-(R3?0:28),h:1.6,vx:a.x*780,vy:a.y*780,dmg:115*mul,col:'#7dd3fc',size:18,team:'blue',life:.8,src:h,pierce:2});snd('jump');}if(k==='e'){const a=moveDir();h.dash={vx:a.x*1500,vy:a.y*1500,t:.16};snd('spring');}if(k==='r'){aoe(270,260,'#38bdf8');snd('reactor');feed('BADAI KRISTAL!','#38bdf8');}}
  else if(h.id==='dal'){if(k==='q'){const a=aim();h.dash={vx:a.x*1100,vy:a.y*1100,t:.14};setTimeout(()=>{if(!S||h.dead)return;aoe(120,70,'#ef4444');setTimeout(()=>{if(S&&!h.dead)aoe(120,70,'#fca5a5');},140);},150);snd('stomp');}if(k==='e'){const a=moveDir();h.dash={vx:a.x*1400,vy:a.y*1400,t:.15};snd('spring');}if(k==='r'){const t=nearest(h,330,e=>e.type!=='core');if(!t){h.rr=1;return;}const d=dist(h,t)||1;h.x=t.x-(t.x-h.x)/d*40;h.y=t.y-(t.y-h.y)/d*40;damage(t,360*mul,h);S.fx.push({kind:'ult',x:t.x,y:t.y,r:120,c:'#dc2626',life:.6,max:.6});snd('boom');feed('ATOM TAK TERBAGI!','#dc2626');}}
  else{if(k==='q'){const a=aim();S.proj.push({x:h.x,y:h.y-(R3?0:28),h:1.2,vx:a.x*600,vy:a.y*600,dmg:75*mul,col:'#5eead4',size:28,team:'blue',life:.9,src:h,pierce:3});snd('jump');}if(k==='e'){h.hp=Math.min(h.max,h.hp+220);h.buff.gay=Math.max(h.buff.gay||0,4);for(const m of S.ents)if(m.type==='minion'&&m.team==='blue'&&dist(m,h)<260)m.hp=Math.min(m.max,m.hp+80);S.fx.push({kind:'ult',x:h.x,y:h.y,r:260,c:'#5eead4',life:.6,max:.6});snd('checkpoint');}if(k==='r'){for(let n=0;n<6;n++){const a=n/6*Math.PI*2;S.ents.push({type:'minion',team:'blue',lane:1,path:[BLUE,RED],wp:1,x:h.x+Math.cos(a)*50,y:h.y+Math.sin(a)*50,hp:150,max:150,r:14,cd:0,range:70,dmg:15,spd:90,ranged:n%2===1});}h.hp=Math.min(h.max,h.hp+h.max*.4);snd('reactor');feed('BILANGAN AVOGADRO! 6 pasukan muncul','#5eead4');}}}

 /* ---------- kuis kuil ---------- */
 function openQuiz(s){const q=hooks.getQuestion?.(s.id)||{q:'Massa zat sebelum dan sesudah reaksi dalam sistem tertutup adalah…',o:['Sama','Bertambah','Berkurang','Nol'],a:0,e:'Hukum Lavoisier.'};S.quiz={s,q,picked:null,t:0};snd('click');}
 function answer(i){const Q=S.quiz;if(!Q||Q.picked!==null)return;Q.picked=i;const ok=i===Q.q.a,s=Q.s,h=S.hero;hooks.onAnswer?.(Q.q,ok);
  if(ok){snd('correct');s.state='cool';s.t=60;s.owner='blue';S.shrinesTaken++;S.score+=150;h.buff[s.id]=45;if(s.id==='lav'){h.hp=Math.min(h.max,h.hp+h.max*.5);h.shield=220;}feed('Kuil '+s.name+' direbut! Buff '+s.buff,s.col);boom(s.x,s.y,s.col,100);}
  else{snd('wrong');s.state='cool';s.t=20;feed('Jawaban salah, kuil '+s.name+' terkunci 20 dtk','#ef4444');}
  setTimeout(()=>{if(S&&S.quiz===Q)S.quiz=null;},ok?1400:2400);}

 function end(r){if(phase!=='play')return;phase='result';const stars=r==='win'?(2+(S.shrinesTaken>=2?1:0)):r==='draw'?1:(S.shrinesTaken>=1||S.towersDown.red>=1?1:0);res={r,stars};snd(r==='win'?'win':'fail');window.ChemiSFX?.music(null);hooks.onFinish?.({score:S.score,stars,win:r==='win',shrines:S.shrinesTaken,kills:S.kills,towers:S.towersDown.red});}

 /* ---------- gambar ---------- */
 function hpBar(x,y,w,f,col,h=6){ctx.fillStyle='rgba(0,0,0,.55)';rr(ctx,x-w/2-1,y-1,w+2,h+2,3);ctx.fill();ctx.fillStyle=col;rr(ctx,x-w/2,y,w*Math.max(0,f),h,3);ctx.fill();}
 function drawTower(t){const c=TEAM[t.team];ctx.save();ctx.translate(t.x,t.y);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(6,6,34,14,0,0,Math.PI*2);ctx.fill();
  if(t.hp<=0){ctx.fillStyle='#6b6f75';for(const [dx,dy,r] of [[-14,0,12],[10,4,14],[0,-8,10]]){ctx.beginPath();ctx.arc(dx,dy,r,0,Math.PI*2);ctx.fill();}ctx.restore();return;}
  ctx.fillStyle='#8a8f96';ctx.strokeStyle='#4b5058';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(-18,-62);ctx.lineTo(18,-62);ctx.lineTo(26,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#a3a8b0';rr(ctx,-24,-70,48,12,4);ctx.fill();ctx.stroke();
  const glow=ctx.createRadialGradient(0,-88,2,0,-88,30);glow.addColorStop(0,'#ffffff');glow.addColorStop(.4,c.l);glow.addColorStop(1,c.c+'00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,-88,30,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=c.c;ctx.strokeStyle=c.d;ctx.beginPath();ctx.moveTo(0,-112+Math.sin(time*3)*3);ctx.lineTo(11,-88);ctx.lineTo(0,-70);ctx.lineTo(-11,-88);ctx.closePath();ctx.fill();ctx.stroke();
  if(!targetable(t)){ctx.strokeStyle=c.l+'aa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-40,40,0,Math.PI*2);ctx.stroke();}ctx.restore();hpBar(t.x,t.y-126,60,t.hp/t.max,t.team==='blue'?'#60a5fa':'#f87171');}
 function drawCore(t){const c=TEAM[t.team];ctx.save();ctx.translate(t.x,t.y);ctx.fillStyle='#8a7d62';ctx.beginPath();ctx.ellipse(0,0,70,30,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a2967a';ctx.beginPath();ctx.ellipse(0,-6,58,24,0,0,Math.PI*2);ctx.fill();
  const g=ctx.createRadialGradient(0,-70,5,0,-70,90);g.addColorStop(0,'#fff');g.addColorStop(.3,c.l+'cc');g.addColorStop(1,c.c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-70,90,0,Math.PI*2);ctx.fill();
  const bob=Math.sin(time*2)*5;for(const [dx,h,w] of [[-26,60,16],[26,66,16],[0,110,26]]){ctx.fillStyle=c.c;ctx.strokeStyle=c.d;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(dx,-20-h+bob);ctx.lineTo(dx+w,-20-h*.45+bob);ctx.lineTo(dx,-14+bob);ctx.lineTo(dx-w,-20-h*.45+bob);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.moveTo(dx,-20-h+bob);ctx.lineTo(dx-w*.5,-20-h*.45+bob);ctx.lineTo(dx,-20+bob);ctx.closePath();ctx.fill();}
  if(!targetable(t)){ctx.strokeStyle=c.l;ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(0,-50,84,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}ctx.restore();hpBar(t.x,t.y-150,110,t.hp/t.max,t.team==='blue'?'#60a5fa':'#f87171',9);}
 function drawMinion(u){const c=TEAM[u.team];ctx.save();ctx.translate(u.x,u.y);ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(0,4,14,6,0,0,Math.PI*2);ctx.fill();const bob=Math.abs(Math.sin(time*8+u.x))*3;
  if(u.team==='blue'){const g=ctx.createRadialGradient(-4,-18-bob,2,0,-14-bob,15);g.addColorStop(0,'#fff');g.addColorStop(.3,c.l);g.addColorStop(1,c.c);ctx.fillStyle=g;ctx.strokeStyle=c.d;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-14-bob,13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,-14-bob,19,6,time*2,0,Math.PI*2);ctx.stroke();}
  else{ctx.fillStyle=c.c;ctx.strokeStyle=c.d;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,0);ctx.quadraticCurveTo(-14,-26-bob,0,-26-bob);ctx.quadraticCurveTo(14,-26-bob,14,0);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-4,-16-bob,3,0,Math.PI*2);ctx.arc(4,-16-bob,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-4,-16-bob,1.4,0,Math.PI*2);ctx.arc(4,-16-bob,1.4,0,Math.PI*2);ctx.fill();if(u.ranged){ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(0,-31-bob,3,0,Math.PI*2);ctx.fill();}
  ctx.restore();if(u.hp<u.max)hpBar(u.x,u.y-38,26,u.hp/u.max,u.team==='blue'?'#60a5fa':'#f87171',4);}
 function drawHero(h){if(h.dead)return;ctx.save();ctx.translate(h.x,h.y);ctx.fillStyle='rgba(59,130,246,.35)';ctx.beginPath();ctx.ellipse(0,0,26,10,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#60a5fa';ctx.lineWidth=2;ctx.stroke();
  if(h.shield>0){ctx.strokeStyle='rgba(250,204,21,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-34,36,0,Math.PI*2);ctx.stroke();}
  for(const [k,col] of [['pro','#22c55e'],['dal','#a855f7'],['gay','#38bdf8'],['lav','#f5b301']])if(h.buff[k]>0){ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,30+(k.length%3)*4,12,time*2,0,Math.PI*2);ctx.stroke();}
  const HD=HEROES[h.id];ctx.fillStyle=HD.col;ctx.strokeStyle='#0f172a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-26,20,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.font=`20px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(HD.icon,0,-25);ctx.restore();hpBar(h.x,h.y-74,56,h.hp/h.max,'#4ade80',7);if(h.shield>0){ctx.fillStyle='#facc15';ctx.fillRect(h.x-28,h.y-66,56*Math.min(1,h.shield/220),3);}}
 function drawBot(b){if(b.dead)return;ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(239,68,68,.3)';ctx.beginPath();ctx.ellipse(0,0,32,12,0,0,Math.PI*2);ctx.fill();const wob=Math.sin(time*6)*3;const g=ctx.createLinearGradient(0,-60,0,0);g.addColorStop(0,'#fb7185');g.addColorStop(1,'#b91c1c');ctx.fillStyle=g;ctx.strokeStyle='#7f1d1d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-30,0);ctx.quadraticCurveTo(-32-wob,-58,0,-58);ctx.quadraticCurveTo(32+wob,-58,30,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffd23f';ctx.strokeStyle='#a16207';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-16,-54);ctx.lineTo(-16,-72);ctx.lineTo(-8,-62);ctx.lineTo(0,-76);ctx.lineTo(8,-62);ctx.lineTo(16,-72);ctx.lineTo(16,-54);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-9*b.face-2,-34,6,7,0,0,Math.PI*2);ctx.ellipse(9*b.face+2,-34,6,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-9*b.face,-33,3,0,Math.PI*2);ctx.arc(9*b.face+4,-33,3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-14,-44);ctx.lineTo(-4,-40);ctx.moveTo(14,-44);ctx.lineTo(4,-40);ctx.stroke();ctx.beginPath();ctx.moveTo(-8,-20);ctx.quadraticCurveTo(0,-26,8,-20);ctx.stroke();
  ctx.restore();hpBar(b.x,b.y-90,64,b.hp/b.max,'#f87171',7);ctx.font=`800 11px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='#7f1d1d';ctx.lineWidth=3;ctx.strokeText('Raja Slime',b.x,b.y-96);ctx.fillText('Raja Slime',b.x,b.y-96);}
 function drawShrine(s){ctx.save();ctx.translate(s.x,s.y);const ready=s.state==='ready';const pulse=(Math.sin(time*3)+1)/2;
  if(ready){ctx.strokeStyle=s.col;ctx.globalAlpha=.4+pulse*.4;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,70+pulse*6,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  ctx.fillStyle='#6b6450';rr(ctx,-24,-16,48,20,5);ctx.fill();const g=ctx.createRadialGradient(0,-56,4,0,-56,46);g.addColorStop(0,'#fff');g.addColorStop(.35,s.col+(ready?'dd':'55'));g.addColorStop(1,s.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-56,46,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=ready?1:.45;ctx.fillStyle=s.col;ctx.strokeStyle='#1f2937';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-96+Math.sin(time*2)*4);ctx.lineTo(16,-58);ctx.lineTo(0,-20);ctx.lineTo(-16,-58);ctx.closePath();ctx.fill();ctx.stroke();ctx.globalAlpha=1;
  ctx.font=`800 14px ${FONT}`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.6)';const lbl='Kuil '+s.name;ctx.strokeText(lbl,0,30);ctx.fillStyle='#fff';ctx.fillText(lbl,0,30);ctx.font=`700 11px ${FONT}`;const sub=ready?s.desc:(s.owner?'Direbut · ':'Terkunci · ')+Math.ceil(s.t)+' dtk';ctx.strokeText(sub,0,46);ctx.fillStyle=ready?'#fef3c7':'#cbd5e1';ctx.fillText(sub,0,46);
  if(ready&&S.hero.shrineT>0&&dist(S.hero,s)<70){ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,60,-Math.PI/2,-Math.PI/2+Math.PI*2*S.hero.shrineT/1.2);ctx.stroke();}ctx.restore();}
 function drawWorld(){const cam=S.cam;ctx.drawImage(map,cam.x,cam.y,vw,vh,0,0,vw,vh);ctx.save();ctx.translate(-cam.x,-cam.y);
  for(const s of S.shrines)drawShrine(s);
  const ents=[...S.ents].filter(e=>e.x>cam.x-160&&e.x<cam.x+vw+160&&e.y>cam.y-60&&e.y<cam.y+vh+200).sort((a,b)=>a.y-b.y);
  for(const e of ents){if(e.type==='tower')drawTower(e);else if(e.type==='core')drawCore(e);else if(e.type==='minion')drawMinion(e);else if(e.type==='hero')drawHero(e);else if(e.type==='bot')drawBot(e);if(e.hitT>0)e.hitT-=1/60;}
  for(const p of S.proj){const g=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,p.size*1.6);g.addColorStop(0,'#fff');g.addColorStop(.4,p.col);g.addColorStop(1,p.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.size*1.6,0,Math.PI*2);ctx.fill();}
  for(const f of S.fx){const a=f.life/f.max;if(f.kind==='ring'){ctx.strokeStyle=f.c;ctx.globalAlpha=a;ctx.lineWidth=6*a+1;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1-a*.7),0,Math.PI*2);ctx.stroke();}else if(f.kind==='ult'){ctx.globalAlpha=a*.6;const g=ctx.createRadialGradient(f.x,f.y,10,f.x,f.y,f.r);g.addColorStop(0,'#fff7b0');g.addColorStop(.6,'#f59e0b');g.addColorStop(1,'rgba(245,158,11,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1.1-a*.4),0,Math.PI*2);ctx.fill();}else{ctx.globalAlpha=a;ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(f.x,f.y,f.r*a+1,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  for(const t of S.texts){ctx.globalAlpha=Math.min(1,t.life*2);ctx.font=`900 15px ${FONT}`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(t.t,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.t,t.x,t.y);ctx.globalAlpha=1;}
  // jangkauan serangan
  const h=S.hero;if(!h.dead){ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(h.x,h.y,h.range*(buffOn('gay')?1.25:1),0,Math.PI*2);ctx.stroke();}
  ctx.restore();}


 function drawWorld3D(dt){for(const e of S.ents)if(e.type==='core')e.__vuln=targetable(e);R3.sync(S,time,x=>{const h=S.hero;if(h.hitT>0)x.globalAlpha=.7;if(h.shield>0){x.strokeStyle='rgba(250,204,21,.9)';x.lineWidth=4;x.beginPath();x.arc(0,-60,58,0,Math.PI*2);x.stroke();}drawMonkey(x,h.dash?'jump':h.moving?'run':'idle',time,false);});R3.render(S,dt);
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);
  const P=(x,y,h)=>{const p=R3.project(x,y,h,W,H);return {x:p.x/sc,y:p.y/sc,vis:p.vis};};
  for(const s of S.shrines){const p=P(s.x,s.y,0);if(!p.vis)continue;const ready=s.state==='ready';outlined('Kuil '+s.name,p.x,p.y+28,13,'#fff');ctx.font=`700 11px ${FONT}`;outlined(ready?s.desc:(s.owner?'Direbut · ':'Terkunci · ')+Math.ceil(s.t)+' dtk',p.x,p.y+44,11,ready?'#fef3c7':'#cbd5e1');
   if(ready&&S.hero.shrineT>0&&dist(S.hero,s)<70){const q=P(s.x,s.y,3.2);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(q.x,q.y,18,-Math.PI/2,-Math.PI/2+Math.PI*2*S.hero.shrineT/1.2);ctx.stroke();}}
  for(const e of S.ents){if(e.dead||(e.hp<=0&&e.type!=='core'))continue;const H3={tower:4.9,core:5.6,minion:1.25,hero:3.3,bot:2.3}[e.type];const p=P(e.x,e.y,H3);if(!p.vis)continue;const col=e.type==='hero'?'#4ade80':e.team==='blue'?'#60a5fa':'#f87171';
   if(e.type==='minion'){if(e.hp<e.max)hpBar(p.x,p.y,26,e.hp/e.max,col,4);}else{const w={tower:58,core:100,hero:58,bot:62}[e.type];hpBar(p.x,p.y,w,e.hp/e.max,col,e.type==='core'?9:7);if(e.type==='hero'&&e.shield>0){ctx.fillStyle='#facc15';ctx.fillRect(p.x-w/2,p.y+8,w*Math.min(1,e.shield/220),3);}if(e.type==='bot')outlined('Raja Slime',p.x,p.y-10,11,'#fff');if(e.type==='hero')outlined(e.name,p.x,p.y-10,11,'#bfdbfe');if((e.type==='tower'||e.type==='core')&&!targetable(e))outlined('🛡',p.x+w/2+10,p.y+4,12,'#fff');}}
  for(const t of S.texts){const p=P(t.x,t.y,2.2);if(!p.vis)continue;ctx.globalAlpha=Math.min(1,t.life*2);outlined(t.t,p.x,p.y-(0.8-t.life)*30,15,t.c);ctx.globalAlpha=1;}
  // kamera minimap: area perkiraan
  const vr=R3.viewRect();S.cam.x=vr.cx-vw*.55;S.cam.y=vr.cy-vh*.6;}
 function text(t,x,y,size,color,align='center',weight=800){ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
 function outlined(t,x,y,size,color,align='center'){ctx.font=`900 ${size}px ${FONT}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(t,x,y);ctx.fillStyle=color;ctx.fillText(t,x,y);}
 function btn(label,x,y,w,h,color,action,disabled){const c={blue:['#4f9cff','#2f6fd6','#1c4f9c'],green:['#4ade80','#16a34a','#166534'],red:['#fb7185','#e11d48','#9f1239'],gray:['#e2e8f0','#cbd5e1','#94a3b8']}[color]||['#ffd84a','#ffab1a','#a85b00'];ctx.save();if(disabled)ctx.globalAlpha=.5;ctx.fillStyle=c[2];rr(ctx,x,y+4,w,h,Math.min(h/2,22));ctx.fill();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.strokeStyle=c[2];ctx.lineWidth=3;rr(ctx,x,y,w,h,Math.min(h/2,22));ctx.fill();ctx.stroke();ctx.font=`900 ${Math.min(20,h*.42)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle=c[2];ctx.strokeText(label,x+w/2,y+h/2+1);ctx.fillStyle=color==='gray'?'#334155':'#fff';ctx.fillText(label,x+w/2,y+h/2+1);ctx.restore();if(!disabled)buttons.push({x,y,w,h,action});}
 function card(x,y,w,h){ctx.fillStyle='#1d4ea8';rr(ctx,x,y+6,w,h,22);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#2f6fd6';ctx.lineWidth=4;rr(ctx,x,y,w,h,22);ctx.fill();ctx.stroke();}

 function drawHUD(){const h=S.hero,pad=12;
  // potret + HP
  ctx.fillStyle='rgba(15,23,42,.75)';rr(ctx,pad,pad,250,64,16);ctx.fill();const HD=HEROES[h.id];ctx.beginPath();ctx.arc(pad+32,pad+32,26,0,Math.PI*2);ctx.fillStyle=HD.col;ctx.fill();text(HD.icon,pad+32,pad+33,24,'#0f172a');ctx.strokeStyle='#60a5fa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(pad+32,pad+32,26,0,Math.PI*2);ctx.stroke();
  text(h.name+' · '+HEROES[h.id].role,pad+66,pad+16,13,'#fff','left');ctx.fillStyle='#1e293b';rr(ctx,pad+66,pad+26,170,14,7);ctx.fill();ctx.fillStyle='#4ade80';rr(ctx,pad+66,pad+26,170*h.hp/h.max,14,7);ctx.fill();text(Math.ceil(h.hp)+' / '+h.max,pad+151,pad+33,10,'#fff');
  let bx=pad+66;for(const s of SHRINES){if(h.buff[s.id]>0){ctx.fillStyle=s.col;rr(ctx,bx,pad+44,38,15,5);ctx.fill();text(s.name.slice(0,3)+' '+Math.ceil(h.buff[s.id]),bx+19,pad+52,9,'#0f172a');bx+=42;}}
  if(h.dead){outlined('Bangkit dalam '+Math.ceil(h.dead)+' dtk',vw/2,vh/2-40,26,'#fca5a5');}
  // skor tengah
  const m=Math.floor(Math.max(0,S.limit-S.t)/60),s=Math.floor(Math.max(0,S.limit-S.t)%60);ctx.fillStyle='rgba(15,23,42,.75)';rr(ctx,vw/2-110,pad,220,46,14);ctx.fill();text('🔵 '+S.towersDown.red,vw/2-70,pad+23,18,'#93c5fd');text(m+':'+String(s).padStart(2,'0'),vw/2,pad+23,20,'#fff');text(S.towersDown.blue+' 🔴',vw/2+70,pad+23,18,'#fca5a5');text('menara hancur',vw/2,pad+54,10,'rgba(255,255,255,.85)');
  // jeda + skor
  const pbx=vw-pad-44;ctx.fillStyle='#2f7fe6';ctx.strokeStyle='#1c4f9c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(pbx+22,pad+22,21,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';rr(ctx,pbx+14,pad+12,5,20,2);ctx.fill();rr(ctx,pbx+25,pad+12,5,20,2);ctx.fill();buttons.push({x:pbx,y:pad,w:44,h:44,action:'pause'});
  ctx.fillStyle='rgba(15,23,42,.75)';rr(ctx,pbx-120,pad+2,110,40,12);ctx.fill();text('Skor '+S.score,pbx-65,pad+15,14,'#fde68a');text('K '+S.kills+' · D '+S.deaths+' · 🏛 '+S.shrinesTaken,pbx-65,pad+31,10,'#e2e8f0');
  // feed
  S.feed.forEach((f,i)=>{ctx.globalAlpha=Math.min(1,f.life);ctx.font=`800 13px ${FONT}`;const w=ctx.measureText(f.t).width+24;ctx.fillStyle='rgba(15,23,42,.8)';rr(ctx,vw-pad-w,pad+56+i*30,w,26,10);ctx.fill();ctx.fillStyle=f.c;rr(ctx,vw-pad-w,pad+56+i*30,5,26,3);ctx.fill();text(f.t,vw-pad-12,pad+69+i*30,13,'#fff','right');ctx.globalAlpha=1;});
  // minimap
  const mw=170,mh=mw*MH/MW,mx=pad,my=vh-mh-pad;ctx.fillStyle='rgba(15,23,42,.8)';rr(ctx,mx-4,my-4,mw+8,mh+8,10);ctx.fill();const k=mw/MW;ctx.drawImage(map,mx,my,mw,mh);
  for(const s of S.shrines){ctx.fillStyle=s.state==='ready'?s.col:'#64748b';ctx.beginPath();ctx.arc(mx+s.x*k,my+s.y*k,4,0,Math.PI*2);ctx.fill();}
  for(const e of S.ents){if(e.dead||(e.hp<=0&&e.type!=='tower'))continue;const col=e.team==='blue'?'#60a5fa':'#f87171';ctx.fillStyle=e.hp<=0?'#475569':col;const r=e.type==='core'?6:e.type==='tower'?4:e.type==='minion'?1.6:5;if(e.type==='tower'||e.type==='core'){ctx.fillRect(mx+e.x*k-r,my+e.y*k-r,r*2,r*2);}else{ctx.beginPath();ctx.arc(mx+e.x*k,my+e.y*k,r,0,Math.PI*2);ctx.fill();if(e.type==='hero'){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();}}}
  ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(mx+S.cam.x*k,my+S.cam.y*k,vw*k,vh*k);
  // skill
  const SK=HEROES[h.id].skills;const sk=[['q','Q',SK[0][0],h.q,SK[0][2],'#38bdf8'],['e','E',SK[1][0],h.e,SK[1][2],'#a3e635'],['r','R',SK[2][0],h.rr,SK[2][2],'#f59e0b']];const R=touch?34:28;let sx=vw-pad-R-(touch?6:0)-24;const sy=vh-pad-R-(touch?10:4);
  for(let i=sk.length-1;i>=0;i--){const [id,key,name,cd,max,col]=sk[i];const big=id==='r';const rad=big?R+6:R;ctx.fillStyle='rgba(15,23,42,.85)';ctx.beginPath();ctx.arc(sx,sy-(big?0:0),rad,0,Math.PI*2);ctx.fill();ctx.fillStyle=cd>0?'#334155':col;ctx.beginPath();ctx.arc(sx,sy,rad-4,0,Math.PI*2);ctx.fill();if(cd>0){ctx.fillStyle='rgba(15,23,42,.6)';ctx.beginPath();ctx.moveTo(sx,sy);ctx.arc(sx,sy,rad-4,-Math.PI/2,-Math.PI/2+Math.PI*2*cd/max);ctx.fill();outlined(String(Math.ceil(cd)),sx,sy,18,'#fff');}else outlined(key,sx,sy-2,20,'#fff');{const f=fitLines(ctx,name,rad*2+16,2,[10,9],'800',FONT);f.lines.forEach((ln,j)=>outlined(ln,sx,sy+rad+9+j*11,f.size,'#fff'));}buttons.push({x:sx-rad,y:sy-rad,w:rad*2,h:rad*2,action:'s:'+id});sx-=rad*2+(touch?24:20);}
  if(touch&&joy&&joy.active){ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.arc(joy.cx,joy.cy,56,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(joy.cx+joy.dx*44,joy.cy+joy.dy*44,22,0,Math.PI*2);ctx.fill();}
  else if(touch&&phase==='play'){text('Geser di kiri layar untuk jalan',vw*.25,vh-24,12,'rgba(255,255,255,.85)');}
  else if(phase==='play'&&S.t<14){outlined('WASD/panah jalan · serang otomatis · Q E R skill · berdiri di Kuil untuk soal',vw/2,vh-22,13,'#fff');}}

 function drawOverlay(){const cx=vw/2;
  if(S.quiz){ctx.fillStyle='rgba(15,23,42,.6)';ctx.fillRect(0,0,vw,vh);const Q=S.quiz,s=Q.s,q=Q.q,w=Math.min(720,vw-30),x=cx-w/2;const narrowQ=vw<700;const f=fitLines(ctx,q.q,w-60,narrowQ?7:6,narrowQ?[20,18,16,15,14]:[20,18,16,15,14],'800',FONT);const qh=f.lines.length*f.size*1.3;const cols=narrowQ?1:2,oh=52,gap=10,rows=Math.ceil(4/cols);const ft=Q.picked!==null?fitLines(ctx,(Q.picked===q.a?'Benar! ':'Belum tepat. ')+(q.e||''),w-40,narrowQ?3:1,[14,13,12,11],'800',FONT):null;const fh=ft?ft.lines.length*ft.size*1.25:0;const h=96+qh+rows*(oh+gap)+(ft?28+fh:16);const y=Math.max(8,vh/2-h/2);card(x,y,w,h);
   ctx.fillStyle=s.col;rr(ctx,x,y,w,40,22);ctx.fill();ctx.fillRect(x,y+20,w,20);text('🏛 KUIL '+s.name.toUpperCase()+' · jawab untuk buff "'+s.buff+'"',cx,y+21,15,'#0f172a','center',900);
   f.lines.forEach((ln,k)=>text(ln,cx,y+64+k*f.size*1.3,f.size,'#173b8f','center',800));const ow=(w-40-(cols-1)*gap)/cols;
   q.o.forEach((o,i)=>{const bx=x+20+(i%cols)*(ow+gap),by=y+76+qh+Math.floor(i/cols)*(oh+gap);let fc='#eef5ff',st='#9cc0f5';if(Q.picked!==null){if(i===q.a){fc='#dcfce7';st='#16a34a';}else if(i===Q.picked){fc='#ffe4e6';st='#e11d48';}}ctx.fillStyle=fc;ctx.strokeStyle=st;ctx.lineWidth=3;rr(ctx,bx,by,ow,oh,14);ctx.fill();ctx.stroke();ctx.fillStyle='#2f6fd6';rr(ctx,bx+9,by+10,32,32,9);ctx.fill();text('ABCD'[i],bx+25,by+27,17,'#fff','center',900);const of=fitLines(ctx,o,ow-62,2,[16,14,12],'800',FONT);of.lines.forEach((ln,k)=>text(ln,bx+52,by+oh/2-(of.lines.length-1)*of.size*.6+k*of.size*1.2,of.size,'#173b8f','left',800));if(Q.picked===null)buttons.push({x:bx,y:by,w:ow,h:oh,action:'q:'+i});});
   if(ft){const ok=Q.picked===q.a;ft.lines.forEach((ln,k)=>text(ln,cx,y+h-14-fh+ft.size*.6+k*ft.size*1.25,ft.size,ok?'#15803d':'#b91c1c','center',800));}}
  if(phase==='intro'){ctx.fillStyle='rgba(15,23,42,.72)';ctx.fillRect(0,0,vw,vh);outlined('ATOM ARENA',cx,34,32,'#fde68a');text('Pilih hero hukum kimiamu · hancurkan Kristal Merah Raja Slime',cx,64,14,'#e2e8f0','center',700);
   const ids=Object.keys(HEROES),gap=12,cw=Math.min(210,(vw-40-gap*3)/4),ch=Math.min(330,vh-170),x0=cx-(cw*4+gap*3)/2,y0=84;
   ids.forEach((id,k)=>{const H=HEROES[id],x=x0+k*(cw+gap),sel=id===heroId;ctx.fillStyle=sel?H.col:'#1e293b';rr(ctx,x,y0+5,cw,ch,18);ctx.fill();ctx.fillStyle=sel?'#ffffff':'#f1f5f9';ctx.strokeStyle=sel?H.col:'#475569';ctx.lineWidth=sel?5:2;rr(ctx,x,y0,cw,ch,18);ctx.fill();ctx.stroke();
    const g=ctx.createLinearGradient(0,y0,0,y0+110);g.addColorStop(0,H.col);g.addColorStop(1,H.col+'33');ctx.fillStyle=g;rr(ctx,x+8,y0+8,cw-16,104,12);ctx.fill();text(H.icon,x+cw/2,y0+56,46,'#0f172a');
    ctx.fillStyle='#0f172a';rr(ctx,x+cw/2-40,y0+98,80,22,11);ctx.fill();text(H.role.toUpperCase(),x+cw/2,y0+109,11,'#fff','center',900);
    text(H.name,x+cw/2,y0+138,20,'#0f172a','center',900);text(H.desc,x+cw/2,y0+158,12,'#475569','center',700);
    ['HP','Serang','Jangkau','Cepat'].forEach((n,j)=>{const yy=y0+178+j*16;text(n,x+14,yy,10,'#475569','left',800);ctx.fillStyle='#e2e8f0';rr(ctx,x+62,yy-4,cw-76,8,4);ctx.fill();ctx.fillStyle=H.col;rr(ctx,x+62,yy-4,(cw-76)*H.stats[j]/5,8,4);ctx.fill();});
    H.skills.forEach(([n],j)=>{const yy=y0+250+j*20;if(yy>y0+ch-10)return;ctx.fillStyle='#0f172a';rr(ctx,x+12,yy-8,18,16,4);ctx.fill();text('QER'[j],x+21,yy,10,'#fff','center',900);const f=fitLines(ctx,n,cw-46,1,[12,11,10],'800',FONT);text(f.lines[0],x+36,yy,f.size,'#0f172a','left',800);});
    buttons.push({x,y:y0,w:cw,h:ch,action:'h:'+id});});
   const H=HEROES[heroId];btn('Main sebagai '+H.name+' ⚔',cx-160,y0+ch+18,320,48,'yellow','go');text('Kuil Hukum: berdiri di kuil → jawab soal → dapat buff · WASD jalan · serang otomatis · Q E R skill',cx,y0+ch+84,12,'#e2e8f0','center',700);}
  if(phase==='result'){ctx.fillStyle='rgba(15,23,42,.6)';ctx.fillRect(0,0,vw,vh);const w=Math.min(540,vw-40),h=320,x=cx-w/2,y=vh/2-h/2;card(x,y,w,h);const T={win:['MENANG!','#15803d'],lose:['KALAH','#b91c1c'],draw:['SERI','#b45309']}[res.r];outlined(T[0],cx,y+44,36,T[1]==='#15803d'?'#86efac':T[1]==='#b91c1c'?'#fca5a5':'#fde68a');
   for(let k=0;k<3;k++){ctx.save();ctx.translate(cx-70+k*70,y+100);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?13:30;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fillStyle=k<res.stars?'#ffcc22':'#d6dbe4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=k<res.stars?'#c98a00':'#aab2bf';ctx.stroke();ctx.restore();}
   text('Skor '+S.score,cx,y+152,22,'#173b8f','center',900);text(`Menara hancur ${S.towersDown.red} · Kuil direbut ${S.shrinesTaken} · Raja Slime kalah ${S.kills}×`,cx,y+186,14,'#4b6aa8','center',800);text('★ menang  ★ menang + rebut 2 kuil',cx,y+212,12,'#6b85b8','center',700);
   const bw=Math.min(210,w/2-26);btn('Main lagi ↻',cx-bw-8,y+h-70,bw,50,'yellow','again');btn('Game lain',cx+8,y+h-70,bw,50,'blue','menu');}
  if(api.paused){ctx.fillStyle='rgba(15,23,42,.6)';ctx.fillRect(0,0,vw,vh);const w=300,h=150,x=cx-w/2,y=vh/2-h/2;card(x,y,w,h);text('Jeda',cx,y+52,32,'#173b8f','center',900);text('Klik di mana saja untuk lanjut',cx,y+100,16,'#4b6aa8','center',700);}}

 function frame(now){if(!visible)return;raf=requestAnimationFrame(frame);{const r=stage.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)layout();}
  let dt=Math.min(.1,(now-(last||now))/1000);last=now;if(!api.paused){time+=dt;if(phase==='play'&&S&&!S.quiz){let t=dt;while(t>0){const h=Math.min(.025,t);step(h);t-=h;if(phase!=='play')break;}}}
  if(!S)return;buttons=[];if(R3){drawWorld3D(dt);}else{ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);drawWorld();}drawHUD();drawOverlay();}

 function toPt(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc};}
 function act(a){if(a==='pause'){if(phase==='play'){api.paused=true;snd('pause');window.ChemiSFX?.music(null);}return;}if(a==='go'){phase='play';snd('start');window.ChemiSFX?.music('arena');return;}if(a==='again'){start();return;}if(a.startsWith('h:')){heroId=a.slice(2);snd('click');newMatch();R3?.reset();return;}if(a==='menu'){hooks.onMenu?.();return;}if(a.startsWith('s:'))return skill(a.slice(2));if(a.startsWith('q:'))return answer(+a.slice(2));}
 cv.addEventListener('pointerdown',e=>{if(!visible)return;cv.focus({preventScroll:true});if(api.paused){api.paused=false;window.ChemiSFX?.music('arena');return;}const pt=toPt(e);for(const b of [...buttons].reverse()){if(pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h){act(b.action);e.preventDefault();return;}}
  if(phase==='play'&&!S.quiz&&pt.x<vw*.55){joy={active:true,id:e.pointerId,cx:pt.x,cy:pt.y,dx:0,dy:0};cv.setPointerCapture?.(e.pointerId);}});
 cv.addEventListener('pointermove',e=>{if(!joy||!joy.active||e.pointerId!==joy.id)return;const pt=toPt(e);let dx=(pt.x-joy.cx)/44,dy=(pt.y-joy.cy)/44;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}joy.dx=dx;joy.dy=dy;});
 const endJoy=e=>{if(joy&&e.pointerId===joy.id)joy=null;};cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);
 function onKey(e,down){if(!visible)return;const tag=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag))return;const k=e.key.toLowerCase();const map={arrowup:'u',w:'u',arrowdown:'d',s:'d',arrowleft:'l',a:'l',arrowright:'r',d:'r'};
  if(map[k]){keys[map[k]]=down?1:0;e.preventDefault();return;}if(!down)return;
  if(k==='p'||k==='escape'){if(phase==='play'){api.paused=!api.paused;snd('pause');window.ChemiSFX?.music(api.paused?null:'arena');}return;}
  if(phase==='intro'&&/^[1-4]$/.test(k)){act('h:'+Object.keys(HEROES)[+k-1]);return;}if(phase==='intro'&&(k==='enter'||k===' ')){act('go');e.preventDefault();return;}if(phase==='result'&&k==='enter'){act('again');return;}
  if(phase==='play'){if(S.quiz&&/^[1-4]$/.test(k))return answer(+k-1);if(k==='q'||k==='j')skill('q');else if(k==='e'||k==='k'||k===' ')skill('e');else if(k==='r'||k==='l')skill('r');if(k===' ')e.preventDefault();}}
 const kd=e=>onKey(e,true),ku=e=>onKey(e,false);
 function start(){if(!map){map=buildMap(!!R3);R3?.build(map);}R3?.reset();newMatch();phase='intro';res=null;api.paused=false;for(const k in keys)keys[k]=0;joy=null;}
 api.start=()=>{if(!visible){visible=true;cv.style.display='block';if(R3)R3.gl.style.display='block';layout();last=0;raf=requestAnimationFrame(frame);window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);}start();};
 api.hide=()=>{if(!visible)return;window.ChemiSFX?.music(null);visible=false;cv.style.display='none';if(R3)R3.gl.style.display='none';cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);api.paused=false;};
 api.state=()=>S;api.act=act;api._step=n=>{for(let i=0;i<n;i++)step(.025);};
 cv.style.display='none';return api;};
})();
