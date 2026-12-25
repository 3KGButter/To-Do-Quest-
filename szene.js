// Zeichnet Ort, Figur und Gegner. Kennt die Aufgaben nicht: liste.js ruft nur Szene.hieb(...) und Szene.setze(...) auf.
const Szene=(()=>{
const $=i=>document.getElementById(i),cv=$('c'),X=cv.getContext('2d'),ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches,{sin,cos,min,max,PI,random}=Math;
const IMG={},cache={};let W=1,H=1,S=1,bg=null,figur=null,bogen=null,T=0,zeit='tag',fertig=false,Z={geg:'panzerkaefer',ort:'wiese',wetter:'klar',trag:{}};
const m={x:0,y:0,p:0,d:1,a:1},g={x:0,y:0,p:0,a:1,blitz:0},teile=[],flug=[],tropfen=[];let queue=[],lauf=null,ruhe=4,beben=0,blende=0,letzteRuhe=-1,letzteArt=-1;
const lade=n=>IMG[n]?.da||(IMG[n]=new Image,IMG[n].da=new Promise(r=>{IMG[n].onload=IMG[n].onerror=r;IMG[n].src=n+'.webp'}));
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,w|0);c.height=max(1,h|0);return[c,c.getContext('2d')]};
const breite=q=>q.naturalWidth||q.width,hoehe=q=>q.naturalHeight||q.height;
function faerbe(q,farbe,art='multiply',a=1){const[c,x]=leinwand(breite(q),hoehe(q));x.drawImage(q,0,0);x.globalCompositeOperation=art;x.globalAlpha=a;x.fillStyle=farbe;x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(q,0,0);return c}
const F=()=>FIGUREN[Z.trag.figur]||FIGUREN.maus,ruest=()=>{const k=Z.trag.gewand;return TEILE.gewand[k]?.nur==Z.trag.figur?RUESTUNG[k]:null};
let wechsel=0;async function anziehen(){const n=++wechsel,f=F(),r=ruest(),t=TEILE.gewand[Z.trag.gewand]||{},w=TEILE.waffe[Z.trag.waffe]||{},basis=r?r.bild:f.bild,wm=r?r.waffe:f.waffe,L=[basis];if(!r&&t.c){L.push(f.kleid);if(f.kleid2)L.push(f.kleid2)}if(w.c&&wm)L.push(wm);await Promise.all(L.map(lade));if(n!=wechsel)return;
 const[c,x]=leinwand(breite(IMG[basis]),hoehe(IMG[basis]));x.drawImage(IMG[basis],0,0);if(!r&&t.c){x.drawImage(faerbe(IMG[f.kleid],t.c),0,0);if(f.kleid2)x.drawImage(faerbe(IMG[f.kleid2],t.c2),0,0)}if(w.c&&wm)x.drawImage(faerbe(IMG[wm],w.c),0,0);figur=c;bogen={h:f.h,p:r?r.p:f.p,f}}
