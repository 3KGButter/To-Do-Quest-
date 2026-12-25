// Macht aus einem gesprochenen oder getippten Satz Aufgaben: Text, Tag (JJJJ-MM-TT), Uhrzeit. Läuft komplett im Browser.
const TAGE=['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'];
const tagStr=(plus=0,von=new Date)=>{const d=new Date(von.getFullYear(),von.getMonth(),von.getDate()+plus);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const teile=s=>s.split(/\s*(?:;|,?\s+(?:und\s+)?(?:außerdem|danach)\s+|,?\s+und\s+dann\s+)\s*/i).map(x=>x.trim()).filter(Boolean);
function deute(roh,jetzt=new Date){let t=' '+roh.trim().replace(/[.!]+$/,'')+' ',d=tagStr(0,jetzt),z='',w='';const nimm=(re,f)=>{const m=t.match(re);if(m){f(m);t=t.replace(re,' ')}return m};
 nimm(/\s(?:um\s+)?(\d{1,2})(?::(\d\d))?\s*uhr(?:\s+(\d\d))?(?=\s)/i,m=>z=m[1]+':'+(m[2]||m[3]||'00'))||nimm(/\sum\s+(\d{1,2}):(\d\d)(?=\s)/i,m=>z=m[1]+':'+m[2]);
 const zeit=w=>{if(w&&!z)z=w.trim().toLowerCase().replace(/(mittag|abend)$/,'$1s')};
 const WT='sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag';
 nimm(/\s(?:jeden\s+(tag|morgen|mittag|abend)|täglich)(?=\s)/i,m=>{w='tag';const q=(m[1]||'').toLowerCase();if(q&&q!='tag'&&!z)z=q+'s'})
 ||nimm(new RegExp('\\s(?:jeden|immer)\\s+(?:am\\s+)?('+WT+')s?(?=\\s)','i'),m=>{w='woche';d=tagStr((TAGE.indexOf(m[1].toLowerCase())-jetzt.getDay()+7)%7,jetzt)})
 ||nimm(/\s(?:jede\s+woche|wöchentlich)(?=\s)/i,()=>w='woche');
 nimm(/\s(übermorgen|heute|(?<!(?:am|jeden|guten)\s)morgen)(\s+(?:früh|vormittag|mittag|nachmittag|abend))?(?=\s)/i,m=>{d=tagStr({'heute':0,'morgen':1,'übermorgen':2}[m[1].toLowerCase()],jetzt);zeit(m[2])})
 ||nimm(/\s(?:(?:am|nächsten|nächste|kommenden)\s+)(sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag)(?:(\s*(?:früh|vormittag|mittag|nachmittag|abend)))?(?=\s)/i,m=>{const p=(TAGE.indexOf(m[1].toLowerCase())-jetzt.getDay()+7)%7||7;d=tagStr(p,jetzt);zeit(m[2])});
 t=t.replace(/\s+/g,' ').trim();const leer=!t;t=t||roh.trim();return{leer,t:t[0].toUpperCase()+t.slice(1),d,z,w}}
// "Milch kaufen erledigt" oder "hake Milch ab": liefert den gemeinten Text, sonst null
const abhakText=s=>{const x=s.trim().replace(/[.!]+$/,''),m=x.match(/^(?:hake?n?)\s+(.+?)\s+ab$/i)||x.match(/^(.+?)\s+(?:ist\s+|habe ich\s+)?(?:erledigt|abhaken|geschafft|fertig)$/i);return m&&m[1]};
function finde(liste,s){const w=x=>x.toLowerCase().match(/[a-zäöüß0-9]{3,}/g)||[],q=w(s);let b=null,p=0;for(const a of liste){const v=w(a.t),n=q.filter(k=>v.some(y=>y.startsWith(k)||k.startsWith(y))).length/(q.length||1);if(n>p){p=n;b=a}}return p>=.6?b:null}
