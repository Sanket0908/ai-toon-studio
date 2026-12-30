"""Bounded CPU-only diagnostic after interrupted GPU encoding. No video generation."""
from pathlib import Path
import json, os, re, shutil, subprocess, sys, time
EP = Path(__file__).resolve().parent
ENG = EP.parent.parent / 'engines' / 'ai_video'
GIB = 1024**3

def inspect():
    power = subprocess.check_output(['/usr/bin/pmset','-g','batt'], text=True)
    top = subprocess.check_output(['/usr/bin/top','-l','1','-n','0'], text=True)
    mg = re.search(r'(\d+)M compressor',top)
    if mg: compressed_gib = int(mg.group(1))/1024
    else:
        gg = re.search(r'([\d.]+)G compressor',top)
        compressed_gib = float(gg.group(1)) if gg else None
    idle=re.search(r'([\d.]+)% idle',top)
    load = os.getloadavg()[0]
    free = shutil.disk_usage(EP).free/GIB
    pressure=int(subprocess.check_output(['/usr/sbin/sysctl','-n','kern.memorystatus_vm_pressure_level'],text=True).strip())
    mem=subprocess.check_output(['/usr/bin/memory_pressure','-Q'],text=True)
    avail=re.search(r'free percentage: (\d+)%',mem)
    swap=subprocess.check_output(['/usr/sbin/sysctl','-n','vm.swapusage'],text=True)
    used=re.search(r'used = ([\d.]+)M',swap)
    return {'ac': 'AC Power' in power, 'compressed_gib':compressed_gib,'load_1m':round(load,2),'free_disk_gib':round(free,2),'idle_percent':float(idle.group(1)) if idle else 0,'pressure_level':pressure,'available_percent':int(avail.group(1)) if avail else 0,'swap_used_gib':float(used.group(1))/1024 if used else 99}

def work():
    import mlx.core as mx
    mx.set_default_device(mx.cpu)
    mx.set_memory_limit(9*GIB)
    mx.set_cache_limit(256*1024**2)
    import gc
    from ltx_core_mlx.text_encoders.gemma.encoders.base_encoder import GemmaLanguageModel
    from ltx_core_mlx.text_encoders.gemma.feature_extractor import GemmaFeaturesExtractorV2
    from ltx_core_mlx.model.transformer.model import LTXModelConfig
    from ltx_core_mlx.utils.weights import load_split_safetensors
    prompt=json.loads((EP/'render_plan.json').read_text())['shots'][0]['motion_prompt']
    print('CPU_ENCODER_STARTED: isolated Gemma stage',flush=True)
    gemma=GemmaLanguageModel(); gemma.load(str(ENG/'models'/'gemma'))
    states,mask=gemma.encode_all_layers(prompt,max_length=128)
    mx.eval(*states,mask)
    del gemma; gc.collect(); mx.clear_cache()
    print('CPU_GEMMA_OK: released weights before connector',flush=True)
    pack=ENG/'models'/'ltx'
    feature=GemmaFeaturesExtractorV2(double_precision_rope=LTXModelConfig.from_checkpoint_dir(pack).double_precision_rope)
    weights=load_split_safetensors(pack/'connector.safetensors',prefix='connector.')
    feature.connector.load_weights(list(weights.items())); del weights; gc.collect(); mx.clear_cache()
    v,a=feature(states,attention_mask=mask)
    mx.eval(v,a)
    print('CPU_ENCODER_OK',v.shape,a.shape,flush=True)

if __name__=='__main__':
    if '--worker' in sys.argv:
        work(); sys.exit(0)
    condition=inspect(); print(json.dumps(condition),flush=True)
    if not condition['ac'] or condition['compressed_gib'] is None or condition['compressed_gib']>4.5 or condition['pressure_level']!=1 or condition['available_percent']<50 or condition['swap_used_gib']>2 or condition['load_1m']>30 or condition['idle_percent']<50 or condition['free_disk_gib']<8:
        print('WAITING_FOR_SAFE_RESOURCES',flush=True); sys.exit(2)
    if '--check' in sys.argv: sys.exit(0)
    env={**os.environ,'HF_HUB_OFFLINE':'1','HF_HUB_DISABLE_IMPLICIT_TOKEN':'1','LTX2_GEMMA_MAX_LENGTH':'128','PYTHONUNBUFFERED':'1'}
    with (EP/'cpu-encoder-test.log').open('a') as log:
        log.write(f'\n{time.ctime()} {condition}\n'); log.flush()
        proc=subprocess.Popen(['/usr/bin/nice','-n','10',sys.executable,str(Path(__file__).resolve()),'--worker'],env=env,stdout=log,stderr=subprocess.STDOUT)
        deadline=time.monotonic()+480; adverse=0
        while proc.poll() is None:
            time.sleep(5)
            status=inspect()
            bad=(status['pressure_level']!=1 or status['available_percent']<20 or status['swap_used_gib']>4 or not status['ac'])
            adverse=adverse+1 if bad else 0
            if adverse>=2 or status['free_disk_gib']<6 or time.monotonic()>deadline:
                log.write(f'\nCPU_ENCODER_STOPPED_FOR_RESOURCES {status}\n'); log.flush()
                proc.terminate()
                try: proc.wait(timeout=10)
                except subprocess.TimeoutExpired: proc.kill(); proc.wait()
                sys.exit(3)
    sys.exit(proc.returncode)