const gegBild=()=>{const G=GEGNER[Z.geg],b=IMG[G.a];if(!G.c)return b;return cache[Z.geg]||(cache[Z.geg]=faerbe(b,G.c,'color',.62))};
const mass=()=>{const u=min(H*.46,W*.4,290);return{u,k:u/268,y:min(H-66,H*.8),x0:W*.27,x1:W*(GEGNER[Z.geg].boss?.75:.73)}};
function spr(x,id,px,py,h,o={}){const[f,sx,sy,w,hh,ax]=ATLAS[id],k=h/hh;let q=IMG[f],qx=sx,qy=sy;if(o.s){const[c,y]=leinwand(w,hh);y.drawImage(q,sx,sy,w,hh,0,0,w,hh);y.globalCompositeOperation='source-atop';y.fillStyle=o.s;y.fillRect(0,0,w,hh);q=c;qx=qy=0}x.save();x.translate(px,py);if(o.r)x.rotate(o.r);x.scale((o.fl?-1:1)*(o.b||1)*k,k);x.drawImage(q,qx,qy,w,hh,-ax,-hh,w,hh);x.restore()}
const tageszeit=()=>{const s=new Date().getHours();return s<6||s>=20?'nacht':s<9?'morgen':s<17?'tag':'abend'};
const TON={nacht:['rgba(40,58,92,.72)','rgba(22,34,60,.45)','#8a9ad6'],morgen:['rgba(196,188,196,.7)','rgba(150,130,140,.2)','#ffe6da'],tag:['rgba(146,164,146,.7)','rgba(40,64,60,.12)',null],abend:['rgba(166,128,122,.66)','rgba(96,52,48,.2)','#ffd0ac']};
function hintergrund(){const O=ORTE[Z.ort],[c,x]=leinwand(W*S,H*S);x.scale(S,S);x.imageSmoothingQuality='high';const{y,k,u}=mass(),hor=y-max(46,60*k*1.6);zeit=tageszeit();const[fern,nah,ton]=TON[zeit];
 const s=max((hor+30)/1152,W/1456)*1.03,links=W/2-(Z.ort=='glocken'?760:900)*s;x.drawImage(IMG[zeit=='nacht'?'nacht':'tag'],links,hor+30-1152*s,1628*s,1152*s);
 if(zeit=='morgen'){x.fillStyle='rgba(255,214,220,.25)';x.fillRect(0,0,W,H)}if(zeit=='abend'){x.globalCompositeOperation='multiply';x.fillStyle='#ffc3a0';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}
 for(const q of O.fern)spr(x,'baum1',W*q,hor+16,hor+46,{s:fern});
 if(O.rand){spr(x,'baum0',0,hor+24,max(hor+60,min(hor*1.15,W*1.3)),{s:nah});spr(x,'baum2',W,hor+24,max(hor+60,min(hor*1.15,W*1.3)),{s:nah})}
 const w=max(W/2000,(H-hor)/540)*1.02;const ws=Z.wetter=='schnee'?faerbe(IMG.wiese,'#f3f8ff','source-atop',.66):IMG.wiese;x.drawImage(ton?faerbe(ws,ton):ws,W/2-1000*w,hor-22*w,2000*w,580*w);
 for(const[id,px,h,t,fl]of O.d){const py=hor+u*t+6;x.globalAlpha=.3;x.fillStyle='#10180c';x.beginPath();x.ellipse(W*px,py-2,u*h*.3,u*.04,0,0,7);x.fill();x.globalAlpha=1;spr(x,id,W*px,py,u*h,{s:zeit=='tag'?null:nah,fl})}
 if(zeit=='nacht'&&Z.ort=='dorf'){const gl=x.createRadialGradient(W*.05+u*.35,hor-u*.4,0,W*.05+u*.35,hor-u*.4,u);gl.addColorStop(0,'rgba(255,176,80,.6)');gl.addColorStop(1,'rgba(255,176,80,0)');x.fillStyle=gl;x.fillRect(0,0,W,H)}
 if(Z.wetter=='nebel'){const n=x.createLinearGradient(0,hor-u*1.2,0,hor+u*.5);n.addColorStop(0,'rgba(226,232,226,0)');n.addColorStop(.7,'rgba(226,232,226,.62)');n.addColorStop(1,'rgba(226,232,226,0)');x.fillStyle=n;x.fillRect(0,0,W,H)}
 if(Z.wetter=='regen'){x.fillStyle='rgba(38,56,72,.34)';x.fillRect(0,0,W,H)}
 spr(x,'v1',W*.98,H+8,min(H*.3,150));bg=c}
