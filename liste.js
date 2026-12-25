// Aufgabenliste, Fortschritt, Beute und Spracheingabe. Alles liegt im Speicher dieses Browsers.
{const $=i=>document.getElementById(i),KEY='todo-quest',ALT='miras-tagewerk',SELTEN=['','','Selten','Prächtig'];
let n=0;const neu=(t,plus=0,z='',w='')=>({id:Date.now().toString(36)+(n++),t,d:tagStr(plus),z,w,done:0,xp:0}),zieh=(a,ohne)=>{const b=a.filter(x=>x!=ohne);return b[Math.random()*b.length|0]};
const start=()=>({v:2,name:'',a:[neu('Wäsche aufhängen'),neu('Zahnarzt anrufen',0,'10:00'),neu('Milch und Brot kaufen'),neu('Blumen gießen',0,'','tag'),neu('Paket zur Post bringen',1)].map(x=>({...x,b:1})),stufe:1,xp:0,siege:0,eicheln:0,hp:2,max:2,geg:'panzerkaefer',ort:'wiese',wetter:'klar',hab:[...START],trag:{figur:'maus',gewand:'reise',waffe:'normal',kopf:'nix',begleiter:'nix',aura:'nix'}});
const pruefe=s=>s&&typeof s=='object'&&Array.isArray(s.a)&&Array.isArray(s.hab)&&s.trag&&s.v==2;
// Spielstand auf Lücken prüfen, damit auch ältere Sicherungen laufen
function heil(s){const b=start(),r={...b,...s};r.a=r.a.filter(a=>a&&typeof a.t=='string').map(a=>({id:String(a.id||Math.random()),t:a.t,d:/^\d{4}-\d\d-\d\d$/.test(a.d)?a.d:tagStr(),z:String(a.z||''),w:['tag','woche'].includes(a.w)?a.w:'',done:+a.done||0,xp:+a.xp||0,...(a.b?{b:1}:{}),...(a.folge?{folge:a.folge}:{})}));for(const k of['stufe','xp','siege','eicheln','hp','max'])r[k]=Number.isFinite(+r[k])?+r[k]:b[k];r.stufe=Math.max(1,r.stufe);if(!GEGNER[r.geg]){r.geg=b.geg;r.hp=r.max=2}if(!ORTE[r.ort])r.ort=b.ort;if(!(r.wetter in WETTER))r.wetter='klar';r.name=String(r.name||'').slice(0,16);r.hab=[...new Set([...START,...r.hab])].filter(x=>{const[f,i]=String(x).split(':');return TEILE[f]?.[i]});r.trag={...b.trag,...r.trag};for(const f in b.trag)if(!r.hab.includes(f+':'+r.trag[f]))r.trag[f]=b.trag[f];return r}
function umzug(){try{const s=JSON.parse(localStorage[ALT]);if(!s?.a)return;const r=start(),K={'u:nacht':'gewand:nacht','u:beere':'gewand:beere','k:frost':'waffe:frost','k:mond':'waffe:mond'};r.a=s.a;r.stufe=s.stufe;r.xp=Math.min(s.xp,49+s.stufe*25);r.siege=s.siege;r.hab.push(...s.hab.map(x=>K[x]).filter(Boolean));return r}catch{}}
let S;try{const s=JSON.parse(localStorage[KEY]);if(pruefe(s))S=heil(s)}catch{}S=S||(m=>m&&heil(m))(umzug())||start();
let offen=null,zurueck=null,aufDone=false,aufSich=false,fach='figur';const weg=new Set;
const sichern=()=>{try{localStorage[KEY]=JSON.stringify(S)}catch{}},bedarf=()=>50+S.stufe*25,lage=()=>({geg:S.geg,ort:S.ort,wetter:S.wetter,trag:S.trag});
const el=(t,k,s)=>{const e=document.createElement(t);if(k)e.className=k;if(s!=null)e.textContent=s;return e},knopf=(t,k,f)=>{const b=el('button',k,t);b.type='button';b.onclick=f;return b};
const HAKEN='<i><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" stroke-width="3.5"/></svg></i>',heldName=()=>S.name||FIGUREN[S.trag.figur].n;
function tagName(d){if(d==tagStr(1))return'morgen';const[j,m,t]=d.split('-').map(Number),x=new Date(j,m-1,t),w=(x-new Date)/864e5;return w<6?x.toLocaleDateString('de-DE',{weekday:'long'}):x.toLocaleDateString('de-DE',{day:'numeric',month:'short'})}
function kopf(){$('stufe').textContent=heldName();$('xp').textContent='Stufe '+S.stufe+', '+S.xp+'/'+bedarf()+' XP';$('xpb').style.width=100*S.xp/bedarf()+'%'}
function gegner(hp=S.hp,mx=S.max,id=S.geg){$('mname').textContent=GEGNER[id].n;$('mtext').textContent=hp==1?'noch 1 Aufgabe':'noch '+hp+' Aufgaben';$('leben').replaceChildren(...Array.from({length:mx},(_,i)=>el('i',i<hp?'v':'')))}
function zeile(a){const li=el('li',a.done?'ok':weg.has(a.id)?'weg':'');if(offen==a.id){const d=el('div','ed'),i=el('input');i.value=a.t;i.id='ed-text';i.setAttribute('aria-label','Aufgabe ändern');const fertig=()=>{if(i.value.trim())a.t=i.value.trim();offen=null;sichern();male()};i.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();fertig()}if(e.key=='Escape'){offen=null;male()}};
  const tag=el('input');tag.type='date';tag.id='ed-tag';tag.value=a.d;tag.setAttribute('aria-label','Tag');tag.onchange=()=>{if(tag.value)a.d=tag.value};const uhr=el('input');uhr.type='time';uhr.id='ed-zeit';uhr.value=/^\d/.test(a.z)?a.z.padStart(5,'0'):'';uhr.setAttribute('aria-label','Uhrzeit');uhr.onchange=()=>a.z=uhr.value;const w=el('select');w.id='ed-wieder';w.setAttribute('aria-label','Wiederholung');for(const[v,t]of[['','Einmalig'],['tag','Jeden Tag'],['woche','Jede Woche']]){const o=el('option','',t);o.value=v;w.append(o)}w.value=a.w||'';w.onchange=()=>a.w=w.value;
  const auf=p=>()=>{a.d=tagStr(p);fertig()},r=el('div');r.append(knopf('Heute','',auf(0)),knopf('Morgen','',auf(1)),tag,uhr,w);const r2=el('div');r2.append(knopf('Fertig','gut',fertig),knopf('Löschen','rot',()=>{merke();S.a=S.a.filter(x=>x!=a);offen=null;sichern();male();toast('Gelöscht: '+a.t)}));d.append(i,r,r2);li.append(d);return li}
 const h=el('button','hak');h.type='button';h.innerHTML=HAKEN;h.setAttribute('role','checkbox');h.setAttribute('aria-checked',!!a.done);h.setAttribute('aria-label',a.t);h.onclick=()=>a.done?wieder(a):abhaken(a);
 const t=knopf('','txt',()=>{offen=a.id;male();$('ed-text')?.focus()});t.append(el('span','',a.t));const w=a.done?'':[a.d>tagStr()?tagName(a.d):'',a.z,{tag:'täglich',woche:'wöchentlich'}[a.w]].filter(Boolean).join(', ');if(w)t.append(el('em','',w));li.append(h,t);return li}
