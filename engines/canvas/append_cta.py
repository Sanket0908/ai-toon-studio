"""Append unique animated call-to-action cards to approved local-render episodes."""
import json, math, subprocess, time, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BATCH=ROOT/'videos/kids/batch-runs/2026-12-26-local-voices'
VOICE=BATCH/'parent-cta.wav'
def probe(f):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height,avg_frame_rate:format=duration','-of','json',str(f)]))
def run(argv):subprocess.run(argv,check=True)
DURATION=math.ceil((float(probe(VOICE)['format']['duration'])+.65)*30)/30
for id in (BATCH/'episodes.txt').read_text().splitlines():
    d=ROOT/'videos'/id/'hi';source=d/'final.mp4';out=d/'publish.mp4';end=d/'parent-endcard.mp4';still=d/'endcard-background.png';lst=d/'endcard-concat.txt'
    for _ in range(180):
        if source.exists() and f'BATCH_DONE {id}' in (BATCH/'render.log').read_text():break
        time.sleep(2)
    if not source.exists(): print('CTA_ERROR',id,'missing final.mp4',flush=True);continue
    if out.exists(): print('CTA_DONE',id,'already exists',flush=True);continue
    try:
        info=probe(source);v=next(s for s in info['streams'] if s['codec_type']=='video');old=float(info['format']['duration'])
        run(['ffmpeg','-v','error','-n','-ss',str(max(0,old-0.35)),'-i',str(source),'-frames:v','1',str(still)]) if not still.exists() else None
        if not end.exists():run(['node',str(ROOT/'engines/canvas/endcard.cjs'),str(still),str(VOICE),str(end),str(v['width']),str(v['height']),str(DURATION)])
        lst.write_text("file 'final.mp4'\nfile 'parent-endcard.mp4'\n")
        run(['ffmpeg','-v','error','-n','-f','concat','-safe','0','-i',str(lst),'-c','copy','-movflags','+faststart',str(out)])
        run(['ffmpeg','-v','error','-i',str(out),'-f','null','-'])
        final=probe(out);duration=float(final['format']['duration']);assert abs(duration-old-DURATION)<0.25,(duration,old,DURATION)
        print('CTA_DONE',id,duration,flush=True)
    except Exception as e:print('CTA_ERROR',id,str(e),flush=True)
print('CTA_BATCH_FINISHED',flush=True)
