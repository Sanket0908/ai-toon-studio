"""Produce separate, entirely silent visual-acting revisions for the existing slate."""
import json, pathlib, subprocess, shutil, sys, time
ROOT = pathlib.Path(__file__).resolve().parents[2]
BATCH = ROOT / 'videos/kids/batch-runs/2026-12-26-local-voices'
VARIANT = 'visual-v3'

def main():
    ids = (BATCH / 'episodes.txt').read_text().splitlines()
    if len(sys.argv)>1: ids = sys.argv[1:]
    done, errors = [], []
    for episode in ids:
        if not episode: continue
        source = ROOT/'videos'/episode/'hi'
        out = source/'revisions'/VARIANT
        out.mkdir(parents=True, exist_ok=True)
        try:
            shutil.copyfile(source/'timeline.json', out/'timeline.json')
            print('SILENT_START', episode, flush=True)
            subprocess.run(['node', 'engines/canvas/render.cjs', episode, '--lang=hi', f'--variant={VARIANT}', '--silent'], cwd=ROOT, check=True)
            # Keep the already-rendered parent-facing call-to-action visually, but without audio.
            video = out/'silent.mp4'
            end = source/'parent-endcard.mp4'
            final = out/'silent-preview.mp4'
            if end.exists():
                outlist=out/'silent-concat.txt'
                outlist.write_text(f"file '{video}'\nfile '{end}'\n")
                subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(outlist),'-map','0:v:0','-c:v','copy','-an','-movflags','+faststart',str(final)],check=True)
            else: shutil.copyfile(video,final)
            probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',str(final)]))
            assert len(probe['streams'])==1 and probe['streams'][0]['codec_type']=='video'
            assert float(probe['format']['duration'])>=30
            subprocess.run(['ffmpeg','-v','error','-i',str(final),'-f','null','-'],check=True)
            done.append({'episode':episode,'file':str(final.relative_to(ROOT)), 'duration':float(probe['format']['duration'])})
            print('SILENT_READY',json.dumps(done[-1],ensure_ascii=False),flush=True)
        except Exception as e:
            errors.append({'episode':episode,'error':str(e)})
            print('SILENT_ERROR',json.dumps(errors[-1]),flush=True)
        (BATCH/'silent-revisions.json').write_text(json.dumps({'completed':done,'errors':errors},indent=2))
    print('SILENT_FINISHED',len(done),len(errors),flush=True)
    if errors: raise SystemExit(1)
if __name__=='__main__': main()