function male(){const o=S.a.filter(a=>!a.done||weg.has(a.id)),zeit=a=>/^\d/.test(a.z)?a.z.padStart(5,'0'):'99',h=o.filter(a=>a.d<=tagStr()),sp=o.filter(a=>a.d>tagStr()).sort((x,y)=>x.d.localeCompare(y.d)||zeit(x).localeCompare(zeit(y))),f=S.a.filter(a=>a.done&&!weg.has(a.id)).sort((x,y)=>y.done-x.done),R=$('rolle'),y=R.scrollTop,kinder=[];
 $('zahl').textContent=h.filter(a=>!a.done).length+' offen';
 if(S.a.some(a=>a.b&&!a.done)){const d=el('div');d.id='bsp';d.append(el('span','','Das sind Beispiele zum Ausprobieren.'),knopf('Leeren','k',()=>{merke();S.a=S.a.filter(a=>!a.b);sichern();male();toast('Beispiele entfernt')}));kinder.push(d)}
 const ul=l=>{const u=el('ul');u.append(...l.map(zeile));return u};if(h.length)kinder.push(ul(h));else{const p=el('p','','Für heute ist nichts offen. '+heldName()+' hält Wache.');p.id='leer';kinder.push(p)}
 if(sp.length)kinder.push(el('h2','','Später'),ul(sp));
 if(f.length){const d=el('details');d.open=aufDone;d.ontoggle=()=>aufDone=d.open;d.append(el('summary','','Erledigt ('+f.length+')'),ul(f.slice(0,50)));kinder.push(d)}
 const s=el('details');s.open=aufSich;s.ontoggle=()=>aufSich=s.open;const b=el('div','sich');b.append(el('p','','Deine Aufgaben liegen nur in diesem Browser. Mit einer Sicherung nimmst du sie auf ein anderes Gerät mit.'),knopf('Sicherung speichern','k',speichern),knopf('Sicherung einlesen','k',()=>$('einlesen').click()));s.append(el('summary','','Sicherung'),b);kinder.push(s);
 R.replaceChildren(...kinder);R.scrollTop=y}
