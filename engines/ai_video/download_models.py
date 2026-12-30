"""Download only required open weights. Never download the whole 60 GB repo."""
import os, shutil, pathlib
os.environ['HF_HUB_DISABLE_IMPLICIT_TOKEN']='1'
os.environ['HF_HUB_DISABLE_XET']='1'
os.environ['HF_HUB_DOWNLOAD_TIMEOUT']='120'
os.environ['HF_HUB_ETAG_TIMEOUT']='60'
from huggingface_hub import HfApi, hf_hub_download
ROOT=pathlib.Path(__file__).resolve().parent
(ROOT/'download.pid').write_text(str(os.getpid()))
MODELS={
 'dgrauet/ltx-2.3-mlx-q4': ('ltx', ['LICENSE','config.json','embedded_config.json','quantize_config.json','split_model.json','transformer-distilled-1.1.safetensors','connector.safetensors','vae_encoder.safetensors','vae_decoder.safetensors','spatial_upscaler_x2_v1_1.safetensors','spatial_upscaler_x2_v1_1_config.json']),
 'mlx-community/gemma-3-12b-it-4bit': ('gemma', None),
}
api=HfApi(token=False); files=[]
for repo,(sub,selected) in MODELS.items():
 info=api.model_info(repo,files_metadata=True)
 for f in info.siblings:
  if (selected is not None and f.rfilename in selected) or (selected is None and not f.rfilename.startswith('.')):
   dest=ROOT/'models'/sub; target=dest/f.rfilename
   if not target.exists() or target.stat().st_size != f.size: files.append((repo, info.sha, f.rfilename, f.size or 0,dest))
required=sum(x[3] for x in files); reserve=6*1024**3
free=shutil.disk_usage(ROOT).free
print(f'Remaining download: {required/1024**3:.2f} GiB; free: {free/1024**3:.2f} GiB',flush=True)
if free-required<reserve: raise SystemExit('Not enough disk space with 6 GiB safety reserve.')
for repo,rev,name,size,dest in files:
 if shutil.disk_usage(ROOT).free - size < reserve: raise SystemExit('Stopped: insufficient free space.')
 print(f'Downloading {repo}/{name} ({size/1024**3:.2f} GiB)',flush=True)
 hf_hub_download(repo_id=repo,filename=name,revision=rev,local_dir=dest,token=False)
 print('Done:',name,flush=True)
print('MODEL_DOWNLOAD_COMPLETE',flush=True)
