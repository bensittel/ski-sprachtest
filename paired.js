'use strict';
// Same captured samples, same field boundaries; decode all four audio profiles independently.
let pairChunks=[], pairStarted=false, pairReject=null;
const PAIR_LIMIT_SECONDS=120;
function routePair({start,data}){
  if(!run||run.variant!=='P'||!boundaries.length||pairStarted)return;
  const end=start+data.length, last=boundaries.at(-1), pad=0;
  const lo=Math.max(start,boundaries[0].frame), hi=Math.min(end,last.i===-1?last.frame+pad:Infinity);
  if(hi>lo){
    if(hi-boundaries[0].frame>ctx.sampleRate*PAIR_LIMIT_SECONDS){status('Aufnahme zu lang (max. 120 Sekunden). Bitte neu starten.');cancel();status('Aufnahme zu lang (max. 120 Sekunden). Bitte neu starten.');return;}
    pairChunks.push({start:lo,data:data.slice(lo-start,hi-start)});
    for(let k=0;k<boundaries.length;k++){const b=boundaries[k];if(b.i<0)continue;const a=Math.max(lo,b.frame),z=Math.min(hi,boundaries[k+1]?.frame??Infinity);if(z>a){const f=run.fields[b.i];markReady(f,'AudioWorklet · Aufnahme für Vergleich');observeField(f,data.slice(a-start,z-start),a);}}
  }
  processed=Math.max(processed,end);
  if(last.i===-1&&end>=last.frame+pad)void analyzePair();
}
function pairSlices(chunks,from,to){const out=[];for(const c of chunks){const a=Math.max(from,c.start),b=Math.min(to,c.start+c.data.length);if(b>a)out.push({start:a,data:c.data.slice(a-c.start,b-c.start)});}return out;}
async function decodePairField(m,rate,chunks,from,to,profile,g){
  if(g!==generation)throw Error('Abgebrochen');const pieces=pairSlices(chunks,from,to);if(!pieces.length||pieces.reduce((n,p)=>n+p.data.length,0)!==to-from)throw Error('Audiolücke im Feld; bitte erneut aufnehmen');
  const t=now(),prepared=SkiSpeechCore.preparePCM(pieces,rate,profile),audioProcessingMs=now()-t,job=SkiSpeechCore.decode(m,rate,prepared.pieces);pairReject=job.cancel;try{const d=await job.promise;if(g!==generation)throw Error('Abgebrochen');return {...d,audioMetrics:prepared.metrics,audioProcessingMs};}finally{if(pairReject===job.cancel)pairReject=null;}
}
function pairResult(base,decoded,variant){
  const fields=base.fields.map((f,i)=>{const d=decoded[i];const {rec,parts,partial,pending,finalRequested,seenAudio,levelCandidate,levelSamples,quietSamples,voiceActive,captureInterrupted,audioEnded,...clean}=f;return audioField({...clean,raw:d.raw,first:null,final:null,insert:null,replayFirst:d.replayFirst,replayFinal:d.replayFinal,replayTotal:d.replayTotal,replaySamples:d.samples,audioMetrics:d.audioMetrics,audioProcessingMs:d.audioProcessingMs},rules,phoneticTerms);});return {...base,variant,phonetic:true,correctionProfile:'P1 geschützt',audioMode:'ref',audioProfile:variant,fields};
}
async function analyzePair(){
  if(pairStarted||!run||run.variant!=='P')return;pairStarted=true;const g=generation,base=run,rate=base.sampleRate, chunks=pairChunks, bounds=boundaries.map(b=>({...b}));
  // Stop capture immediately; audio is held only in RAM. Leave the Vosk model alive.
  if(node){node.port.onmessage=null;try{node.disconnect()}catch{}}if(source)try{source.disconnect()}catch{}if(sink)try{sink.disconnect()}catch{}if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close().catch(()=>{});ctx=stream=node=source=sink=null;
  try{const id=base.date+'-'+Math.random().toString(36).slice(2,8), saved={...base,testType:'paired',pairId:id,recordedSeconds:Math.round((bounds[5].frame-bounds[0].frame)/rate*100)/100},results=[];for(const profile of Object.keys(SkiSpeechCore.profiles)){const decoded=[];for(let i=0;i<5;i++){if(g!==generation)return;status(`Vosk-Auswertung · ${profile} · Feld ${i+1}/5 (Aufnahme beendet)`);decoded.push(await decodePairField(model,rate,chunks,bounds[i].frame,bounds[i+1].frame,profile,g));}results.push(pairResult(saved,decoded,profile));}if(g!==generation)return;runs.unshift(...results);let ok=true;try{put('ski-runs-v1',runs)}catch{ok=false;}cleanup();run=null;finishing=false;active=-1;next=0;for(const r of results)selected[r.variant]=0;controls();status(ok?'Vergleich abgeschlossen. Vier Audio-Profile aus derselben Aufnahme.':'Vergleich abgeschlossen, Speicher voll: Ergebnisse nur bis zum Schließen.');tab('compare');
  }catch(e){if(g===generation){cleanup();run=null;finishing=false;active=-1;next=0;renderFields();controls();status('Vergleich fehlgeschlagen: '+e.message);}}finally{chunks.length=0;}
}
if(typeof module!=='undefined')module.exports={pairSlices};