async function speichern(){const t=JSON.stringify(S);if(window.claude||self!=top){try{await navigator.clipboard.writeText(t);toast('Sicherung kopiert. Füge sie in eine Notiz ein.',false)}catch{toast('Kopieren ist hier nicht möglich.',false)}return}const a=el('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download='todo-quest-'+tagStr()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Sicherung gespeichert',false)}
$('einlesen').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const s=JSON.parse(await f.text());if(!pruefe(s))throw 0;const h=heil(s);merke();S=h;sichern();alles();toast('Sicherung eingelesen')}catch{toast('Diese Datei ist keine Sicherung von To-do-Quest.',false)}};
function alles(){Szene.setze(lage());kopf();gegner();male();leiste()}
function merke(){zurueck=JSON.stringify(S)}
let tto;function toast(t,mit=true){$('tt').textContent=t;$('tz').hidden=!mit;$('toast').classList.remove('zu');clearTimeout(tto);tto=setTimeout(()=>$('toast').classList.add('zu'),6000)}
$('tz').onclick=()=>{if(!zurueck)return;S=JSON.parse(zurueck);zurueck=null;weg.clear();sichern();clearTimeout(fto);$('fund').classList.remove('an');alles();$('toast').classList.add('zu')};
let fto,oto;function fund(t,k){const f=$('fund');f.replaceChildren(t,el('small','',k));f.classList.add('an');clearTimeout(fto);fto=setTimeout(()=>f.classList.remove('an'),4200)}
function ortsschild(id){$('ort').textContent=ORTE[id].n;$('ort').classList.add('an');clearTimeout(oto);oto=setTimeout(()=>$('ort').classList.remove('an'),2200)}
// Beute: noch nicht gefundene Stücke, seltene kommen seltener, nach der Eule eher prächtige
function beute(boss){const l=Object.entries(TEILE).flatMap(([f,t])=>Object.entries(t).filter(([i])=>!S.hab.includes(f+':'+i)).map(([i,q])=>({k:f+':'+i,f,q,g:boss?q.s*q.s:[0,6,3,1][q.s]})));let r=Math.random()*l.reduce((a,b)=>a+b.g,0);for(const x of l)if((r-=x.g)<=0)return x;return l[0]}
function naechster(){const boss=S.siege%6==5,winter=[11,0,1].includes(new Date().getMonth()),g={...WETTER,...(winter?{schnee:3,laub:1}:{})};let r=Math.random()*Object.values(g).reduce((a,b)=>a+b),w='klar';for(const k in g)if((r-=g[k])<=0){w=k;break}
 S.geg=boss?'eule':zieh(Object.keys(GEGNER).filter(k=>!GEGNER[k].boss),S.geg);S.ort=zieh(Object.keys(ORTE),S.ort);S.wetter=w;S.max=S.hp=boss?5:2+(Math.random()*2|0)}
