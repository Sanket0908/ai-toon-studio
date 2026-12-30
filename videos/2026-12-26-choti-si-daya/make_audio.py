"""Original local Hindi narration and non-musical sound design for the tale."""
from array import array
from pathlib import Path
import json, math, random, subprocess, wave
ROOT=Path(__file__).resolve().parent
script=json.loads((ROOT/"script.json").read_text())
SR=44100; LEN=22.0; N=round(SR*LEN)
random.seed(313)
mixL=[0.0]*N; mixR=[0.0]*N

def run(cmd):
    subprocess.run([str(x) for x in cmd],check=True)

def audio_add(start,values,amp,pan=0):
    k=round(start*SR); lg=math.sqrt((1-pan)*.5); rg=math.sqrt((1+pan)*.5)
    for j,val in enumerate(values):
        i=k+j
        if 0<=i<N:
            mixL[i]+=val*amp*lg
            mixR[i]+=val*amp*rg

# Rain, soft filtered hiss (original sound, not sampled music).
slow=0; fast=0
for i in range(N):
    t=i/SR
    if t>13.3: break
    v=random.uniform(-1,1); slow=.992*slow+.008*v; fast=.35*fast+.65*v
    fade=min(1,t*4)*max(0,min(1,(13.3-t)/2.7))
    drop=.023*fade*(fast-slow)
    mixL[i]+=drop; mixR[i]+=drop*.9
# Isolated drips and flutter, never rhythmic background music.
def drop(t,amp=.035,pan=0):
    buf=[]; phase=0.; dur=.12
    for i in range(round(SR*dur)):
        x=i/SR; phase+=math.tau*(1000-380*x/dur)/SR
        buf.append(math.exp(-x*45)*(.60*math.sin(phase)+.2*random.uniform(-1,1)))
    audio_add(t,buf,amp,pan)

for i in range(23):
    drop(random.uniform(.15,11.8),random.uniform(.02,.045),random.uniform(-.65,.65))

def chirp(t,amp=.085,pan=.2):
    buf=[]; phase=0.; dur=.18
    for i in range(round(SR*dur)):
        x=i/SR; phase+=math.tau*(1450+1300*math.sin(math.pi*x/dur))/SR
        env=math.sin(math.pi*x/dur)**1.7
        buf.append(env*(.6*math.sin(phase)+.05*random.uniform(-1,1)))
    audio_add(t,buf,amp,pan)
for t in [1.27,9.63,13.28,13.57,15.41,16.84,19.42]:
    chirp(t,.06 if t<12 else .09,.25)
# soft movement rustles
for t in [2.82,7.65,8.45,10.04,13.0,14.5,16.2,17.2]:
    vals=[]; lp=0; dur=.19
    for i in range(round(SR*dur)):
        x=i/SR; lp=.84*lp+.16*random.uniform(-1,1)
        vals.append(math.sin(math.pi*x/dur)**1.8*lp)
    audio_add(t,vals,.085, -.23 if t<11 else .2)

# Local macOS voice. No remote service or credential.
lines=ROOT/"audio"; lines.mkdir(exist_ok=True)
measurements=[]
for i,row in enumerate(script["narration"]):
    aiff=lines/f"{i+1:02d}.aiff"; mono=lines/f"{i+1:02d}.wav"
    run(["say","-v","Lekha","-r","169","-o",aiff,row["text"]])
    run(["ffmpeg","-n","-v","error","-i",aiff,"-af","highpass=f=85,loudnorm=I=-19:TP=-2:LRA=7","-ar",str(SR),"-ac","1","-c:a","pcm_s16le",mono])
    with wave.open(str(mono),"rb") as f:
        data=array("h",f.readframes(f.getnframes())); dur=len(data)/SR
    if __import__("sys").byteorder!="little": data.byteswap()
    start=row["start"]
    next_start=script["narration"][i+1]["start"] if i+1<len(script["narration"]) else LEN
    if start+dur>next_start+.04:
        raise RuntimeError(f"Narration line {i+1} overlaps next segment: {dur:.2f}s")
    audio_add(start,(x/32768 for x in data),.93,0)
    measurements.append({"start":start,"duration":round(dur,3),"text":row["text"]})
peak=max(.01,max(map(abs,mixL)),max(map(abs,mixR)))
gain=min(1,.82/peak)
output=array("h")
for l,r in zip(mixL,mixR):
    output.extend((int(max(-1,min(1,l*gain))*32760),int(max(-1,min(1,r*gain))*32760)))
if __import__("sys").byteorder!="little": output.byteswap()
with wave.open(str(ROOT/"narration-foley.wav"),"wb") as f:
    f.setparams((2,2,SR,N,"NONE","not compressed")); f.writeframes(output.tobytes())
(ROOT/"timeline.json").write_text(json.dumps({"duration":22,"lang":"hi","lines":measurements},ensure_ascii=False,indent=2)+"\n")
print(json.dumps(measurements,ensure_ascii=False))
