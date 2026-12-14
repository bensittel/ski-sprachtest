'use strict';
const SCRIPT=['Beim Kurvenwechsel fehlt die Hochbewegung.','Mehr Oberkörperausgleich bei der Kurvensteuerung.','Die Außenskibelastung ist zu gering.','Der Körperschwerpunkt bleibt zu weit hinten.','Beim Korridorwechsel fehlt die Tempokontrolle.'];
const MODES={M1:"Standard · ohne Korrektur",M2:"Standard · P1 geschützt",M3:"Ski-Modell · ohne Korrektur",M4:"Ski-Modell · P1 geschützt",L8:"Live · Standard / P1 geschützt",A1:"1 · Audio unverändert",A2:"2 · Pegelanpassung",A3:"3 · Windfilter 150 Hz",A4:"4 · Pegel + Windfilter",L7:"Live · Audio unverändert / P1 geschützt",P0:"0 · Bisherige Phonetik",P1:"1 · Bekannte Fehlinterpretationen",P2:"2 · Lautähnlichkeit konservativ",P3:"3 · Lautähnlichkeit großzügig",H1:'1 · Referenz · Phonetik aus',H2:'2 · Nachpuffer · Phonetik aus',H3:'3 · Referenz · Phonetik ein',H4:'4 · Nachpuffer · Phonetik ein',A:'Web Speech API',B:'Vosk Standard',C:'Vosk Hybrid',D:'Vosk optimiert'};
const tokens=s=>s.toLocaleLowerCase('de-DE').normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[];
function align(a,b){a=tokens(a);b=tokens(b);const d=Array.from({length:a.length+1},(_,i)=>Array(b.length+1).fill(i));for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));let i=a.length,j=b.length,ops=[];while(i||j){if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]!==b[j-1])){ops.unshift({kind:a[i-1]===b[j-1]?'ok':'sub',a:a[--i],b:b[--j]});}else if(i&&d[i][j]===d[i-1][j]+1)ops.unshift({kind:'del',a:a[--i]});else ops.unshift({kind:'ins',b:b[--j]});}return{errors:d[a.length][b.length],total:a.length,ops};}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function compileRules(s){return s.split(/\r?\n/).map(x=>x.split('|').map(y=>y.trim())).filter(x=>x.length===2&&x[0]&&x[1]).sort((a,b)=>b[0].length-a[0].length).map(([a,b])=>[new RegExp('(?<![\\p{L}\\p{N}])'+a.split(/[\s-]+/).map(esc).join('[\\s-]*')+'(?![\\p{L}\\p{N}])','giu'),b]);}
function correct(text,rules){for(const [re,to] of rules)text=text.replace(re,()=>to);return text;}

