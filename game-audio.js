// Local HTML audio keeps sound working even when index.html is opened directly.
function createGameAudio(){
  const surf=new Audio('audio/shore.mp3');
  const cast=new Audio('audio/rod-cast.mp3');
  const bite=new Audio('audio/bite.mp3');
  surf.loop=true;
  const volume=document.getElementById('gameVolume');
  const toggle=document.getElementById('gameMute');
  let active=false, muted=false, distanceGain=1, nextUpdate=0;
  try{
    const preferences=JSON.parse(localStorage.getItem('stillwater.audio'));
    if(preferences){
      muted=preferences.muted===true;
      if(Number.isFinite(preferences.volume))volume.value=preferences.volume;
    }
  }catch{}

  const audible=()=>active&&!muted&&!document.hidden&&volume.valueAsNumber>0;
  function play(clip){
    // A blocked autoplay request must never interrupt a cast.
    clip.play().catch(()=>{});
  }
  function wake(){
    if(audible()&&surf.paused)play(surf);
  }
  function sync(){
    const level=volume.valueAsNumber/100;
    toggle.textContent=muted?'Unmute':'Mute';
    toggle.setAttribute('aria-pressed',String(muted));
    surf.volume=.52*level*distanceGain;
    cast.volume=.9*level;
    bite.volume=.77*level;
    if(audible())wake();
    else{
      surf.pause();
      cast.pause();
      bite.pause();
    }
  }
  function save(){
    sync();
    try{localStorage.setItem('stillwater.audio',JSON.stringify({muted,volume:volume.valueAsNumber}))}catch{}
  }
  toggle.onclick=()=>{
    muted=!muted;
    if(!muted&&volume.valueAsNumber===0)volume.value=70;
    save();
  };
  volume.oninput=()=>{muted=volume.valueAsNumber===0;save()};
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{surf.pause();cast.pause();bite.pause()});
  window.addEventListener('pageshow',sync);
  // Some browsers require another gesture after the introductory story.
  window.addEventListener('pointerdown',wake);
  window.addEventListener('keydown',wake);
  sync();

  function effect(clip){
    if(!audible())return;
    clip.currentTime=0;
    play(clip);
  }
  return {
    setActive(value){
      active=value;
      nextUpdate=0;
      sync();
    },
    updateSurf(time,shoreDistance){
      if(time<nextUpdate||!audible())return;
      nextUpdate=time+.1;
      const target=Math.max(.05,1-shoreDistance()/45);
      distanceGain+=(target-distanceGain)*.2;
      surf.volume=.52*volume.valueAsNumber/100*distanceGain;
    },
    cast:()=>effect(cast),
    bite:()=>effect(bite)
  };
}