function folgetag(a){let p=1;if(a.w=='woche'){const[j,m,t]=a.d.split('-').map(Number);let x=a.d;for(let i=7;x<=tagStr();i+=7)x=tagStr(i,new Date(j,m-1,t));return x}return tagStr(p)}
function abhaken(a){merke();a.done=Date.now();weg.add(a.id);setTimeout(()=>{weg.delete(a.id);male()},700);
 if(a.w&&!a.folge){const f={...a,id:neu('').id,done:0,xp:0,d:folgetag(a)};delete f.b;a.folge=f.id;S.a.push(f)}
 if(a.xp){sichern();male();toast('Erledigt: '+a.t);return}a.xp=1;const voll=Math.random()<.16,plus=voll?20:10;let tot=false,meldung;S.xp+=plus;S.hp--;const hp=S.hp,mx=S.max,altG=S.geg;
 if(S.hp<=0){tot=true;const boss=GEGNER[S.geg].boss;S.siege++;S.xp+=boss?60:20;const b=beute(boss);if(b){S.hab.push(b.k);meldung=b.f=='figur'?[b.q.n+' schließt sich dir an','Wähle unter Ausrüstung, wer kämpft']:[b.q.n+' gefunden',(SELTEN[b.q.s]?SELTEN[b.q.s]+', ':'')+FACH[b.f]]}else{S.eicheln+=boss?5:1;meldung=[GEGNER[altG].n+' besiegt','Du hast '+S.eicheln+(S.eicheln==1?' Eichel':' Eicheln')]}naechster()}
 let auf=false;while(S.xp>=bedarf()){S.xp-=bedarf();S.stufe++;auf=true}
 const st=S.stufe,g=lage(),nh=S.hp,nm=S.max;Szene.hieb({tot,voll,text:voll?'Volltreffer! +20':'+10 XP',neu:{geg:g.geg,ort:g.ort,wetter:g.wetter},treffer(){gegner(hp,mx,altG);kopf();if(!tot&&auf)fund('Stufe '+st,heldName()+' ist stärker geworden')},besiegt(){if(auf)meldung[1]+='. Stufe '+st+' erreicht';fund(...meldung);leiste()},angekommen(){gegner(nh,nm,g.geg);ortsschild(g.ort)}});
 sichern();male();toast('Erledigt: '+a.t)}
function wieder(a){merke();a.done=0;if(a.folge){S.a=S.a.filter(x=>x.id!=a.folge||x.done);delete a.folge}sichern();male();toast('Wieder offen: '+a.t)}
function eintragen(roh){const s=roh.trim();if(!s)return;const ab=abhakText(s);if(ab){const a=finde(S.a.filter(x=>!x.done),ab);if(a){abhaken(a);man={};vorschau('');return}}
 const T=teile(s);if(!T.length)return;merke();const l=T.map(x=>{const{leer,...q}=deute(x);return{...neu(''),...q,...(T.length==1?man:{})}});man={};vorschau('');S.a.push(...l);sichern();male();toast(l.length>1?l.length+' Aufgaben eingetragen':'Eingetragen'+(l[0].d>tagStr()?' für '+tagName(l[0].d):'')+': '+l[0].t);if(l[0].d<=tagStr())[...$('rolle').querySelectorAll(':scope>ul:first-of-type li')].pop()?.scrollIntoView({block:'nearest'});try{navigator.storage?.persist?.()}catch{}}
// Einstellungen unter der Eingabe: zeigen sofort, was erkannt wurde, und lassen sich antippen. man = von Hand gesetzt, hat Vorrang
let man={},hoert=false,roh='';
function vorschau(t){roh=t;const s=t.trim(),z=$('wann'),T=teile(s),ab=s&&abhakText(s),a=ab&&finde(S.a.filter(x=>!x.done),ab),text=a?'Hakt ab: '+a.t:T.length>1?T.length+' Aufgaben':'';z.hidden=!s&&!hoert&&!Object.keys(man).length;
 const q={d:tagStr(),z:'',w:'',...(s?deute(s):{}),...man};for(const[id,l,an]of[['cd',q.d==tagStr()?'Heute':(n=>n[0].toUpperCase()+n.slice(1))(tagName(q.d)),q.d!=tagStr()],['cz',q.z?(/^\d/.test(q.z)?q.z+' Uhr':q.z):'Uhrzeit',!!q.z],['cw',{tag:'Jeden Tag',woche:'Jede Woche'}[q.w]||'Einmalig',!!q.w]]){$(id).hidden=!!text;$(id).firstChild.textContent=l;$(id).classList.toggle('an',an)}
 $('wtext').hidden=!text;$('wtext').textContent=text;$('wtag').value=q.d;$('wzeit').value=/^\d/.test(q.z)?q.z.padStart(5,'0'):'';$('wwieder').value=q.w}
