// Spracheingabe. Auf iPhone und iPad ist die Spracherkennung des Browsers unzuverlässig (WebKit-Fehler 321436):
// Sie liefert oft nur vorläufige Texte, meldet kein Ende oder bleibt nach der ersten Aufnahme stumm. Darum:
// jede Aufnahme mit neuem Erkenner, letzter nicht leerer Text zählt, eigenes Ende nach kurzer Stille,
// nie zwei Aufnahmen gleichzeitig, und nach zwei stummen Versuchen der Weg über die Tastatur.
function Mikrofon({fertig,live,zustand,hinweis,feld}){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,Z={stille:1600,stumm:7000,laengstens:20000,nachlauf:1500,pause:1000};
 let lauf=null,frei=0,stumm=0,warten=0;
 const tastatur='Tippe unten auf deiner Tastatur auf das Mikrofon und sprich. Danach auf das Plus.';
 const zurTastatur=()=>{hinweis(tastatur);feld.focus()};
 function beenden(l,grund){if(l.aus)return;l.aus=true;clearTimeout(l.a);clearTimeout(l.b);lauf=null;zustand(false);
  // Der Browser braucht nach dem Ende kurz, bis das Mikrofon wirklich frei ist
  frei=Date.now()+(l.ende?Z.pause:3000);if(!l.ende)try{l.r.stop()}catch{}
  if(l.text){stumm=0;hinweis('');fertig(l.text);return}live('');
  if(grund=='network'){hinweis('Für die Spracheingabe fehlt gerade das Internet.');return}
  if(grund=='not-allowed'){stumm=2;hinweis('Das Mikrofon ist hier gesperrt. Tippe ins Textfeld und nimm das Mikrofon auf deiner Tastatur.');return}
  if(grund&&!['no-speech','aborted','hand','stumm'].includes(grund)){stumm=2;hinweis('Der Browser bietet hier keine Spracherkennung. Tippe ins Textfeld und nimm das Mikrofon auf deiner Tastatur.');return}
  if(grund!='hand')stumm++;hinweis(stumm>1?'Dein Browser liefert keinen Text. Tippe ins Textfeld und nimm das Mikrofon auf deiner Tastatur.':'Es kam kein Text an. Tippe noch einmal auf das Mikrofon.')}
 function los(){let r;try{r=new SR}catch{stumm=2;zustand(false);hinweis('Tippe ins Textfeld und nimm das Mikrofon auf deiner Tastatur.');return}
  const l={r,text:'',aus:false,ende:false};lauf=l;r.lang='de-DE';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  const wecker=ms=>{clearTimeout(l.a);l.a=setTimeout(()=>schliessen(l,'stumm'),ms)};
  r.onstart=r.onaudiostart=()=>{if(l.aus)return;hinweis('Ich höre zu. Zum Beispiel: Morgen um 10 Uhr Oma anrufen');if(!l.hoert){l.hoert=1;wecker(Z.stumm)}};
  r.onspeechstart=()=>{if(!l.aus&&!l.text)hinweis('Ich höre dich …')};
  r.onresult=e=>{if(l.aus)return;const t=Array.from(e.results,x=>x[0]?.transcript?.trim()||'').filter(Boolean).join(' ');if(!t)return;l.text=t;live(t);wecker(Z.stille)};
  r.onerror=e=>l.fehler=e.error;r.onend=()=>{l.ende=true;frei=Date.now()+Z.pause;beenden(l,l.fehler)};
  zustand(true);hinweis('Einen Moment, das Mikrofon startet …');l.b=setTimeout(()=>schliessen(l,'stumm'),Z.laengstens);
  try{r.start()}catch{l.ende=true;beenden(l,'aborted')}}
 // Sanft beenden: erst stop(), und falls der Browser kein Ende meldet, trotzdem abschließen
 function schliessen(l,grund){if(l.aus||l.zu)return;l.zu=1;l.fehler=l.fehler||grund;clearTimeout(l.a);try{l.r.stop()}catch{}l.a=setTimeout(()=>beenden(l,l.fehler),l.text?400:Z.nachlauf)}
 return{taste(){if(warten)return;if(lauf){schliessen(lauf,'hand');return}if(!SR||stumm>1){zurTastatur();return}
   const rest=frei-Date.now(),dann=()=>{warten=0;los()};if(rest>0){warten=1;zustand(true);hinweis('Einen Moment, das Mikrofon startet …');setTimeout(dann,rest)}else dann()},
  zeiten:Z}}
