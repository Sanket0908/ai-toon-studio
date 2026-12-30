"""Original deterministic, nonmusical cartoon Foley for the 12s bubble gag.
Uses only Python standard library. No sampled sounds, music, or external services.
"""
from array import array
import math, random, wave
from pathlib import Path
SR=44100
DURATION=12.0
N=int(SR*DURATION)
random.seed(4039)
left=[0.0]*N
right=[0.0]*N

def add(start, samples, amp, pan=0.):
    i0=round(start*SR)
    lg=math.sqrt((1-pan)/2); rg=math.sqrt((1+pan)/2)
    for i,v in enumerate(samples):
        j=i+i0
        if 0<=j<N:
            left[j]+=amp*lg*v
            right[j]+=amp*rg*v

def swoosh(t, dur=.25, amp=.14, pan=0.):
    n=int(dur*SR); slow=0.; fast=0.; buf=[]
    for j in range(n):
        v=random.uniform(-1,1); slow=.97*slow+.03*v; fast=.67*fast+.33*v
        x=j/max(n-1,1); env=math.sin(math.pi*x)**1.6
        buf.append(env*(fast-slow))
    add(t,buf,amp,pan)

def thump(t, dur=.20, amp=.18, pan=0.):
    n=int(dur*SR); phase=0.; buf=[]
    for j in range(n):
        x=j/SR; phase+=2*math.pi*(112-63*x/dur)/SR
        env=(1-math.exp(-x*470))*math.exp(-x*18)
        buf.append(env*(.77*math.sin(phase)+.15*random.uniform(-1,1)))
    add(t,buf,amp,pan)

def spring(t, dur=.28, amp=.12, pan=0.):
    n=int(dur*SR); a=0.; buf=[]
    for j in range(n):
        x=j/SR; progress=x/dur
        f=190+115*math.sin(progress*math.pi)*math.exp(-progress*1.8)
        a+=2*math.pi*f/SR
        env=math.sin(math.pi*min(1,progress/.18)/2)*math.exp(-12*x)
        buf.append(env*(.65*math.sin(a)+.18*math.sin(a*2.19)+.04*random.uniform(-1,1)))
    add(t,buf,amp,pan)

def bubble_burp(t, dur=.12, amp=.10, pan=0.):
    n=int(dur*SR); phase=0.; buf=[]
    for j in range(n):
        x=j/SR; phase+=2*math.pi*(520+1200*x/dur)/SR
        env=(1-math.exp(-x*500))*math.exp(-x*38)
        buf.append(env*(.58*math.sin(phase)+.22*random.uniform(-1,1)))
    add(t,buf,amp,pan)

def pop(t, dur=.26, amp=.30):
    n=int(dur*SR); phase=0.; fast=0.; slow=0.; buf=[]
    for j in range(n):
        x=j/SR; white=random.uniform(-1,1); fast=.42*fast+.58*white; slow=.95*slow+.05*white
        phase+=2*math.pi*(810+520*x/dur)/SR
        transient=math.exp(-x*60)*(fast-slow)*.93
        tail=math.exp(-x*19)*(.17*math.sin(phase)+.23*(fast-slow))
        body=math.exp(-x*32)*.31*math.sin(2*math.pi*(126*x-80*x*x))
        buf.append(transient+tail+body)
    add(t,buf,amp)

# All sounds are short, synchronized Foley events; no music bed.
bubble_burp(.15,.13,.12,-.50)
swoosh(.89,.28,.24,-.55); bubble_burp(1.26,.12,.11,-.60)
thump(1.74,.14,.12,-.15)
spring(2.63,.35,.22,-.08); swoosh(2.92,.27,.24,.44)
bubble_burp(3.18,.12,.105,.60); thump(3.79,.22,.23,.20)
swoosh(4.58,.32,.09,.30); bubble_burp(5.32,.14,.10,0.)
bubble_burp(6.64,.13,.09,0.); bubble_burp(7.15,.10,.105,0.)
# A short rubbery stretching squeak, an abrupt soap pop, then harmless landing.
spring(7.62,.36,.10,0.); pop(8.015,.28,.64); spring(8.08,.31,.16,0.)
thump(8.72,.30,.24,.05); spring(9.27,.24,.08,.02)
bubble_burp(10.17,.15,.11,-.5); swoosh(10.9,.36,.08,-.5)
peak=max(max(map(abs,left)),max(map(abs,right)),.001)
gain=min(1.6,.78/peak)
samples=array('h')
for l,r in zip(left,right):
    samples.extend((int(max(-1,min(1,l*gain))*32750),int(max(-1,min(1,r*gain))*32750)))
if __import__("sys").byteorder!="little": samples.byteswap()
target=Path(__file__).with_name("foley.wav")
with wave.open(str(target),"wb") as f:
    f.setparams((2,2,SR,N,"NONE","not compressed")); f.writeframes(samples.tobytes())
print(target,"12.0s 44.1 kHz stereo original Foley")