$('wtag').onchange=e=>{man.d=e.target.value||tagStr();vorschau(roh)};$('wzeit').onchange=e=>{man.z=e.target.value;vorschau(roh)};$('wwieder').onchange=e=>{man.w=e.target.value;vorschau(roh)};
$('neu').oninput=()=>{if(!$('neu').value)man={};vorschau($('neu').value)};
// Beim Sprechen wandern Zeitangaben aus dem Text in die Einstellungen
function mitschreiben(t){const s=t.trim(),q=s&&deute(s);$('neu').value=!s||teile(s).length>1||abhakText(s)?s:q.leer?'':q.t;$('neu').scrollLeft=1e5;vorschau(s)}
function gesprochen(t){const q=deute(t);if(teile(t).length<2&&q.leer){man={d:q.d,z:q.z,w:q.w};$('neu').value='';vorschau('');hinweis('Den Zeitpunkt habe ich. Was steht dann an?');return}$('neu').value='';eintragen(t)}
$('f').onsubmit=e=>{e.preventDefault();const t=$('neu').value;if(!t.trim())return;$('neu').value='';hinweis('');eintragen(t)};
// Sprache
const hinweis=t=>{$('hin').textContent=t;$('hin').hidden=!t},mik=Mikrofon({feld:$('neu'),hinweis,live:mitschreiben,zustand:an=>{hoert=an;vorschau(roh);$('mik').classList.toggle('an',an);$('mik').setAttribute('aria-pressed',an)},fertig:gesprochen});
$('mik').onclick=()=>mik.taste();
// Ausrüstung
function leiste(){$('faecher').replaceChildren(...Object.entries(FACH).map(([f,t])=>{const alle=Object.keys(TEILE[f]).length,da=S.hab.filter(x=>x.startsWith(f+':')).length,b=knopf(t+' '+da+'/'+alle,'',()=>{fach=f;leiste()});b.setAttribute('aria-pressed',f==fach);return b}));
 const L=Object.entries(TEILE[fach]).map(([id,q])=>{const da=S.hab.includes(fach+':'+id),passt=!q.nur||q.nur==S.trag.figur,b=knopf('','',()=>{S.trag[fach]=id;Szene.trage(S.trag);sichern();kopf();leiste()}),s=el('span','',da?q.n:'Noch zu finden');b.disabled=!da||!passt;b.setAttribute('aria-pressed',S.trag[fach]==id);const klein=da?(!passt?'nur für die '+FIGUREN[q.nur].n:SELTEN[q.s]):SELTEN[q.s];if(klein)s.append(el('small','',klein));if(da){const platz=el('canvas');b.append(platz);Szene.da.then(()=>Szene.probe(fach,id)).then(c=>platz.replaceWith(c))}b.append(s);return[da,b]});
 if(fach=='figur')L.push([true,knopf('Name ändern','',()=>beginn(true))]);$('stuecke').replaceChildren(...L.sort((a,b)=>b[0]-a[0]).map(x=>x[1]))}
const klappe=z=>{$('ruest').hidden=!z;$('ruestb').setAttribute('aria-expanded',z);$('ruestb').textContent=z?'Schließen':'Ausrüstung'};$('ruestb').onclick=()=>klappe($('ruest').hidden);
// Erster Start und Umbenennen
function beginn(){let w=S.trag.figur;$('figname').value=S.name;const m=()=>$('figwahl').replaceChildren(...S.hab.filter(x=>x.startsWith('figur:')).map(x=>{const id=x.slice(6),b=knopf('','',()=>{w=id;m()}),p=el('canvas');b.setAttribute('role','radio');b.setAttribute('aria-checked',w==id);b.append(p,FIGUREN[id].n);Szene.probe('figur',id).then(c=>p.replaceWith(c));return b}));m();$('start').hidden=false;
 $('sf').onsubmit=e=>{e.preventDefault();S.name=$('figname').value.trim().slice(0,16);S.trag.figur=w;S.begonnen=1;sichern();$('start').hidden=true;Szene.trage(S.trag);kopf();male();leiste()}}
alles();if(!S.begonnen)beginn();
let tag=tagStr();const neuerTag=()=>{if(tag!=tagStr()){tag=tagStr();if(!offen)male()}};setInterval(neuerTag,60000);document.addEventListener('visibilitychange',neuerTag);
// Zwei offene Fenster: der jüngere Stand gewinnt
addEventListener('storage',e=>{if(e.key==KEY&&e.newValue&&!offen)try{const s=JSON.parse(e.newValue);if(pruefe(s)){S=heil(s);alles()}}catch{}});
if('serviceWorker'in navigator&&!window.claude&&self==top&&location.protocol!='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
const h=window.claude?.hot;if(h?.snapshot)h.snapshot(()=>({neu:$('neu').value}));h?.ready?.(d=>{if(d?.neu)$('neu').value=d.neu});
}