function wetter(){tropfen.length=0;const n={regen:70,schnee:55,laub:9,lichter:20,klar:9,nebel:6}[Z.wetter]||0;for(let i=0;i<n;i++)tropfen.push({x:random()*W,y:random()*H,s:.6+random()*.8,q:random()*7,b:['ahorn','birke','eiche'][i%3]})}
function groesse(){const r=$('szene').getBoundingClientRect();W=r.width;H=r.height;S=min(2,devicePixelRatio||1);cv.width=W*S;cv.height=H*S;if(fertig){hintergrund();wetter();stell()}}
function stell(){const q=mass();if(!lauf){Object.assign(m,{x:q.x0,y:0,p:0,d:1,a:1});Object.assign(g,{x:q.x1,y:0,p:0,a:1})}}
const weich=t=>t<0?0:t>1?1:t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t,bogenY=u=>sin(min(1,max(0,u))*PI);
// Ablauf aus Abschnitten [Dauer, je Bild (0..1), einmal am Anfang]
function folge(L){let i=0,start=0,neu=true;return t=>{for(;i<L.length;){const[d,f,e]=L[i];if(neu){neu=false;e?.()}const u=min(1,(t-start)/d);f?.(u);if(u<1)return false;start+=d;i++;neu=true}return true}}
const farbe=()=>TEILE.waffe[Z.trag.waffe]?.c||F().ab;
function funken(x,y,c,n){for(let i=0;i<n;i++)teile.push({x,y,vx:(random()-.5)*330,vy:-random()*260,t:0,l:.4+random()*.4,c,r:2+random()*4})}
function treffer(e,q,staerke=1){const fx=TEILE.waffe[Z.trag.waffe]?.fx??-1;g.p=2;g.blitz=1;if(!ruhig)beben=8*staerke;const ty=q.y-105*q.k;funken(q.x1-40*q.k,ty,farbe(),e?.voll?34:e?16:5);teile.push({fx,x:q.x1-50*q.k,y:ty,t:0,l:.45,gr:(e?.voll?350:e?250:150)*q.k});if(e?.text)teile.push({text:e.text,x:q.x1-20*q.k,y:q.y-q.u*1.02,vy:-46,t:0,l:1.3,gr:e.voll?26:21})}
const pose=(...p)=>{for(const i of p)if(bogen.p[i]&&i!=null)return i;return 0};
// Nahkampf: vier Spielarten
function nahkampf(e,art){const q=mass(),z=q.x1-(GEGNER[Z.geg].boss?300:255)*q.k,hin=[.3,u=>{m.p=3;m.x=lerp(q.x0,z-30*q.k,weich(u));m.y=-Math.abs(sin(u*9))*9*q.k}],
 schlag=(fr=1,letzter=1)=>[[.17/fr,()=>{m.p=4;m.y=0}],[.24/fr,u=>{m.p=5;m.x=lerp(z-30*q.k,z,weich(u*4))},()=>{treffer(letzter?e:null,q);if(letzter)e?.treffer?.()}]],zurueck=[.36,u=>{m.p=0;m.x=lerp(z,q.x0,weich(u));m.y=-bogenY(u)*46*q.k;if(u>.5&&!e?.tot)g.p=0}];
 if(art==1)return[[.18,u=>{m.p=0;m.x=lerp(q.x0,q.x0+20*q.k,u)}],[.42,u=>{m.p=u<.75?4:5;m.x=lerp(q.x0,z,u);m.y=-bogenY(u)*150*q.k}],[.3,()=>{m.p=5;m.y=0},()=>{treffer(e,q,1.5);e?.treffer?.()}],zurueck];
 if(art==2)return[hin,...schlag(1.5,0),[.12,u=>{m.p=0;m.x=lerp(z,z-60*q.k,u);g.p=0}],[.26,u=>{m.p=1;m.x=lerp(z-90*q.k,z-55*q.k,weich(u*4))},()=>{treffer(e,q);e?.treffer?.()}],zurueck];
 if(art==3)return[[.22,u=>{m.p=3;m.x=lerp(q.x0,q.x0-34*q.k,weich(u))}],[.2,u=>{m.p=5;m.x=lerp(q.x0-34*q.k,W*1.12,u)},()=>{treffer(e,q,1.3);e?.treffer?.()}],[.22,()=>{m.a=0}],[.42,u=>{m.a=1;m.p=u<.85?3:0;m.x=lerp(-W*.12,q.x0,weich(u));m.y=-Math.abs(sin(u*9))*8*q.k;if(!e?.tot)g.p=0}]];
 return[hin,...schlag(),zurueck]}
const wurf=(q,o={})=>flug.push({x0:o.x??q.x0+110*q.k,y0:o.y??q.y-(145+(o.hoch||0))*q.k,x1:q.x1-40*q.k,y1:q.y-100*q.k,t:-(o.warte||0),l:o.l||.26,gr:(o.gr||92)*q.k,bogen:o.bogen||0});
function fernkampf(e,art){const q=mass(),b=F(),ende=[.34,u=>{if(u>.4)m.p=0;if(u>.5&&!e?.tot)g.p=0}],los=o=>()=>wurf(q,o),da=(st=1)=>()=>{treffer(e,q,st);e?.treffer?.()};
 if(art==1)return[[.34,u=>{m.p=b.laden;m.y=-bogenY(u)*5*q.k}],[.12,()=>{m.p=b.wurf},los({hoch:20})],[.12,()=>{m.p=b.laden}],[.12,()=>{m.p=b.wurf;g.p=2},()=>{wurf(q);treffer(null,q,.5)}],[.12,()=>{m.p=b.laden}],[.26,()=>{m.p=b.wurf},los({hoch:-10})],[.1,()=>{},da()],ende];
 if(art==2)return[[.3,()=>{m.p=b.laden}],[.55,()=>{m.p=b.regen},()=>{for(let i=0;i<5;i++)wurf(q,{x:q.x1-(170-i*60)*q.k,y:-40-i*14,warte:i*.06,l:.3})}],[.1,()=>{},da(1.4)],ende];
 if(art==3)return[[.65,u=>{m.p=b.laden;m.x=q.x0+(ruhig?0:sin(u*60)*1.5);if(random()<.5)funken(q.x0+80*q.k,q.y-150*q.k,farbe(),1)}],[.3,u=>{m.p=b.wurf;m.x=q.x0-weich(u*3)*14*q.k},los({gr:170,l:.3})],[.12,()=>{},da(1.6)],[.3,u=>{m.x=lerp(q.x0-14*q.k,q.x0,u);if(u>.4)m.p=0;if(!e?.tot)g.p=0}]];
 return[[.26,()=>{m.p=b.laden}],[.26,()=>{m.p=b.wurf},los()],[.1,()=>{},da()],ende]}
