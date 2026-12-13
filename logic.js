'use strict';
const SCRIPT=['Beim Kurvenwechsel fehlt die Hochbewegung.','Mehr Oberkörperausgleich bei der Kurvensteuerung.','Die Außenskibelastung ist zu gering.','Der Körperschwerpunkt bleibt zu weit hinten.','Beim Korridorwechsel fehlt die Tempokontrolle.'];
const MODES={A:'Web Speech API',B:'Vosk Standard',C:'Vosk Hybrid',D:'Vosk optimiert'};
const tokens=s=>s.toLocaleLowerCase('de-DE').normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[];
function align(a,b){a=tokens(a);b=tokens(b);const d=Array.from({length:a.length+1},(_,i)=>Array(b.length+1).fill(i));for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));let i=a.length,j=b.length,ops=[];while(i||j){if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]!==b[j-1])){ops.unshift({kind:a[i-1]===b[j-1]?'ok':'sub',a:a[--i],b:b[--j]});}else if(i&&d[i][j]===d[i-1][j]+1)ops.unshift({kind:'del',a:a[--i]});else ops.unshift({kind:'ins',b:b[--j]});}return{errors:d[a.length][b.length],total:a.length,ops};}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function compileRules(s){return s.split(/\r?\n/).map(x=>x.split('|').map(y=>y.trim())).filter(x=>x.length===2&&x[0]&&x[1]).sort((a,b)=>b[0].length-a[0].length).map(([a,b])=>[new RegExp('(?<![\\p{L}\\p{N}])'+a.split(/[\s-]+/).map(esc).join('[\\s-]*')+'(?![\\p{L}\\p{N}])','giu'),b]);}
function correct(text,rules){for(const [re,to] of rules)text=text.replace(re,()=>to);return text;}
if(typeof module!=='undefined')module.exports={SCRIPT,align,compileRules,correct};
