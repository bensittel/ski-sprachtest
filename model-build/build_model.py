"""Build an interpolated LM for the exact V0.7 base model; no grammar restriction.
Requires OpenFst + OpenGRM (conda-forge ngram, openfst) and access to base archive.
Fails closed: manifest only emitted after successful build. No substitute model.
"""
import argparse,csv,hashlib,json,pathlib,re,shutil,subprocess,tarfile,tempfile,urllib.request,unicodedata
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE='https://huggingface.co/Andesprit/vosk-small/resolve/main/vosk-model-small-de-0.15.tar.gz'
def norm(s):return ' '.join(re.findall(r'[^\W_]+',unicodedata.normalize('NFC',s).lower(),re.UNICODE))
def call(*args):
    print('>',*map(str,args),flush=True);subprocess.run(list(map(str,args)),check=True)
def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
    return h.hexdigest()
def main():
    p=argparse.ArgumentParser();p.add_argument('--base',type=pathlib.Path);p.add_argument('--weight',type=float,default=.10);p.add_argument('--output',type=pathlib.Path,default=ROOT/'models');a=p.parse_args()
    if not 0<a.weight<1:raise SystemExit('weight must be between 0 and 1')
    for tool in ['fstsymbols','fstconvert','farcompilestrings','ngramcount','ngrammake','ngrammerge','ngraminfo','fstarcsort','fstinfo']:
        if not shutil.which(tool):raise SystemExit('Missing tool: '+tool)
    out=a.output.resolve();out.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        tmp=pathlib.Path(td);base=a.base.resolve() if a.base else tmp/'base.tar.gz'
        if not a.base:
            print('Downloading exact standard archive',flush=True);urllib.request.urlretrieve(BASE,base)
        base_sha=digest(base);extract=tmp/'unpack';extract.mkdir()
        with tarfile.open(base,'r:gz') as tf:
            for m in tf.getmembers():
                if not (m.isfile() or m.isdir()) or pathlib.PurePosixPath(m.name).is_absolute() or '..' in pathlib.PurePosixPath(m.name).parts:raise ValueError('Unsafe archive member')
            tf.extractall(extract)
        graphs=list(extract.rglob('graph/Gr.fst'))
        if len(graphs)!=1:raise ValueError('Expected exactly one dynamic Gr.fst in base archive')
        graph=graphs[0];model=graph.parent.parent
        if not (graph.parent/'HCLr.fst').is_file():raise ValueError('Base has no dynamic lexical graph')
        symbols=tmp/'words.txt';call('fstsymbols','--save_osymbols='+str(symbols),graph,'/dev/null')
        vocab={x.rsplit(maxsplit=1)[0]:int(x.rsplit(maxsplit=1)[1]) for x in symbols.read_text().splitlines() if x.strip()}
        if len(vocab)<1000:raise ValueError('Invalid or missing original word symbol table')
        lex=[tuple(x.strip() for x in line.split('|',1)) for line in (ROOT/'lexicon.txt').read_text().splitlines() if '|' in line];variants={};coverage=[]
        for src,target in lex:
            t=norm(target);s=norm(src);parts=s.split()
            direct=all(w in vocab for w in t.split())
            # Merge adjacent known pronunciation-independent split pieces if necessary.
            # E.g. sprung + gelenks + beugung -> sprunggelenks + beugung.
            paths={len(parts):[]}
            for i in range(len(parts)-1,-1,-1):
                choices=[[''.join(parts[i:j])]+paths[j] for j in range(i+1,len(parts)+1) if j in paths and ''.join(parts[i:j]) in vocab]
                if choices:paths[i]=min(choices,key=len)
            split=s.replace(' ','')==t.replace(' ','') and 0 in paths and len(t.split())==1
            if not direct and split:variants[t]=paths[0]
            coverage.append([target,src,'direkt' if direct else 'getrennt' if split else 'nicht im Wortschatz'])
        with (out/'vocabulary-coverage.csv').open('w',encoding='utf-8',newline='') as f:
            w=csv.writer(f,delimiter=';');w.writerow(['Zielbegriff','Lexikonregel','Status']);w.writerows(coverage)
        lines=(ROOT/'model-build/corpus-de.txt').read_text().splitlines();held=set((ROOT/'model-build/heldout.txt').read_text().splitlines());assert not set(lines)&held
        # Keep original word IDs. If exact compound missing, use only legitimate split already present in vocab.
        # Other unknown words: discard sentence (never hallucinate a pronunciation).
        used=[];oov={}
        for line in lines:
            words=[]
            for word in line.split():
                words.extend(variants.get(word,[word]))
            missing=[w for w in words if w not in vocab]
            if missing:
                for w in missing:oov[w]=oov.get(w,0)+1
            else:used.append(' '.join(words))
        # Also exclude exact heldout after canonical splitting.
        compact=lambda s:s.replace(' ','')
        holdcompact={compact(x) for x in held};used=sorted({x for x in used if compact(x) not in holdcompact})
        if len(used)<100:raise ValueError('Too little usable domain text after vocabulary mapping')
        txt=tmp/'train.txt';txt.write_text('\n'.join(used)+'\n')
        far=tmp/'train.far';counts=tmp/'counts.fst';domain=tmp/'domain.fst';basevec=tmp/'base.fst';merged=tmp/'merged.fst';sortedfst=tmp/'sorted.fst';final=tmp/'Gr.fst'
        call('fstconvert','--fst_type=vector',graph,basevec)
        call('ngraminfo',basevec)
        call('farcompilestrings','--fst_type=compact','--symbols='+str(symbols),'--keep_symbols=true',txt,far)
        call('ngramcount','--order=3',far,counts)
        call('ngrammake','--method=witten_bell',counts,domain)
        call('ngrammerge','--method=model_merge','--alpha='+str(1-a.weight),'--beta='+str(a.weight),'--normalize=true','--ofile='+str(merged),basevec,domain)
        info=subprocess.check_output(['ngraminfo',str(merged)],text=True);print(info)
        if not re.search(r'normalized\s*:?\s*(?:y(?:es)?|true|1)\b',info,re.I):raise ValueError('Merged model not confirmed normalized; inspect ngraminfo output')
        # Vosk small dynamic graph accepts the ngram FST format used by official adaptation recipe.
        call('fstarcsort','--sort_type=ilabel',merged,sortedfst)
        call('fstconvert','--fst_type=ngram',sortedfst,final)
        call('fstinfo',final)
        merged_symbols=tmp/'merged-words.txt';call('fstsymbols','--save_osymbols='+str(merged_symbols),final,'/dev/null')
        mv={x.rsplit(maxsplit=1)[0]:int(x.rsplit(maxsplit=1)[1]) for x in merged_symbols.read_text().splitlines() if x.strip()}
        if any(mv.get(w)!=i for w,i in vocab.items()) or any(vocab.get(w)!=i for w,i in mv.items()):raise ValueError('Word symbol table changed; refusing incompatible graph')
        if digest(graph)==digest(final):raise ValueError('Graph did not change')
        shutil.copyfile(final,graph)
        # Preserve the original archive layout, acoustic model, graph/HCLr and symbol IDs.
        archive=tmp/'ski.tar.gz'
        with tarfile.open(archive,'w:gz') as tf:
            for f in sorted(extract.iterdir()):tf.add(f,arcname=f.name)
        sha=digest(archive);name='ski-de-v08-'+sha[:12]+'.tar.gz';dest=out/name
        if archive.stat().st_size>=100*1024*1024:raise ValueError('Model exceeds GitHub single-file limit; do not publish')
        shutil.copyfile(archive,dest)
        meta={'schema':1,'base':'vosk-model-small-de-0.15','method':'ngram-interpolation','weight':a.weight,'path':'models/'+name,'bytes':dest.stat().st_size,'sha256':sha,'baseSha256':base_sha,'domainSentences':len(used),'corpusSentences':len(lines),'coverage':dict(__import__('collections').Counter(x[2] for x in coverage)),'unknownWordTypes':len(oov),'status':'compiled; mobile quality not yet verified'}
        (out/'oov.json').write_text(json.dumps(oov,ensure_ascii=False,indent=2));(out/'ski-model.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n');print(json.dumps(meta,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