function hieb(e){let art;do art=random()*4|0;while(art==letzteArt);letzteArt=art;const q=mass(),L=(F().art=='nah'?nahkampf:fernkampf)(e,art);if(!e.tot)return folge([...L,[.05,()=>{g.p=0}]]);
 const flucht=random()<.5;return folge([...L,[.55,u=>{g.a=1-u;g.y=-sin(u*2)*50*q.k;g.x=q.x1+u*(flucht?190:50)*q.k}],[.45,u=>{g.a=0;m.p=0;m.y=-Math.abs(sin(u*PI*2))*24*q.k},()=>e.besiegt?.()],
  [.75,u=>{m.p=pose(3);if(F().art=='fern')m.p=0;m.x=lerp(q.x0,W*1.2,u*u);m.y=-Math.abs(sin(u*16))*9*q.k;blende=max(0,u*3-2)}],
  [.12,()=>{blende=1},()=>{Object.assign(Z,e.neu);hintergrund();wetter();e.angekommen?.()}],
  [.7,u=>{const n=mass();blende=max(0,1-u*2.5);m.p=F().art=='nah'?3:0;m.x=lerp(-W*.2,n.x0,weich(u));m.y=-Math.abs(sin(u*14))*9*n.k}],
  [.6,u=>{const n=mass();m.p=0;m.y=0;g.p=0;g.y=0;g.a=min(1,u*2);g.x=lerp(W*1.15,n.x1,weich(u))}]])}
const kreis=u=>sin(u*PI);
function leerlauf(){let i;do i=random()*8|0;while(i==letzteRuhe);letzteRuhe=i;const q=mass(),boss=GEGNER[Z.geg].boss,nah=q.x0+(boss?300:225)*q.k;
 return folge([[[.35,u=>{g.p=1;g.x=lerp(q.x1,nah,weich(u))}],[.4,u=>{m.p=pose(2);m.y=-kreis(u)*22*q.k;m.x=q.x0-18*q.k*kreis(u)}],[.35,u=>{m.p=0;g.p=0;g.x=lerp(nah,q.x1,weich(u))}]],
  F().art=='nah'?nahkampf(null,0):fernkampf(null,0),
  F().art=='nah'?nahkampf(null,2):fernkampf(null,1),
  [[.5,u=>{m.y=-Math.abs(sin(u*PI*2))*30*q.k}]],
  [[.9,()=>{m.d=-1}],[.3,()=>{m.d=1}]],
  [[.6,u=>{g.y=-Math.abs(sin(u*PI*2))*26*q.k}],[.5,u=>{g.p=1;g.x=q.x1-kreis(u)*24*q.k}],[.1,()=>{g.p=0}]],
  [[.4,u=>{g.p=1;g.x=q.x1-kreis(u)*60*q.k}],[.3,u=>{m.p=pose(5,1);m.y=-kreis(u)*70*q.k;g.p=0}],[.1,()=>{m.p=0}]],
  [[2.6,u=>{const x=lerp(-40,W+40,u),y=q.y-q.u*1.05+sin(u*14)*24;spr(X,'falter',x,y,34*q.k+8,{b:.35+.65*Math.abs(sin(T*13))});m.d=x<q.x0?-1:1}],[.1,()=>{m.d=1}]]][i])}