// Orthography-neutral alignment: exact same letters with different word boundaries cost zero.
// Real additions, omissions and substitutions still cost one per word.
function qualityAlign(expected,actual){
  const a=tokens(expected),b=tokens(actual),n=a.length,m=b.length;
  const d=Array.from({length:n+1},()=>Array(m+1).fill(Infinity)),p=Array.from({length:n+1},()=>Array(m+1));d[0][0]=0;
  function relax(i,j,x,y,cost,ops){let v=d[i][j]+cost;if(v<d[x][y]){d[x][y]=v;p[x][y]={i,j,ops};}}
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    if(i<n&&j<m){for(let x=1;x<=Math.min(5,n-i);x++)for(let y=1;y<=Math.min(6,m-j);y++){
      if(a.slice(i,i+x).join('')===b.slice(j,j+y).join(''))relax(i,j,i+x,j+y,0,a.slice(i,i+x).map(t=>({kind:'ok',a:t,b:t})));}
      if(a[i]!==b[j])relax(i,j,i+1,j+1,1,[{kind:'sub',a:a[i],b:b[j]}]);}
    if(i<n)relax(i,j,i+1,j,1,[{kind:'del',a:a[i]}]);if(j<m)relax(i,j,i,j+1,1,[{kind:'ins',b:b[j]}]);
  }
  let i=n,j=m,ops=[];while(i||j){const q=p[i][j];ops.unshift(...q.ops);i=q.i;j=q.j;}return {errors:d[n][m],total:n,ops};
}
const score=(errors,total)=>total?Math.max(0,Math.round(1000*(1-errors/total))/10):0;
let qualityTerms=new Set();
function setQualityLex(lex){qualityTerms=new Set(lex.split(/\r?\n/).map(x=>tokens(x.split('|')[1]||'').join('')).filter(Boolean));}
function fachScore(fields,key='text'){let total=0,correct=0;for(const f of fields){const q=qualityAlign(f.prompt||SCRIPT[f.i],f[key]||'');for(const o of q.ops)if(o.a&&qualityTerms.has(o.a)){total++;if(o.kind==='ok')correct++;}}return{total,correct};}
// Experimental approximate matching, independent of the test script.
function phoneticKey(input){const s=input.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/[^a-z]/g,'');let out='',prev='';for(let i=0;i<s.length;i++){let c=s[i],next=s[i+1]||'',before=s[i-1]||'',v='';if('aeijouy'.includes(c))v='0';else if(c==='h')continue;else if('bp'.includes(c))v=c==='p'&&next==='h'?'3':'1';else if('dt'.includes(c))v='csz'.includes(next)&&next?'8':'2';else if('fvw'.includes(c))v='3';else if('gkq'.includes(c))v='4';else if(c==='c')v=(i===0?'ahkloqrux'.includes(next):!'sz'.includes(before)&&'ahkoqux'.includes(next))?'4':'8';else if(c==='x')v='ckq'.includes(before)&&before?'8':'48';else if(c==='l')v='5';else if('mn'.includes(c))v='6';else if(c==='r')v='7';else if('sz'.includes(c))v='8';for(const z of v){if(z!==prev&&(z!=='0'||!out))out+=z;prev=z;}}return out;}
function editDistance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}return prev[b.length];}
const similarity=(a,b)=>1-editDistance(a,b)/Math.max(a.length,b.length,1);
function buildPhoneticTerms(lex){const byKey=new Map();for(const line of lex.split(/\r?\n/)){const [from,to]=line.split('|').map(x=>x.trim());if(!from||!to)continue;const key=tokens(to).join('');if(key.length<9)continue;const pieces=tokens(from);byKey.set(key,{key,to,code:phoneticKey(key),pieces});}return [...byKey.values()];}
function phoneticCorrect(text,terms,guard=null){const words=text.match(/[\p{L}\p{N}]+/gu)||[],out=[],changes=[];const exact=new Set(terms.map(x=>x.key));for(let i=0;i<words.length;){let winner=null;for(let len=1;len<=Math.min(4,words.length-i);len++){const original=words.slice(i,i+len).join(' '),key=tokens(original).join('');if(key.length<9||exact.has(key)||words.slice(i,i+len).some(w=>exact.has(w.toLowerCase()))||(guard&&!guard(words.slice(i,i+len),exact)))continue;const code=phoneticKey(key);let best=null,runner=0;for(const t of terms){if(Math.abs(t.key.length-key.length)>Math.max(3,Math.floor(t.key.length*.3)))continue;const orth=similarity(key,t.key);if(orth<.60)continue;const phon=similarity(code,t.code),anchor=t.pieces.some(p=>p.length>=5&&(key.startsWith(p)||key.endsWith(p)));if(phon<.68||(!anchor&&orth<.82))continue;const value=.55*phon+.45*orth;if(!best||value>best.value){runner=best?.value||0;best={t,value};}else runner=Math.max(runner,value);}
      if(best&&best.value>=.82&&best.value-runner>=.065&&(!winner||best.value>winner.value))winner={...best,len,original};}
    if(winner){out.push(winner.t.to);changes.push(winner.original+' → '+winner.t.to);i+=winner.len;}else out.push(words[i++]);}
  return {text:changes.length?out.join(' '):text,changes};}
if(typeof module!=='undefined')module.exports={SCRIPT,align,compileRules,correct,qualityAlign,score,setQualityLex,fachScore,phoneticKey,buildPhoneticTerms,phoneticCorrect};
