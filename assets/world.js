/* Chemistry Adventure: local single-player island, deterministic geometry and physics. */
(function(){'use strict';
window.createChemistryWorld=function(T,h){
 const group=new T.Group(),districts=[
  {id:0,name:'Discovery Campus',short:'Kampus',x:0,z:210,color:'#7de4d0',topic:'pro',story:'Kumpulkan atom H dan O di plaza, lalu susun satu molekul air.',type:'craft'},
  {id:1,name:'Kota Senyawa',short:'Kota',x:-185,z:110,color:'#ffbd87',topic:'lav',story:'Bantu kantin menghitung massa bahan dan produk.',type:'quiz'},
  {id:2,name:'Hutan & Sungai',short:'Hutan',x:-185,z:-155,color:'#acd68a',topic:'pro',story:'Pulihkan sensor air dengan perhitungan komposisi dan Mr.',type:'quiz'},
  {id:3,name:'Energy Works',short:'Industri',x:185,z:-155,color:'#b6a0ed',topic:'gay',story:'Kalibrasi tangki gas menggunakan hukum volume gas.',type:'quiz'},
  {id:4,name:'Sky Parkour',short:'Parkour',x:185,z:110,color:'#93cfff',topic:'dal',story:'Lompati lima platform berurutan, lalu pecahkan tantangan Dalton.',type:'parkour'}
 ];
 const chunks=[],obstacles=[],platforms=[],collectibles=[],portals=[],npcs=[];let jumpV=0,grounded=true,running=false,route=null,collected=new Set(),visited=new Set([0]),parkourStep=0,lastRegion=-1,active=false,mapClock=0;
 const mat=new Map(),geo=new Map();function m(c){if(!mat.has(c))mat.set(c,new T.MeshStandardMaterial({color:c,roughness:.86}));return mat.get(c);}function geometry(type){if(!geo.has(type))geo.set(type,type==='box'?new T.BoxGeometry(1,1,1):type==='cone'?new T.ConeGeometry(1,1,6):type==='gem'?new T.OctahedronGeometry(.65):new T.IcosahedronGeometry(1,0));return geo.get(type);}
 function shape(type,c,x,y,z,sx,sy,sz,p=group){const o=new T.Mesh(geometry(type),m(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=false;p.add(o);return o;}
 const box=(c,x,y,z,w,ht,d,p)=>shape('box',c,x,y,z,w,ht,d,p);
 function block(c,x,z,w,ht,d,p=group){box(c,x,ht/2,z,w,ht,d,p);obstacles.push({x,z,w:w/2+.35,d:d/2+.35,h:ht});}
 function board(text,sub,x,y,z,w=8,p=group){return h.sign(text,sub,w,w*.35,x,y,z,p,'#e7fff7','#183a43');}
 // A 620 x 620 island. Ocean, coast and river are visible from the playable ground.
 box('#77b89b',0,-.6,0,620,1,620);box('#e0c895',0,-1,0,650,.6,650);box('#67b7c4',0,-1.7,0,2400,.4,2400);
 box('#61aebe',0,-.08,-55,620,.08,26);box('#c3d0ad',0,-.01,-71,620,.1,6);box('#c3d0ad',0,-.01,-39,620,.1,6);
 // Continuous road graph: all districts connect through the central north-south route.
 box('#b9c8b3',0,.14,10,12,.12,570);
 for(const z of [110,-155])box('#b9c8b3',0,.16,z,400,.13,12);
 for(let z=-260;z<=270;z+=14)if(z<-72||z>-38)box('#edf0d5',0,.23,z,.22,.04,5);
 box('#e1cba3',0,.06,-55,13,.25,34);for(const x of [-6.2,6.2]){box('#51767d',x,1.15,-55,.18,1.1,34);for(let z=-70;z<-38;z+=4)box('#547c7d',x,.7,z,.25,1.4,.25);}
 board('DISCOVERY ISLAND','KOTA ←  /  PARKOUR →',0,4,120,10);box('#517979',0,2,119,.22,4,.22);
 // Border mountains and clouds use low polygon geometry.
 for(let i=0;i<32;i++){const a=i/32*Math.PI*2,r=360+(i%3)*20;shape('cone',i%2?'#799c8d':'#94b0a2',Math.sin(a)*r,20+(i%4)*9,Math.cos(a)*r,30,40+(i%4)*18,30);}
 for(let i=0;i<18;i++){const a=i*2.4;const c=new T.Group();c.position.set(Math.sin(a)*280,55+i%4*8,Math.cos(a)*280);group.add(c);for(let j=0;j<3;j++)shape('rock','#edf6ec',j*9,0,0,12,4+j%2*2,7,c);}
 // Small forest chunks have only three draw calls each through instancing.
 let seed=711;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
 const dummy=new T.Object3D();
 for(let gx=-3;gx<=3;gx++)for(let gz=-3;gz<=3;gz++){
  const cx=gx*85,cz=gz*85,g=new T.Group(),trees=[];g.position.set(cx,0,cz);group.add(g);chunks.push({group:g,x:cx,z:cz});
  for(let n=0;n<20;n++){const x=cx+(rand()-.5)*78,z=cz+(rand()-.5)*78;if(Math.abs(x)<12||Math.abs(z-110)<12||Math.abs(z+155)<12||Math.abs(z+55)<23||districts.some(d=>Math.hypot(x-d.x,z-d.z)<47))continue;trees.push({x:x-cx,z:z-cz,s:1.8+rand()*1.8});}
  for(const [type,color,offset,scale] of [['box','#907854',1,[.3,2,.3]],['cone','#4a9678',3,[1.3,3,1.3]],['cone','#66ad83',4.3,[.9,2.2,.9]]]){const inst=new T.InstancedMesh(geometry(type),m(color),trees.length);trees.forEach((t,i)=>{dummy.position.set(t.x,offset*t.s,t.z);dummy.scale.set(scale[0]*t.s,scale[1]*t.s,scale[2]*t.s);dummy.rotation.set(0,0,0);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);});inst.computeBoundingSphere();g.add(inst);}
 }
 // Districts are distinct landmarks with walkable plazas and mission terminals.
 for(const d of districts){const g=new T.Group();g.position.set(d.x,0,d.z);group.add(g);chunks.push({group:g,x:d.x,z:d.z,landmark:true});box('#d2dac2',0,.02,0,78,.12,70,g);box('#b0c8aa',0,.06,0,20,.08,28,g);
  const p=new T.Group();p.position.set(0,.1,0);g.add(p);h.cyl(2.3,2.6,.3,d.color,0,.15,0,p);const ring=h.torus(2.2,.11,d.color,0,2.8,0,p);ring.rotation.y=.15;ring.material=new T.MeshBasicMaterial({color:d.color});board(d.short.toUpperCase(),'E / TAP · MISI KIMIA',0,4.8,0,8,p);portals.push({group:p,ring,d});h.selectable(p,()=>h.onInteract(d.id),'adventure');
  if(d.id===0){block('#e3e7d7',d.x-25,d.z-26,32,10,12);box('#448f8e',-25,10.4,-26,34,.8,14,g);for(let x=-12;x<=12;x+=6)box('#75babc',x-25,5.8,-19.92,4,3,.1,g);board('CHEMISTRY ACADEMY','EXPLORE · COLLECT · DISCOVER',-25,9,-19.8,21,g);box('#376e73',-25,2.7,-19.8,4,5,.12,g);}
  if(d.id===1){for(const [x,c,t] of [[-24,'#eab295','KANTIN'],[24,'#c6d8df','MARKET']]){block(c,d.x+x,d.z-20,19,7,17);box('#698d8c',x,7.3,-20,21,.7,19,g);board(t,'DAILY CHEMISTRY',x,5,-11.4,12,g);box('#ffdd9b',x,3.2,-8.5,20,.2,4,g);}for(const x of [-25,25]){box('#40595e',x,2.1,16,.15,4.2,.15,g);shape('rock','#ffedc5',x,4.4,16,.7,.7,.7,g);} }
  if(d.id===2){for(let i=0;i<7;i++){const x=-28+i*9;shape('rock','#829e8b',x,1,-22,3,2,3,g);}block('#cbdfc9',d.x+25,d.z-20,18,5,12);board('WATER STATION','KOMPOSISI / MOLEKUL',25,4,-13.8,14,g);for(const x of [-24,-12]){h.cyl(3,3,5,'#83bec2',x,2.5,-17,g);h.torus(3,.12,'#d3eee2',x,4.9,-17,g).rotation.x=Math.PI/2;} }
  if(d.id===3){block('#a5b6c8',d.x,d.z-26,35,12,16);box('#6d7194',0,12.4,-26,37,1,18,g);board('ENERGY WORKS','GAS / VOLUME / MOL',0,9,-17.8,24,g);for(const x of [-25,25]){h.cyl(4,4,10,'#b6c8c9',x,5,-20,g);shape('rock','#d3dbe3',x,10,-20,4,2,4,g);}for(let i=0;i<3;i++)box('#759090',-25+i*25,2,22,18,4,7,g);}
  if(d.id===4){board('SKY PARKOUR','SPACE / LOMPAT · 5 CHECKPOINT',20,5,-22,20,g);for(let i=0;i<5;i++){const x=d.x+8+i*4,z=d.z+20,y=.6+i*.55;box(i%2?'#b1d6e5':'#c6e6d1',x,y-.35,z,3,.7,4);platforms.push({x,z,w:1.5,d:2,y,index:i});board(String(i+1),'',x,y+.65,z+2.02,1.2);} }
  for(let i=0;i<2;i++){const npc=h.makeHero(g);npc.group.position.set(-9+i*18,0,8);npc.group.scale.setScalar(1.2);npc.hips.children[0].material=m(d.color);npcs.push({npc,d,base:-9+i*18,phase:i*2});}
 }
 // Physical collectible atom tokens around campus and each road-side plaza.
 const atomSpawns=[[0,202,'H'],[-5,205,'H'],[5,205,'O'],[-12,213,'C'],[12,213,'N']];
 for(const d of districts.slice(1))for(let i=0;i<6;i++)atomSpawns.push([d.x-16+i*6,d.z+14,['H','O','C','N','Na','Cl'][i]]);
 atomSpawns.forEach(([x,z,atom],id)=>{const gem=shape('gem',({H:'#e9f6e7',O:'#ed9290',C:'#6d8595',N:'#a4c6ff',Na:'#c0a4ed',Cl:'#98e1b1'})[atom],x,1.1,z,1,1.4,1);collectibles.push({id,x,z,atom,gem});});
 let marker=new T.Mesh(new T.ConeGeometry(.65,1.3,5),new T.MeshBasicMaterial({color:0xffe2a1}));group.add(marker);marker.visible=false;
 function surface(p){let y=0;for(const b of platforms)if(Math.abs(p.x-b.x)<b.w+.2&&Math.abs(p.z-b.z)<b.d+.2)y=Math.max(y,b.y);return y;}
 function collision(p){return Math.abs(p.x)>303||Math.abs(p.z)>303||(Math.abs(p.z+55)<13&&Math.abs(p.x)>5.6)||obstacles.some(b=>Math.abs(p.x-b.x)<b.w&&Math.abs(p.z-b.z)<b.d&&p.y<b.h);}
 function jump(){if(active&&grounded){jumpV=6.3;grounded=false;route=null;}}
 function move(hero,input,dt){const p=hero.position,before=p.clone();let vec=input.clone();const hasInput=vec.length()>.1;if(hasInput)route=null;if(route&&!hasInput){const to=route[0];vec.set(to.x-p.x,0,to.z-p.z);if(vec.length()<1.3){route.shift();if(!route.length)route=null;}else vec.normalize();}const speed=running?7.2:3.6;const proposed=p.clone().addScaledVector(vec,speed*dt);const prevY=p.y;jumpV-=15*dt;proposed.y=Math.max(0,p.y+jumpV*dt);
  const floor=surface(proposed);if(floor>prevY+.35&&jumpV<=0){proposed.x=p.x;proposed.z=p.z;}else if(proposed.y<=floor&&jumpV<=0&&prevY>=floor-.08){proposed.y=floor;jumpV=0;grounded=true;}else grounded=false;
  if(!collision(proposed)){p.copy(proposed);}else{const px=proposed.clone();px.z=p.z;if(!collision(px))p.copy(px);else{const pz=proposed.clone();pz.x=p.x;if(!collision(pz))p.copy(pz);else p.y=proposed.y;}}
  if(p.y<=.001){p.y=0;jumpV=0;grounded=true;}
  for(const b of platforms)if(grounded&&Math.abs(p.x-b.x)<b.w+.2&&Math.abs(p.z-b.z)<b.d+.2&&Math.abs(p.y-b.y)<.1){if(b.index===parkourStep){parkourStep++;h.onCheckpoint(parkourStep);}}
  return {speed:new T.Vector2(p.x-before.x,p.z-before.z).length()/Math.max(dt,.001),direction:new T.Vector3(p.x-before.x,0,p.z-before.z),grounded};
 }
 function update(pos,time,dt,quality){if(!active)return;const range=quality==='overview'?900:quality==='low'?130:quality==='balanced'?180:240;chunks.forEach(c=>c.group.visible=Math.hypot(pos.x-c.x,pos.z-c.z)<range+(c.landmark?55:45));let nearest=null,dist=Infinity;for(const d of districts){const n=Math.hypot(pos.x-d.x,pos.z-d.z);if(n<dist){nearest=d;dist=n;}if(n<32&&!visited.has(d.id)){visited.add(d.id);h.onDiscover(d.id);}}if(nearest.id!==lastRegion){lastRegion=nearest.id;h.onRegion(nearest.id);}for(const p of portals){p.ring.rotation.z=time*.22;p.ring.material.color.set(visited.has(p.d.id)?p.d.color:'#748b92');}for(const c of collectibles){c.gem.visible=!collected.has(c.id)&&Math.hypot(pos.x-c.x,pos.z-c.z)<range;c.gem.rotation.y=time;c.gem.position.y=1.1+Math.sin(time*2+c.id)*.15;if(!collected.has(c.id)&&Math.hypot(pos.x-c.x,pos.z-c.z)<1.35&&pos.y<1.8){collected.add(c.id);h.onCollect(c.atom,c.id);}}
  for(const n of npcs){n.npc.group.position.x=n.base+Math.sin(time*.3+n.phase)*3;n.npc.group.rotation.y=Math.cos(time*.3+n.phase)>0?Math.PI/2:-Math.PI/2;n.npc.legs.forEach((l,i)=>l.rotation.x=Math.sin(time*2+i*Math.PI)*.3);}
  if(route){const t=route[route.length-1];marker.visible=true;marker.position.set(t.x,5+Math.sin(time*3)*.3,t.z);marker.rotation.z=Math.PI;}else marker.visible=false;
  mapClock+=dt;if(mapClock>.15){mapClock=0;h.onPosition({x:pos.x,z:pos.z,region:nearest.id,near:dist<8?nearest.id:null,distance:dist,heading:pos.y});}
 }
 function navigate(id,pos){const d=districts[id];if(!d)return;const path=[];if(Math.abs(pos.x)>8)path.push({x:0,z:pos.z});path.push({x:0,z:d.z},{x:d.x,z:d.z+6});route=path;return true;}
 function teleport(id,hero){if(!visited.has(id))return false;const d=districts[id];hero.position.set(d.x,0,d.z+7);jumpV=0;grounded=true;route=null;return true;}
 return {group,districts,platforms,collectibles,obstacles,move,update,jump,navigate,teleport,setRunning(v){running=v;},get running(){return running;},get visited(){return visited;},get collected(){return collected;},restore(g){visited=new Set(g.visited||[0]);collected=new Set(g.collected||[]);parkourStep=g.checkpoint||0;},get checkpoint(){return parkourStep;},get grounded(){return grounded;},get navigating(){return !!route;},followPoints(points){route=points.map(p=>({x:p.x,z:p.z}));},cancel(){route=null;},setActive(v){active=v;running=false;route=null;jumpV=0;grounded=true;},reset(){collected.clear();visited=new Set([0]);parkourStep=0;lastRegion=-1;},collision,surface};
};
})();