function eule(k){const s=q=>{const a=ATLAS[q];X.drawImage(IMG.eule,a[1],a[2],a[3],a[4],a[7],a[8],a[3]/a[6],a[4]/a[6])},f=sin(T*3)*.2;X.scale(k,k);X.translate(-1024,-745);for(const[id,x,v]of[['fl',845,1],['fr',1203,-1]]){X.save();X.translate(x,480);X.rotate(f*v+(g.p==1?.35*v:0));X.scale(W<620?.5:.65,.8);X.translate(-x,-480);s(id);X.restore()}s('fk')}
function aura(q,vorn){const a=TEILE.aura[Z.trag.aura];if(!a||Z.trag.aura=='nix')return;const y0=q.y+m.y-q.u*.42;for(let i=0;i<9;i++){const w=T*(1+i%3*.12)+i*.7,z=sin(w);if((z>0)!=vorn)continue;const x=m.x+cos(w)*q.u*.52,y=y0+z*q.u*.1+(i%5-2)*q.u*.17;X.globalAlpha=(vorn?.95:.5)*m.a;if(a.b)spr(X,a.b[i%3],x,y,q.u*.085,{r:w*2});else{X.fillStyle=a.c;X.beginPath();const r=(a.gross?3.4:2.2)*q.k*(1.3+sin(T*4+i))+.6;X.arc(x,y,r,0,7);X.fill();if(a.gross){X.globalAlpha*=.25;X.beginPath();X.arc(x,y,r*2.8,0,7);X.fill()}}}X.globalAlpha=1}
function zeichne(){const q=mass();X.setTransform(S,0,0,S,sin(T*70)*beben*S*.6,cos(T*53)*beben*S*.4);if(beben>.2)X.drawImage(bg,-6,-6,W+12,H+12);else X.drawImage(bg,0,0,W,H);
 const schatten=(x,b,a)=>{X.globalAlpha=.36*a;X.fillStyle='#10180c';X.beginPath();X.ellipse(x,q.y,b*q.k,13*q.k,0,0,7);X.fill();X.globalAlpha=1};
 const G=GEGNER[Z.geg],A=ARTEN[G.a],k2=q.u/A.h*A.g,sw=A.luft?sin(T*2.2)*9*q.k-20*q.k:0,at=g.p==0&&!A.luft?1+sin(T*2.1)*.012:1;schatten(g.x,G.boss?130:95,g.a);X.save();X.globalAlpha=g.a;X.translate(g.x,q.y+g.y+sw);X.scale(1+g.blitz*.06,at*(1-g.blitz*.08));if(G.boss){if(g.p==2)X.rotate(.12);eule(k2)}else{const P=A.p[g.p];X.scale(k2,k2);X.drawImage(gegBild(),P[0],P[1],P[2],P[3],-P[4],-P[5],P[2],P[3])}X.restore();
 if(figur){const P=bogen.p[m.p]||bogen.p[0],pi=bogen.p[m.p]?m.p:0,am=m.p==0?1+sin(T*2.6)*.014:1,k=q.u/bogen.h;
  const b=TEILE.begleiter[Z.trag.begleiter];if(b&&Z.trag.begleiter!='nix'&&m.a){const bx=max(22,m.x-q.u*.62)+(b.luft?sin(T*1.3)*12*q.k:0),by=b.luft?q.y-q.u*.82+sin(T*2.1)*12*q.k:q.y+6*q.k;if(b.b){if(!b.luft)schatten(bx,30,1);spr(X,b.b,bx,by,b.h*q.k*1.15,{b:b.luft?.35+.65*Math.abs(sin(T*9)):1+sin(T*3)*.04})}else{X.globalCompositeOperation='lighter';for(const[r,a]of[[22,.25],[11,.5],[5,1]]){X.globalAlpha=a*(.7+.3*sin(T*4));X.fillStyle='#ffe27a';X.beginPath();X.arc(bx,by,r*q.k,0,7);X.fill()}X.globalAlpha=1;X.globalCompositeOperation='source-over'}}
  aura(q,false);schatten(m.x,82,m.a);X.save();X.globalAlpha=m.a;X.translate(m.x,q.y+m.y);X.scale(k*m.d,k*am);X.drawImage(figur,P[0],P[1],P[2],P[3],-P[4],-P[5],P[2],P[3]);const s=TEILE.kopf[Z.trag.kopf],K=bogen.f.kopf[pi];if(s?.b&&K)spr(X,s.b,K[0]-P[4],K[1]-P[5]+10+(bogen.p!=bogen.f.p?(P[5]-bogen.f.p[pi][5]):0),s.h*bogen.h/268,{r:s.r});X.restore();aura(q,true)}
 for(const p of flug){if(p.t<0)continue;const u=p.t/p.l,x=lerp(p.x0,p.x1,u),y=lerp(p.y0,p.y1,u),r=Math.atan2(p.y1-p.y0,p.x1-p.x0),[d,i]=F().schuss||['symbole',5],s=d=='effekte'?340:128,n=d=='effekte'?3:4;X.globalCompositeOperation='lighter';const gl=X.createRadialGradient(x,y,0,x,y,p.gr*.7);gl.addColorStop(0,farbe());gl.addColorStop(1,'rgba(0,0,0,0)');X.globalAlpha=.7;X.fillStyle=gl;X.beginPath();X.arc(x,y,p.gr*.7,0,7);X.fill();X.globalAlpha=1;X.globalCompositeOperation='source-over';X.save();X.translate(x,y);X.rotate(d=='effekte'?r:T*9);X.drawImage(IMG[d],i%n*s,(i/n|0)*s,s,s,-p.gr/2,-p.gr/2,p.gr,p.gr);X.restore()}
 for(const p of teile){const u=p.t/p.l;X.globalAlpha=1-u*u;if(p.text){X.font=`800 ${p.gr}px "Alegreya Sans","Trebuchet MS",sans-serif`;X.textAlign='center';X.lineWidth=5;X.strokeStyle='#1c3328';X.strokeText(p.text,min(W-60,p.x),p.y);X.fillStyle='#ffe08a';X.fillText(p.text,min(W-60,p.x),p.y)}else if(p.fx!=null){if(p.fx<0){X.strokeStyle='#fffbe9';X.lineWidth=9*(1-u);X.beginPath();X.arc(p.x-p.gr*.2,p.y,p.gr*.36,-1.1,-1.1+2.3*min(1,u*3));X.stroke()}else{const r=p.gr*(.65+.45*min(1,u*3));X.drawImage(IMG.effekte,p.fx%3*340,(p.fx/3|0)*340,340,340,p.x-r/2,p.y-r/2,r,r)}}else{X.fillStyle=p.c;X.beginPath();X.arc(p.x,p.y,p.r*(1-u),0,7);X.fill()}}
 const w=Z.wetter;for(const p of tropfen){if(w=='regen'){X.globalAlpha=.4;X.strokeStyle='#d5e8f2';X.lineWidth=1.3;X.beginPath();X.moveTo(p.x,p.y);X.lineTo(p.x-3,p.y+15*p.s);X.stroke()}else if(w=='schnee'){X.globalAlpha=.85;X.fillStyle='#fff';X.beginPath();X.arc(p.x,p.y,1.8*p.s+.6,0,7);X.fill()}else if(w=='laub'){X.globalAlpha=.95;spr(X,p.b,p.x,p.y,15*p.s,{r:T*1.5*p.s+p.q})}else{X.globalAlpha=(zeit=='nacht'||w=='lichter'?.8:.35)*(.5+.5*sin(T*1.6+p.q*3));X.fillStyle='#ffd98a';X.beginPath();X.arc(p.x,p.y,w=='lichter'?3:2.2,0,7);X.fill()}}
 X.globalAlpha=1;if(blende>0){X.setTransform(S,0,0,S,0,0);X.globalAlpha=min(1,blende);X.fillStyle='#1c3328';X.fillRect(0,0,W,H);X.globalAlpha=1}}
