// Prüft die App im echten Browser. Aufruf: node tests/pruefung.js [Ordner der App]. Braucht Playwright.
const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm'),A=path.resolve(process.argv[2]||path.join(__dirname,'..')),B=process.env.BILDER;
let pw;for(const p of['playwright','/opt/node-tools/node_modules/playwright'])try{pw=pw||require(p)}catch{}
let gut=0,schlecht=0;const ok=(b,t)=>{b?gut++:(schlecht++,console.log('FEHLER',t))};
const c={Date};vm.createContext(c);vm.runInContext(fs.readFileSync(A+'/sprache.js','utf8')+';this.d=deute;this.t=teile;this.a=abhakText;this.f=finde',c);
const J=new Date(2026,11,25,20),d=(s,...e)=>{const r=c.d(s,J);ok([r.t,r.d.slice(5),r.z,r.w].join('|')==e.join('|'),s+' => '+[r.t,r.d.slice(5),r.z,r.w].join('|'))};
d('Morgen um 10 Uhr Oma anrufen','Oma anrufen','12-26','10:00','');d('am Montagabend Sport','Sport','12-28','abends','');d('jeden Morgen lüften','Lüften','12-25','morgens','tag');d('jeden Tag Blumen gießen','Blumen gießen','12-25','','tag');d('jeden Montag um 18 Uhr Training','Training','12-28','18:00','woche');d('jeden Freitag putzen','Putzen','12-25','','woche');d('Müll morgen früh rausbringen','Müll rausbringen','12-26','früh','');d('Am Morgen joggen','Am Morgen joggen','12-25','','');d('Übermorgen Paket abholen.','Paket abholen','12-27','','');d('Jede Woche Bad putzen','Bad putzen','12-25','','woche');
ok(c.t('Milch kaufen und dann Oma anrufen').length==2,'teilen');ok(c.a('hake Milch ab')=='Milch','abhaken');
const typ={'.webp':'image/webp','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json','.html':'text/html'};
const srv=http.createServer((q,r)=>{const f=path.join(A,q.url.split('?')[0]=='/'?'index.html':path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,x)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',typ[path.extname(f)]||'text/plain');r.end(x)})}).listen(0);
const K='todo-quest',lies=p=>p.evaluate(k=>JSON.parse(localStorage[k]),K);
(async()=>{const b=await pw.chromium.launch(),url=`http://localhost:${srv.address().port}/`;
await Promise.all([['handy',390,844,14],['klein',360,640,7],['breit',1280,760,18],['quer',844,390,21],['mittel',720,800,12]].map(async([n,w,h,st])=>{const x=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await x.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(false,n+' '+e.message));await p.clock.install({time:new Date(2026,11,25,st)});await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 let bi=0;const bild=()=>B&&p.screenshot({path:`${B}/${n}${bi++}.jpg`,type:'jpeg',quality:80});
 await p.goto(url);await p.evaluate(()=>Szene.da);await p.locator('#figwahl button').nth(1).click();await p.fill('#figname','Quakbert');await p.click('.los');await p.clock.runFor(400);await bild();
 ok((await p.textContent('#stufe'))=='Quakbert',n+' Name');
 await p.fill('#neu','jeden Tag Zähne putzen');await p.press('#neu','Enter');let s=await lies(p);ok(s.a.at(-1).w=='tag',n+' Wiederholung');
 await p.locator('.hak[aria-label="Zähne putzen"]').click();await p.clock.runFor(900);await bild();await p.clock.runFor(1500);s=await lies(p);ok(s.a.filter(a=>a.t=='Zähne putzen').length==2&&s.a.at(-1).d=='2026-12-26',n+' Folgeaufgabe');
 await p.click('#tz');s=await lies(p);ok(s.a.filter(a=>a.t=='Zähne putzen').length==1&&s.hp==2&&s.xp==0,n+' Rückgängig');
 const start=s.hab.length;await p.locator('.hak').first().click();await p.clock.runFor(2600);await p.locator('.hak').first().click();await p.clock.runFor(6500);await bild();s=await lies(p);
 ok(s.siege==1&&s.hab.length==start+1&&s.ort!='wiese',n+' Beute und neuer Ort');const l=await p.evaluate(()=>Szene.lage);ok(l.geg==s.geg&&l.ort==s.ort,n+' Bild passt zum Stand');
 await p.click('#ruestb');await p.locator('#faecher button').nth(1).click();await p.locator('#stuecke button',{hasText:'Moosgewand'}).click();await p.clock.runFor(200);await bild();await p.click('#ruestb');s=await lies(p);ok(s.trag.gewand=='moos',n+' Kleidung');
 await p.locator('.txt').first().click();await p.selectOption('#ed-wieder','woche');await p.click('.ed .gut');s=await lies(p);ok(s.a.some(a=>a.w=='woche'),n+' Wiederholung im Bearbeiten');
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' keine Seitwärtsleiste');
 // lange spielen: alles finden, auch die Eule besiegen
 if(n=='breit'||n=='handy'){let eule=0;for(let i=0;i<150;i++){await p.fill('#neu','Aufgabe '+i);await p.press('#neu','Enter');await p.locator(`.hak[aria-label="Aufgabe ${i}"]`).click();if(i%10==9)await p.clock.runFor(4000);eule+=(await p.evaluate(k=>JSON.parse(localStorage[k]).geg,K))=='eule'}await p.clock.runFor(30000);s=await lies(p);const alle=await p.evaluate(()=>Object.values(TEILE).reduce((a,t)=>a+Object.keys(t).length,0));console.log(n,'nach 150 Aufgaben:',s.siege,'Siege, Stufe',s.stufe,'Stücke',s.hab.length+'/'+alle);ok(eule>0&&s.siege>30,n+' langes Spiel');
  const lg=await p.evaluate(()=>Szene.lage);ok(lg.geg==s.geg&&lg.ort==s.ort,n+' Bild holt auf');await bild();
  await p.setInputFiles('#einlesen',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await p.waitForTimeout(100);ok((await lies(p)).siege==s.siege,n+' falsche Sicherung abgelehnt');
  await p.setInputFiles('#einlesen',{name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...s,name:'Neu',siege:1}))});await p.waitForTimeout(100);ok((await lies(p)).name=='Neu',n+' Sicherung eingelesen')}
 await p.reload();await p.evaluate(()=>Szene.da);ok(await p.locator('#start').isHidden(),n+' Stand bleibt');await x.close()}));
// alter Stand aus der ersten Probe
{const x=await b.newContext({serviceWorkers:'block'}),p=await x.newPage();await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await p.addInitScript(()=>{if(!localStorage['todo-quest'])localStorage['miras-tagewerk']=JSON.stringify({a:[{id:'1',t:'Alte Aufgabe',d:'2026-12-20',z:'',done:0,xp:0}],stufe:4,xp:30,m:1,hp:2,hab:['u:nacht','k:frost'],trag:{u:'nacht',k:'frost'},siege:5})});await p.goto(url);const s=await p.evaluate(()=>[document.getElementById('xp').textContent,document.querySelector('.txt').textContent]);ok(s[0].includes('Stufe 4')&&s[1].includes('Alte Aufgabe'),'Umzug alter Stand '+s);await x.close()}
// ohne Netz
{const x=await b.newContext(),p=await x.newPage();await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.evaluate(()=>Szene.da);await p.waitForTimeout(800);await x.setOffline(true);await p.reload();await p.evaluate(()=>Szene.da);ok(await p.evaluate(()=>!!document.querySelector('.hak')),'ohne Netz');await x.close()}
await b.close();srv.close();console.log(gut+' geprüft, '+schlecht+' Fehler');process.exit(schlecht?1:0)})();
