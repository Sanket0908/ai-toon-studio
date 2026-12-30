"""Wait for verified local weights, then render the teddy story's first motion test exactly once."""
import os, time, subprocess, json, shutil, datetime, pathlib, sys
EP=pathlib.Path(__file__).resolve().parent; ROOT=EP.parent.parent; ENG=ROOT/'engines'/'ai_video'; LABEL='com.tooniverse.teddy-first-shot'; STATUS=EP/'benchmark-status.json'
def report(state, **data):
 tmp=STATUS.with_suffix('.tmp'); tmp.write_text(json.dumps({'state':state,'time':datetime.datetime.now().isoformat(),**data},indent=2)); os.replace(tmp,STATUS)
def stop_job():
 subprocess.run(['/bin/launchctl','remove',LABEL],check=False)
if STATUS.exists():
 prior=json.loads(STATUS.read_text()).get('state')
 if prior in ('rendering','complete','failed','deadline'):
  print(f'Not starting duplicate benchmark: {prior}',flush=True); stop_job(); sys.exit(0)
report('waiting_for_weights')
cutoff=datetime.datetime(2026,12,26,20,0)
log=ENG/'download-resumable.log'
while not (log.is_file() and 'MODEL_DOWNLOAD_COMPLETE' in log.read_text().splitlines()):
 if datetime.datetime.now()>cutoff:
  report('deadline',reason='Weights incomplete by 20:00 IST'); stop_job(); sys.exit(0)
 time.sleep(20)
if shutil.disk_usage(ROOT).free<5*1024**3:
 report('failed',reason='Less than 5 GiB free disk'); stop_job(); sys.exit(1)
# The exact temporary download job has already emitted the verified final marker.
subprocess.run(['/bin/launchctl','remove','com.tooniverse.modeldownload'],check=False)
plan=json.loads((EP/'render_plan.json').read_text()); shot=plan['shots'][0]; test=plan['benchmark']; before={p.resolve() for p in (EP/'ai_video_runs').glob('*/clip.mp4')}; report('rendering',shot=shot['id'])
env={**os.environ,'PATH':'/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin'}
cmd=[str(ENG/'.venv'/'bin'/'python'),str(ENG/'generate.py'),EP.name,'--image',str(EP/shot['reference']),'--prompt',shot['motion_prompt'],'--frames',str(test['frames']),'--width',str(test['width']),'--height',str(test['height']),'--seed',str(shot['seed'])]
try:
 subprocess.run(cmd,cwd=ROOT,env=env,check=True)
 clips=[p.resolve() for p in (EP/'ai_video_runs').glob('*/clip.mp4') if p.resolve() not in before and p.stat().st_size>0]; assert len(clips)==1, 'Expected one new clip'
 report('complete',shot=shot['id'],clip=str(clips[0])); print('TEDDY_FIRST_SHOT_COMPLETE',clips[0],flush=True)
except Exception as exc:
 report('failed',reason=str(exc)); print('TEDDY_FIRST_SHOT_FAILED',repr(exc),flush=True)
finally:stop_job()