let alt=0;function bild(t){requestAnimationFrame(bild);schritt(min(.05,(t-alt)/1000||0));alt=t}
function schritt(d){if(!fertig)return;T+=ruhig?0:d;zeichne();if(!lauf){if(queue.length)lauf={f:hieb(queue.shift()),t:0};else if(!ruhig&&(ruhe-=d)<0){ruhe=2.5+random()*4;lauf={f:leerlauf(),t:0,frei:1}}}
 if(lauf){lauf.t+=d*min(12,1+queue.length*.8);if(lauf.f(lauf.t)){lauf=null;blende=0;if(!queue.length)ruhe=max(ruhe,2);stell()}}
 beben=max(0,beben-d*36);g.blitz=max(0,g.blitz-d*5);for(const p of teile){p.t+=d;if(p.text)p.y+=p.vy*d;else if(p.vx){p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=520*d}}for(let i=teile.length;i--;)if(teile[i].t>teile[i].l)teile.splice(i,1);for(const p of flug)p.t+=d;for(let i=flug.length;i--;)if(flug[i].t>flug[i].l)flug.splice(i,1);
 if(!ruhig)for(const p of tropfen){const w=Z.wetter,v={regen:640,schnee:38,laub:34}[w];if(v){p.y+=v*p.s*d;p.x+=(w=='regen'?-90:sin(T+p.q)*22)*d}else{p.x+=sin(T*.4+p.q)*14*d;p.y+=cos(T*.6+p.q*2)*10*d}if(p.y>H+20){p.y=-20;p.x=random()*W}if(p.x<-20)p.x=W+10;if(p.x>W+20)p.x=-10}}
