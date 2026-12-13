'use strict';
// Audio level is only a heuristic for speech, never a proof of word loss.
function observeLevel(f,data,frame,rate,clock,noiseFloor=0){
  if(!data.length)return false;
  let sum=0;for(let j=0;j<data.length;j++)sum+=data[j]*data[j];
  const rms=Math.sqrt(sum/data.length), threshold=Math.max(.0007,Math.min(.008,noiseFloor*2.2));
  f.lastRms=rms;f.peakRms=Math.max(f.peakRms||0,rms);f.lastThreshold=threshold;
  const prev=f.voiceActive||false, had=f.signalStart!=null;
  if(rms>=threshold){
    if(f.levelCandidate==null){f.levelCandidate=clock(frame);f.levelSamples=0;}
    f.levelSamples+=data.length;f.quietSamples=0;
    if(f.levelSamples>=rate*.018){
      f.voiceActive=true;
      if(!had){f.signalStart=Math.max(f.tap,f.levelCandidate);f.signalSource='Pegel (Schätzung)';}
    }
  }else{f.levelCandidate=null;f.levelSamples=0;f.quietSamples=(f.quietSamples||0)+data.length;if(f.quietSamples>=rate*.15)f.voiceActive=false;}
  if(f.signalStart!=null&&f.ready!=null&&f.signalStart<f.ready-5)f.earlySignal=true;
  return prev!==!!f.voiceActive||had!==(f.signalStart!=null);
}
function diagnosticState(f){
  if(f.tap==null)return 'idle';
  if(f.closed!=null)return f.final!=null?'done':'closing';
  if(f.audioEnded||f.captureInterrupted||f.final!=null)return 'blocked';
  if(f.ready==null)return 'waiting';
  return f.voiceActive?'speaking':'ready';
}
function diagnosticHint(f){
  if(f.readySource==null&&f.signalSource==null&&f.earlySignal==null&&f.closedBeforeReady==null)return '— (älterer Lauf / keine Messung)';
  const h=[];if(f.closedBeforeReady)h.push('Feld vor Freigabe gewechselt');
  if(f.earlySignal)h.push('Audiosignal vor Freigabe (möglicherweise Sprache; kein Nachweis eines Verlusts)');
  if(f.hadInterruption)h.push('Aufnahmeunterbrechung gemeldet');
  if(f.readySource==='Browser audiostart')h.push('Vor Aufnahmebeginn nicht messbar');
  if(f.signalStart==null)h.push('Kein Sprech-/Pegelsignal gemeldet');
  return h.join(' · ')||'Kein auffälliges Signal gemessen';
}
if(typeof module!=='undefined')module.exports={observeLevel,diagnosticState,diagnosticHint};
