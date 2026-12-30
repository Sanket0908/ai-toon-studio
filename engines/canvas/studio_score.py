"""Original playful children's scores. Opt-in for stronger but speech-safe background beds."""
import hashlib, math
import numpy as np
SR=48000

def make_score(timeline, identity='Tooniverse'):
    # Generate a different short motif and palette for each original story. No sampled music.
    seed=int(hashlib.sha256(identity.encode()).hexdigest()[:8],16)
    rng=np.random.default_rng(seed)
    length=round(timeline['duration']*SR)
    out=np.zeros((length,2),np.float32)
    tempo=112+(seed%4)*3; beat=60/tempo; key=(seed%5)-2
    chords=[(48,52,55),(45,48,52),(41,45,48),(43,47,50)]
    motif=([0,2,1,0,2,1,0,2] if seed%2 else [0,1,2,0,1,2,1,0])
    scenes=timeline['scenes']
    def hz(n): return 440*2**((n-69)/12)
    def add(start,dur,n,amp,kind='wood',pan=0):
        a=max(0,round(start*SR)); count=min(length-a,round(dur*SR))
        if count<=0:return
        x=np.arange(count,dtype=np.float32)/SR; f=hz(n); phase=2*np.pi*f*x
        attack=np.minimum(1,x/(.012 if kind!='pad' else .16)); release=np.clip((dur-x)/(.12 if kind=='pad' else .06),0,1)
        if kind=='wood': wave=(np.sin(phase)+.30*np.sin(2.01*phase)+.12*np.sin(3.99*phase))*np.exp(-x*6)
        elif kind=='bell': wave=(np.sin(phase)+.18*np.sin(2.76*phase)+.07*np.sin(4.08*phase))*np.exp(-x*4)
        elif kind=='bass': wave=(np.sin(phase)+.16*np.sin(phase*2))*np.exp(-x*2.2)
        elif kind=='pad': wave=.65*np.sin(phase)+.20*np.sin(phase*2)+.15*np.sin(phase*.998)
        elif kind=='shaker':
            noise=rng.normal(0,1,count).astype(np.float32);wave=np.concatenate(([0],np.diff(noise)))*.35*np.exp(-x*32)
        elif kind=='kick': wave=np.sin(2*np.pi*(45*x+48*.045*(1-np.exp(-x/.045))))*np.exp(-x*18)
        else: wave=np.sin(phase)*np.exp(-x*9)
        sig=(wave*attack*release*amp).astype(np.float32);out[a:a+count,0]+=sig*math.sqrt(1-pan);out[a:a+count,1]+=sig*math.sqrt(1+pan)
    for i in range(math.ceil(timeline['duration']/beat)):
        t=i*beat; scene=next((s for s in reversed(scenes) if t>=s['start']),scenes[0]);mood=scene.get('mood','happy')
        chord=chords[(i//4)%4]; root=chord[0]+key; notes=[v+key for v in chord]
        amt=.70 if mood=='tense' else .85 if mood=='wonder' else 1.0
        if i%4==0:
            for n in notes:add(t,beat*3.95,n+12,.010*amt,'pad',-.18)
        if i%2==0:add(t,beat*.9,root-12,.040*amt,'bass',0)
        # Short alternating marimba and soft celesta, with a little off-beat bounce.
        n=notes[motif[i%8]]+12
        add(t,beat*.88,n,.040*amt,'wood',-.20 if i%2 else .20)
        if i%4 in (1,3):add(t+beat*.51,beat*.65,notes[(i+seed)%3]+24,.025*amt,'bell',.38)
        if i%4 in (0,2):add(t,.22,36,.026*amt,'kick',0)
        add(t+beat*.48,.09,95,.012*amt,'shaker',-.48)
        if i%4==3:add(t+beat*.8,.10,96,.009*amt,'shaker',.4)
    # Short original accents on changes, ending on a gentle resolved tonic.
    for scene in scenes[1:]:
        t=scene['start']; add(t,.28,72+key,.027,'bell',.25)
    end=max(0,timeline['duration']-1.1)
    for j,n in enumerate([72,76,79]):add(end+j*.12,.8,n+key,.025,'bell',(-1)**j*.25)
    fade=min(length,round(SR*.55));out[-fade:]*=np.linspace(1,0,fade)[:,None];out[:min(720,length)]*=np.linspace(0,1,min(720,length))[:,None]
    # Target RMS before ducking, providing a noticeable cheerful bed beneath dialogue.
    rms=np.sqrt(np.mean(out*out));out*=min(.049/max(rms,1e-6),3.0)
    return out