// Bildchen für die Ausrüstungsleiste
async function probe(fach,id){const[c,x]=leinwand(80,80),t=TEILE[fach][id],f=F();if(fach=='figur'||fach=='gewand'){const fig=fach=='figur'?FIGUREN[id]:t.nur?FIGUREN[t.nur]:f,r=t.nur&&RUESTUNG[id],b=r?r.bild:fig.bild;await lade(b);const P=(r?r.p:fig.p)[0],k=76/max(P[2],P[3]),dx=40-P[2]*k/2,dy=40-P[3]*k/2,z=q=>x.drawImage(q,P[0],P[1],P[2],P[3],dx,dy,P[2]*k,P[3]*k);z(IMG[b]);if(t.c){const L=[[fig.kleid,t.c]];if(fig.kleid2)L.push([fig.kleid2,t.c2]);for(const[n,c]of L){await lade(n);z(faerbe(IMG[n],c))}}}
 else if(fach=='waffe'){if(t.fx<0){x.strokeStyle='#fffbe9';x.lineWidth=7;x.beginPath();x.arc(28,40,24,-1.1,1.2);x.stroke()}else x.drawImage(IMG.effekte,t.fx%3*340,(t.fx/3|0)*340,340,340,2,2,76,76)}
 else if(fach=='aura'&&id!='nix'){for(let i=0;i<8;i++){const w=i*.785;if(t.b)spr(x,t.b[i%3],40+cos(w)*26,48+sin(w)*26,20,{r:w});else{x.fillStyle=t.c;x.beginPath();x.arc(40+cos(w)*26,40+sin(w)*26,t.gross?6:4,0,7);x.fill()}}}
 else if(t.b)spr(x,t.b,40-(ATLAS[t.b][5]*2-ATLAS[t.b][3])*0,72,min(64,66*ATLAS[t.b][4]/ATLAS[t.b][3]));else if(id=='licht'){x.fillStyle='#ffe27a';x.globalAlpha=.4;x.beginPath();x.arc(40,40,26,0,7);x.fill();x.globalAlpha=1;x.beginPath();x.arc(40,40,11,0,7);x.fill()}else{x.strokeStyle='#ffffff88';x.lineWidth=5;x.beginPath();x.arc(40,40,20,0,7);x.moveTo(26,54);x.lineTo(54,26);x.stroke()}return c}
const da=Promise.all(['kaefer','motte','schnecke','eule','wiese','tag','nacht','baeume','effekte','symbole','vorne','klein','pflanzen','kulisse'].map(lade)).then(async()=>{await anziehen();fertig=true;groesse();requestAnimationFrame(bild)});
const ro=new ResizeObserver(groesse);ro.observe($('szene'));setInterval(()=>{if(fertig&&zeit!=tageszeit())hintergrund()},60000);
return{da,probe,schritt,hieb:e=>{queue.push(e);if(lauf?.frei){lauf=null;stell()}},setze(z){queue=[];lauf=null;blende=0;flug.length=0;const neu=z.ort!=Z.ort||z.wetter!=Z.wetter||z.geg!=Z.geg;Z={...z,trag:{...z.trag}};if(fertig){if(neu){hintergrund();wetter()}stell();anziehen()}},trage(t){Z.trag={...t};return anziehen()},get lage(){return{...Z,mp:m.p,gp:g.p,mx:m.x/W,warten:queue.length+(lauf?1:0)}},_test:(art,e)=>{letzteArt=-1;lauf={f:folge([...(F().art=='nah'?nahkampf:fernkampf)(e||{text:'+10'},art),[.05,()=>g.p=0]]),t:0}}}
})();
