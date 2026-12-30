"""Local reference-image animation. Deliberately silent; add original sound in assemble."""
import argparse, json, os, shutil, subprocess, time
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent

def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('episode',help='episode folder ID (not a path)')
 p.add_argument('--image',required=True,type=Path)
 p.add_argument('--prompt',required=True)
 p.add_argument('--frames',type=int,default=49)
 p.add_argument('--width',type=int,default=320)
 p.add_argument('--height',type=int,default=576)
 p.add_argument('--seed',type=int,default=42)
 p.add_argument('--dry-run',action='store_true')
 a=p.parse_args()
 if not a.episode or a.episode in {'.','..'} or Path(a.episode).name!=a.episode: p.error('use an episode folder ID')
 if not a.image.is_file(): p.error('image missing')
 if a.width%64 or a.height%64 or min(a.width,a.height)<128: p.error('dimensions must be positive multiples of 64, at least 128')
 if a.frames<9 or (a.frames-1)%8: p.error('frames must be 8n+1')
 if max(a.width,a.height)>640 or a.frames>65: p.error('M1 Pro 16GB safety limit: 640px max side, 65 frames')
 run=ROOT/'videos'/a.episode/'ai_video_runs'/time.strftime('%Y%m%d-%H%M%S')
 model=HERE/'models'/'ltx'; gemma=HERE/'models'/'gemma'; cli=HERE/'.venv'/'bin'/'ltx-2-mlx'
 cmd=[str(cli),'generate','--model',str(model),'--gemma',str(gemma),'--distilled','--low-ram','--no-audio','--frames',str(a.frames),'--frame-rate','24','--width',str(a.width),'--height',str(a.height),'--seed',str(a.seed),'--image',str(a.image.resolve()),'0','0.95','--prompt',a.prompt,'--output',str(run/'clip.mp4')]
 if a.dry_run: print(json.dumps(cmd,indent=2)); return
 log=HERE/'download-resumable.log'
 if not log.is_file(): log=HERE/'download.log'
 if not log.is_file() or 'MODEL_DOWNLOAD_COMPLETE' not in log.read_text().splitlines(): p.error('model download is incomplete; finish the verified model download first')
 if not (model/'transformer-distilled-1.1.safetensors').is_file() or not (gemma/'model-00001-of-00002.safetensors').is_file(): p.error('LTX weights were removed after the failed benchmark; use engines/wan_video instead')
 if shutil.disk_usage(HERE).free < 5*1024**3: p.error('at least 5 GiB free disk required')
 run.mkdir(parents=True,exist_ok=False)
 (run/'request.json').write_text(json.dumps({'model':'ltx-2.3-mlx-q4','image':str(a.image.resolve()),'prompt':a.prompt,'frames':a.frames,'width':a.width,'height':a.height,'seed':a.seed},indent=2))
 env={**os.environ,'HF_HUB_OFFLINE':'1','HF_HUB_DISABLE_IMPLICIT_TOKEN':'1','LTX2_GEMMA_MAX_LENGTH':'256'}
 subprocess.run(cmd,check=True,env=env)
 subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','json',str(run/'clip.mp4')],check=True)
 print(f'CLIP_COMPLETE {run / "clip.mp4"}',flush=True)

if __name__=='__main__': main()
