// Visual acting for cartoon performances. Every reaction has anticipation,
// emphasis and a settle; use shot timing instead of repeated speech-driven mouth flaps.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
function acting(k,mood='happy',phase=0){
  const {local=0,u=0}=k.performance||{};
  const strength=k.silentPerformance?1:.62;
  const first=Math.exp(-local*4)*Math.sin(local*13), settle=smooth(local/.32), tail=1-smooth((u-.82)/.18);
  const pulse=Math.sin(Math.PI*clamp((local-.18)/.65))*tail;
  const breath=Math.sin(local*3+phase);
  const pose=mood==='shock'?{lift:35*Math.max(0,first),tilt:-.13*first,squash:-.078*first,head:.13*first,gesture:.38*pulse,eye:1.14+.10*pulse,brow:-12*pulse}
    :mood==='sad'?{lift:0,tilt:-.055*settle,squash:.05*settle,head:.075*settle+.02*breath,gesture:0,eye:.83,brow:5}
    :mood==='joy'?{lift:24*Math.max(0,Math.sin(local*6))*tail,tilt:.055*Math.sin(local*5+phase),squash:.045*Math.sin(local*6),head:.06*breath,gesture:.2*pulse,eye:1,brow:-4}
    :{lift:12*pulse,tilt:.025*breath,squash:.025*pulse,head:.045*Math.sin(local*3+phase),gesture:.18*pulse,eye:1+.06*pulse,brow:-3*pulse};
  return {
    lift:pose.lift*strength,
    tilt:pose.tilt*strength,
    squash:pose.squash*strength,
    head:pose.head*strength,
    gesture:pose.gesture*strength,
    eye:1+(pose.eye-1)*strength,
    brow:pose.brow*strength,
  };
}
module.exports={acting};
