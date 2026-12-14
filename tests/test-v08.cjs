'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={console,performance,setTimeout,clearTimeout,Float32Array,URL};vm.createContext(context);for(const f of ['logic.js','phonetics.js','speech-core.js','speech-engine.js','paired.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f});context.lexSource=fs.readFileSync('lexicon.txt','utf8');context.assert=assert;
vm.runInContext(`
 const rules=compileRules(lexSource),phoneticTerms=buildPhoneticTerms(lexSource);
 assert.equal(SkiSpeechEngine.createCorrection(lexSource)('die kann bewegung beginnt deutlich zu spät').text,'die Kantbewegung beginnt deutlich zu spät');
 assert.equal(SkiSpeechEngine.createCorrection(lexSource)('die aus nicht die belastung ist zu gering').text,'die aus nicht die belastung ist zu gering');
 assert.equal(SkiSpeechEngine.createCorrection(lexSource)('beim kochen fehlt das salz').text,'beim kochen fehlt das salz');
 assert.equal(Object.keys(TEST_SCRIPTS).length,4);assert.ok(Object.values(TEST_SCRIPTS).every(x=>x.length===5));
 const base={version:'0.8',fields:[{i:0,prompt:TEST_SCRIPTS.B[0]}],skiManifest:{path:'test'}};
 const decoded=[{raw:'die kann bewegung beginnt deutlich zu spät',samples:640}];
 const m1=pairResult(base,decoded,'M1',{id:'standard'}),m2=pairResult(base,decoded,'M2',{id:'standard'}),m3=pairResult(base,decoded,'M3',{id:'ski'}),m4=pairResult(base,decoded,'M4',{id:'ski'});
 assert.equal(m1.fields[0].text,decoded[0].raw);assert.equal(m2.fields[0].raw,m1.fields[0].raw);assert.equal(m2.fields[0].text,'die Kantbewegung beginnt deutlich zu spät');assert.equal(m3.modelProfile,'ski');assert.equal(m3.fields[0].raw,m4.fields[0].raw);assert.equal(m4.fields[0].text,m2.fields[0].text);assert.equal(m2.fields[0].replaySamples,640);assert.ok(!('skiManifest' in m1));
`,context);
const engine=vm.runInContext('SkiSpeechEngine',context);
let removed=0,events=[];
class Rec{constructor(rate){assert.equal(rate,48000);this.handlers={};this.sent=0;}on(t,f){this.handlers[t]=f;}acceptWaveformFloat(a,rate){assert.equal(rate,48000);this.sent++;if(this.sent===1)queueMicrotask(()=>this.handlers.partialresult({result:{partial:'die kant'}}));else queueMicrotask(()=>this.handlers.result({result:{text:'die kant bewegung'}}));}retrieveFinalResult(){queueMicrotask(()=>this.handlers.result({result:{text:'beginnt'}}));}remove(){removed++;}}
(async()=>{let resolve;const done=new Promise(r=>resolve=r);const field=engine.openField({KaldiRecognizer:Rec},48000,{onPartial:r=>events.push(r),onFinal:r=>resolve(r),onError:e=>{throw e}});assert(field.feed(new Float32Array(512)));assert(field.feed(new Float32Array(128)));field.finish();assert.equal(field.feed(new Float32Array(16)),false);assert.equal(await done,'die kant bewegung beginnt');assert.deepEqual(events,['die kant','die kant bewegung']);assert.equal(removed,1);field.remove();assert.equal(removed,1);const aborted=engine.openField({KaldiRecognizer:Rec},48000,{onPartial:()=>{throw Error('late callback after cancel')}});aborted.feed(new Float32Array(512));aborted.remove();await Promise.resolve();assert.equal(removed,2);console.log('PASS: V0.8 exact paired raw, P1 protections, 4 scripts, streaming final/partial/cancel');})().catch(e=>{console.error(e);process.exit(1)});
