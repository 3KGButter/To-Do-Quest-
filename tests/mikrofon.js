// Stellt nach, wie sich die Spracherkennung verschiedener Browser verhält. Aufruf: node tests/mikrofon.js
const fs=require('fs'),vm=require('vm'),path=require('path');let fehler=0;const code=fs.readFileSync(path.join(__dirname,'../mikrofon.js'),'utf8');
function bau(ablauf){let t=1e6,uhr=[],n=0,aktiv=0,maxAktiv=0;const p={texte:[],hinweise:[],fokus:0,an:false,starts:0},w={};class SR{constructor(){this.k=ablauf[Math.min(n++,ablauf.length-1)]}start(){p.starts++;if(this.k.wirft)throw Error('InvalidStateError');aktiv++;maxAktiv=Math.max(maxAktiv,aktiv);for(const[ms,f,x]of this.k.l||[])setT(()=>{if(this.tot)return;if(f=='onend'){this.tot=1;aktiv--}this[f]?.(x)},ms)}stop(){if(this.k.stop==null||this.tot||this.st)return;this.st=1;setT(()=>{if(!this.tot){this.tot=1;aktiv--;this.onend?.()}},this.k.stop)}}
 const setT=(f,ms)=>{const e={t:t+ms,f};uhr.push(e);return e},weiter=ms=>{const z=t+ms;for(;;){uhr.sort((a,b)=>a.t-b.t);if(!uhr[0]||uhr[0].t>z)break;const e=uhr.shift();t=e.t;e.f()}t=z};
 w.webkitSpeechRecognition=ablauf.length?SR:undefined;const c={window:w,Date:{now:()=>t},setTimeout:setT,clearTimeout:e=>uhr=uhr.filter(x=>x!=e),Array};vm.createContext(c);vm.runInContext(code+';this.M=Mikrofon',c);
 const m=c.M({fertig:x=>p.texte.push(x),live(){},zustand:a=>p.an=a,hinweis:x=>p.hinweise.push(x),feld:{focus:()=>p.fokus++}});return{p,weiter,tippe:()=>m.taste(),max:()=>maxAktiv}}
const erg=(...x)=>({results:x.map(t=>[{transcript:t}])}),ok=(b,t)=>{console.log((b?'ok      ':'FEHLER  ')+t);if(!b)fehler++};
const gut={l:[[50,'onstart'],[900,'onresult',erg('Milch')],[1200,'onresult',erg('Milch kaufen')],[1500,'onend']],stop:50},stumm={l:[[50,'onstart'],[60,'onaudiostart']]};
{const a=bau([gut]);a.tippe();a.weiter(5000);ok(a.p.texte=='Milch kaufen'&&!a.p.an,'normaler Ablauf')}
{const a=bau([{l:[[50,'onstart'],[900,'onresult',erg('Oma anrufen')]]}]);a.tippe();a.weiter(9000);ok(a.p.texte=='Oma anrufen'&&!a.p.an,'iPhone meldet nur vorläufigen Text und nie ein Ende')}
{const a=bau([{l:[[50,'onstart'],[900,'onresult',erg('Oma anrufen')],[1300,'onresult',erg('')],[1400,'onend']]}]);a.tippe();a.weiter(9000);ok(a.p.texte=='Oma anrufen','letzter Text ist leer')}
{const a=bau([stumm]);a.tippe();a.weiter(12000);ok(!a.p.an&&/noch einmal/.test(a.p.hinweise.at(-1)),'stumm: Knopf hängt nicht, Hinweis kommt');a.tippe();a.weiter(16000);ok(/Tastatur/.test(a.p.hinweise.at(-1)),'zweimal stumm: Hinweis auf Tastatur');a.tippe();ok(a.p.fokus==1&&a.p.starts==2,'danach öffnet der Knopf die Tastatur')}
{const a=bau([{l:[[40,'onerror',{error:'service-not-allowed'}],[50,'onend']]}]);a.tippe();a.weiter(500);ok(/Tastatur/.test(a.p.hinweise.at(-1)),'Dienst nicht erlaubt');a.tippe();ok(a.p.fokus==1,'dann direkt Tastatur')}
{const a=bau([{l:[[2000,'onerror',{error:'aborted'}],[2010,'onend']]},gut]);a.tippe();a.weiter(2100);a.tippe();a.weiter(6000);ok(a.p.texte=='Milch kaufen','erste Aufnahme bricht nach der Mikrofonfrage ab, zweite klappt')}
{const a=bau([gut]);a.tippe();a.weiter(1600);a.tippe();a.tippe();a.weiter(6000);ok(a.p.texte.length==2&&a.max()==1&&a.p.starts==2,'schnelles Tippen startet nie zwei Aufnahmen')}
{const a=bau([{wirft:1},gut]);a.tippe();ok(!a.p.an,'start() wirft Fehler');a.tippe();a.weiter(6000);ok(a.p.texte=='Milch kaufen','danach geht es weiter')}
{const a=bau([{l:[[9000,'onstart'],[10000,'onresult',erg('Spät erlaubt')]],stop:50}]);a.tippe();a.weiter(16000);ok(a.p.texte=='Spät erlaubt','lange Pause bei der Mikrofonfrage')}
{const a=bau([{l:[[50,'onstart']],stop:60}]);a.tippe();a.weiter(500);a.tippe();a.weiter(3000);ok(!a.p.an&&!a.p.texte.length,'von Hand beenden')}
{const a=bau([]);a.tippe();ok(a.p.fokus==1,'Browser ohne Spracherkennung')}
process.exit(fehler?1:0);
