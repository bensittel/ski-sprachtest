'use strict';
// Same captured samples, same field boundaries; decode only twice because phonetics is post-processing.
let pairChunks=[], pairStarted=false, pairReject=null;
const PAIR_LIMIT_SECONDS=120;
function routePair({start,data}){
  if(!run||run.variant!=='P'||!boundaries.length||pairStarted)return;
  const end=start+data.length, last=boundaries.at(-1), pad=Math.round(ctx.sampleRate*.25);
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
function decodePairField(m,rate,chunks,from,to,post,g){
  return new Promise((resolve,reject)=>{
    const begin=now(),pad=post?Math.round(rate*.25):0, pieces=pairSlices(chunks,from,to+pad);let rec=null, pending=0, requested=false, finished=false, first=null, finalSent=null, parts=[], timer;
    function done(error){if(finished)return;finished=true;clearTimeout(timer);if(rec)try{rec.remove()}catch{}pairReject=null;if(error)reject(error);else resolve({raw:parts.join(' ').trim(),replayFirst:delta(first,begin),replayFinal:delta(now(),finalSent),replayTotal:delta(now(),begin),samples:pieces.reduce((n,p)=>n+p.data.length,0)});}
    pairReject=()=>done(Error('Abgebrochen'));
    function add(v){if(!v?.text)return;if(!post){parts.push(v.text);return;}if(!Array.isArray(v.result)){done(Error('Wortzeitstempel fehlen'));return;}const origin=pieces[0]?.start??from;for(const w of v.result){const f=origin+(w.start+w.end)/2*rate;if(f>=from&&f<to)parts.push(w.word);}}
    function result(type,msg){if(finished)return;if(g!==generation){done(Error('Abgebrochen'));return;}const v=msg.result||{};if(first==null&&(v.partial||v.text))first=now();if(pending>0){pending--;if(type==='result')add(v);return;}if(requested&&type==='result'){add(v);done();}}
    try{if(!pieces.length){done(Error('Keine Audiodaten für Feld'));return;}if(pieces.reduce((n,p)=>n+p.data.length,0)!==to+pad-from){done(Error('Audiolücke im Feld; bitte erneut aufnehmen'));return;}rec=new m.KaldiRecognizer(rate);if(post)rec.setWords(true);rec.on('result',v=>result('result',v));rec.on('partialresult',v=>result('partial',v));rec.on('error',v=>done(Error(v.error||'Vosk-Fehler')));timer=setTimeout(()=>done(Error('Zeitlimit bei Vosk-Auswertung')),30000);
      // Feed the identical PCM packets in order; no real-time pacing. The worker queue is FIFO.
      for(const p of pieces){pending++;rec.acceptWaveformFloat(p.data,rate);}requested=true;finalSent=now();rec.retrieveFinalResult();
    }catch(e){done(e);}
  });
}
function pairResult(base,decoded,variant,post,phonetic){
  const fields=base.fields.map((f,i)=>{const d=decoded[i], t=correct(d.raw,rules), correctionStart=now(), p=phonetic?phoneticCorrect(t,phoneticTerms):{text:t,changes:[]}, correctionMs=now()-correctionStart;const {rec,parts,partial,pending,finalRequested,seenAudio,levelCandidate,levelSamples,quietSamples,voiceActive,captureInterrupted,audioEnded,...clean}=f;
    return {...clean,raw:d.raw,text:p.text,phoneticChanges:p.changes,first:null,final:null,insert:null,replayFirst:d.replayFirst,replayFinal:d.replayFinal,replayTotal:d.replayTotal,replaySamples:d.samples,correctionMs};});
  return {...base,variant,phonetic,audioMode:post?'post':'ref',fields};
}
async function analyzePair(){
  if(pairStarted||!run||run.variant!=='P')return;pairStarted=true;const g=generation,base=run,rate=base.sampleRate, chunks=pairChunks, bounds=boundaries.map(b=>({...b}));
  // Stop capture immediately; audio is held only in RAM. Leave the Vosk model alive.
  if(node){node.port.onmessage=null;try{node.disconnect()}catch{}}if(source)try{source.disconnect()}catch{}if(sink)try{sink.disconnect()}catch{}if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close().catch(()=>{});ctx=stream=node=source=sink=null;
  try{const ref=[],post=[];for(const [flag,out] of [[false,ref],[true,post]])for(let i=0;i<5;i++){if(g!==generation)return;status(`Auswertung ${flag?'Nachpuffer':'Referenz'} · Feld ${i+1}/5 (Aufnahme beendet)`);out.push(await decodePairField(model,rate,chunks,bounds[i].frame,bounds[i+1].frame,flag,g));}
    if(g!==generation)return;const id=base.date+'-'+Math.random().toString(36).slice(2,8), saved={...base,testType:'paired',pairId:id,recordedSeconds:Math.round((bounds[5].frame-bounds[0].frame)/rate*100)/100};const results=[pairResult(saved,ref,'H1',false,false),pairResult(saved,post,'H2',true,false),pairResult(saved,ref,'H3',false,true),pairResult(saved,post,'H4',true,true)];runs.unshift(...results);let ok=true;try{put('ski-runs-v1',runs)}catch{ok=false;}cleanup();run=null;finishing=false;active=-1;next=0;for(const r of results)selected[r.variant]=0;controls();status(ok?'Vergleich abgeschlossen. Vier Ergebnisse aus derselben Aufnahme.':'Vergleich abgeschlossen, Speicher voll: Ergebnisse nur bis zum Schließen.');tab('compare');
  }catch(e){if(g===generation){cleanup();run=null;finishing=false;active=-1;next=0;renderFields();controls();status('Vergleich fehlgeschlagen: '+e.message);}}finally{chunks.length=0;}
}
if(typeof module!=='undefined')module.exports={pairSlices};
