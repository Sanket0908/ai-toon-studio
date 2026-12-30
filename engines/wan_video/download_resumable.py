"""Disk-safe public model download with verified, restartable HTTP ranges."""
import os, pathlib, shutil, hashlib, json, concurrent.futures, time, sys
ROOT=pathlib.Path(__file__).resolve().parent
os.environ['HF_HUB_DISABLE_IMPLICIT_TOKEN']='1'
os.environ['HF_HUB_DISABLE_XET']='1'
os.environ['HF_HUB_DOWNLOAD_TIMEOUT']='120'
os.environ['HF_HUB_ETAG_TIMEOUT']='60'
from huggingface_hub import HfApi, hf_hub_download, hf_hub_url
import httpx2
MODELS={
 'moonbox-dev/Wan2.1-VACE-1.3B-GGUF': ('wan', ['wan2-1-vace-Q4_K_M.gguf']),
 'city96/umt5-xxl-encoder-gguf': ('t5', ['umt5-xxl-encoder-Q4_K_M.gguf']),
 'Comfy-Org/Wan-2.1': ('vae', ['split_files/vae/wan_2.1_vae.safetensors']),
}
EXPECTED={
 'wan2-1-vace-Q4_K_M.gguf':'bc94cbae81d55ae891843babcdd2fea4e57953e38758211d38e5b52b7c0e5792',
 'umt5-xxl-encoder-Q4_K_M.gguf':'17cf97a5bbbc60a646d6105b832b6f657ce904a8a1ad970e4b59df0c67584a40',
 'split_files/vae/wan_2.1_vae.safetensors':'2fc39d31359a4b0a64f55876d8ff7fa8d780956ae2cb13463b0223e15148976b',
}
RESERVE=6*1024**3
CHUNK=8*1024**2
WORKERS=6
(ROOT/'download.pid').write_text(str(os.getpid()))
api=HfApi(token=False); jobs=[]
for repo,(sub,selected) in MODELS.items():
 info=api.model_info(repo,files_metadata=True)
 for f in info.siblings:
  if (selected is not None and f.rfilename in selected) or (selected is None and not f.rfilename.startswith('.')):
   if not f.lfs or f.lfs.sha256!=EXPECTED[f.rfilename]: raise RuntimeError('Model checksum differs from verified public source: '+f.rfilename)
   target=ROOT/'models'/sub/f.rfilename
   if not target.exists() or target.stat().st_size!=f.size:
    jobs.append((repo,info.sha,f,target))
if len(jobs)==0: print('All selected model files already present.',flush=True)
def state_for(f,target):
 part=target.with_name(target.name+'.range-part'); state=target.with_name(target.name+'.range-state.json')
 identity={'sha256':f.lfs.sha256,'size':f.size,'chunk':CHUNK} if f.lfs else None
 if identity and state.exists() and part.exists():
  data=json.loads(state.read_text())
  if data.get('identity')!=identity: raise RuntimeError(f'Partial identity mismatch: {target.name}')
  return part,state,identity,set(data['completed'])
 if part.exists() or state.exists(): raise RuntimeError(f'Unmatched partial: {target.name}')
 return part,state,identity,set()
def remaining(f,target):
 if not f.lfs: return f.size
 part,state,identity,done=state_for(f,target)
 return f.size-sum(min(CHUNK,f.size-i*CHUNK) for i in done)
required=sum(remaining(f,t) for _,_,f,t in jobs)
free=shutil.disk_usage(ROOT).free
print(f'Remaining download: {required/1024**3:.2f} GiB; free: {free/1024**3:.2f} GiB',flush=True)
if free-required<RESERVE: raise SystemExit('Insufficient space with 6 GiB safety reserve.')
def range_download(repo,rev,f,target):
 target.parent.mkdir(parents=True,exist_ok=True)
 part,state,identity,done=state_for(f,target)
 def save():
  tmp=state.with_suffix('.tmp'); tmp.write_text(json.dumps({'identity':identity,'completed':sorted(done)})); os.replace(tmp,state)
 if not part.exists():
  with part.open('xb') as out: out.truncate(f.size)
  save()
 url=hf_hub_url(repo,f.rfilename,revision=rev)
 total=(f.size+CHUNK-1)//CHUNK
 def fetch(i):
  start=i*CHUNK; end=min(start+CHUNK,f.size)-1
  for attempt in range(6):
   try:
    with httpx2.Client(follow_redirects=True,timeout=httpx2.Timeout(70,connect=20)) as client:
     with client.stream('GET',url,headers={'Range':f'bytes={start}-{end}','Accept-Encoding':'identity'}) as response:
      expected=f'bytes {start}-{end}/{f.size}'
      if response.status_code!=206 or response.headers.get('content-range')!=expected: raise RuntimeError(f'Bad range response {response.status_code}: {response.headers.get("content-range")}')
      buf=bytearray()
      for b in response.iter_bytes():
       buf.extend(b)
       if len(buf)>end-start+1: raise RuntimeError('Overlong byte range')
      if len(buf)!=end-start+1: raise RuntimeError('Incomplete byte range')
      return i,buf
   except Exception as exc:
    if attempt==5: raise RuntimeError(f'Range {i} failed: {type(exc).__name__}: {exc}') from exc
    time.sleep(2*(attempt+1))
 fd=os.open(part,os.O_WRONLY)
 try:
  missing=iter(i for i in range(total) if i not in done)
  with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
   pending={pool.submit(fetch,i) for i in [next(missing,None) for _ in range(WORKERS)] if i is not None}
   while pending:
    complete,pending=concurrent.futures.wait(pending,return_when=concurrent.futures.FIRST_COMPLETED)
    for task in complete:
     i,buf=task.result()
     if shutil.disk_usage(ROOT).free-len(buf)<RESERVE: raise RuntimeError('Safety reserve reached')
     if os.pwrite(fd,buf,i*CHUNK)!=len(buf): raise RuntimeError('Incomplete local write')
     os.fsync(fd); done.add(i); save()
     if len(done)%16==0 or len(done)==total: print(f'{f.rfilename}: {len(done)}/{total} ranges ({100*len(done)/total:.1f}%)',flush=True)
     nxt=next(missing,None)
     if nxt is not None: pending.add(pool.submit(fetch,nxt))
 finally: os.close(fd)
 print(f'Verifying SHA-256: {f.rfilename}',flush=True)
 with part.open('rb') as inp: digest=hashlib.file_digest(inp,'sha256').hexdigest()
 if digest!=identity['sha256']: raise RuntimeError(f'Checksum mismatch for {f.rfilename}; refusing to use')
 os.replace(part,target)
 # Leave verified range state as an audit record, not model content.
for repo,rev,f,target in jobs:
 print(f'Downloading {repo}/{f.rfilename} ({f.size/1024**3:.2f} GiB)',flush=True)
 if f.lfs and f.size>CHUNK: range_download(repo,rev,f,target)
 else: hf_hub_download(repo_id=repo,filename=f.rfilename,revision=rev,local_dir=ROOT/'models'/MODELS[repo][0],token=False)
 if target.stat().st_size!=f.size: raise RuntimeError(f'Unexpected size for {target}')
 print('Done:',f.rfilename,flush=True)
print('MODEL_DOWNLOAD_COMPLETE',flush=True)
