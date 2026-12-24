// The opening uses the same betta portrait as the fish guide and the catch bar.
function createOpening(portrait,onPierChange=()=>{}){
  const dialog=document.getElementById('opening');
  const stage=dialog.querySelector('.memory-art');
  const caption=dialog.querySelector('.memory-text');
  const next=dialog.querySelector('.memory-next');
  const back=dialog.querySelector('.memory-back');
  const pause=dialog.querySelector('.memory-pause');
  const progressTrack=dialog.querySelector('.memory-progress');
  progressTrack.replaceChildren();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes=[
    {heading:'Every morning',text:'Every morning began the same way: I tapped twice on your bowl. You knew the sound and swam over. I waited for that little flick of your tail before carrying you with me to the pier. Two taps, a hello, and the promise of another day together.',duration:7,art:'home',animation:'morning'},
    {heading:'Our trip to the pier',text:'I brought you to the end of the pier so we could watch the waves together. I used to tell you the sea was the biggest bowl in the world. You drifted toward the sunlit glass while I sat beside you and made up stories about where the tide might take us.',duration:7,art:'pier',animation:'pier'},
    {heading:'As the bowl tumbled',text:'A sudden gust caught the bowl. I reached for you, but it slipped from my hands and tumbled toward the sea. In those few impossible seconds, the pier disappeared; every happy memory rushed back, one after another—beginning with the night I found you.',duration:6,art:'pier',animation:'loss'},
    {heading:'The night I found you',text:'After a hard rain, I found a chipped glass jar on the steps of our old building. A note, blurred to blue ink, said only: “I can’t keep him. Please let him be loved.” You were so small, yet still turned toward the light. I held that jar all the way upstairs and made a home for you before I knew your name.',duration:7,art:'found',animation:'found-memory'},
    {heading:'A name, and a home',text:'I carried you home with both hands wrapped around the glass, terrified every crack would matter. You circled once, then turned toward my voice. I named you Jerry—not because it was grand, but because it sounded like someone who might stay. When I woke the next morning, you were still there.',duration:7,art:'home',animation:'home'},
    {heading:'Two taps',text:'You learned those two taps before I knew you were listening for them. I learned the tiny turn of your tail that meant you had noticed me. It became our quiet hello, the first small promise we kept making to each other every day.',duration:7,art:'home',animation:'morning'},
    {heading:'The days you kept',text:'On days I didn’t know what to say, I told you anyway: the weather, the tea gone cold, the thing I was afraid to try. You drifted through your water while I found a way to finish the sentence. Somehow, saying it beside you made the hard things feel carryable.',duration:7,art:'home',animation:'quiet'},
    {heading:'A game of sunlight',text:'A stripe of afternoon sun used to crawl across the wall. You followed it with your fins, and I followed you with my eyes. Sometimes you would turn just as the light reached you, as if you had caught it. For a little while, the whole world was small enough to feel safe.',duration:7,art:'home',animation:'quiet'},
    {heading:'Waterlight',text:'Your ripples climbed the walls and traveled across the ceiling. I watched the room shimmer and change around us. Even after the water went still, those moving patches of light stayed with me: proof that a little life can make a whole room feel less alone.',duration:7,art:'pier',animation:'dusk'},
    {heading:'The biggest bowl in the world',text:'I remember another afternoon at the pier: the sea caught the sun and scattered it into a thousand trembling windows. You rose toward the light. I laughed and told you the whole ocean was yours to explore, and for a moment I believed we could go anywhere together.',duration:7,art:'pier',animation:'pier'},
    {heading:'A promise',text:'Then the memory faded, and the sea was huge and cold again. I tapped twice against the empty bowl. Somewhere out there, a flash of red and blue answered the sun. “Hang on, Jerry,” I whispered, holding on to every ordinary morning. “I’m coming.”',duration:9,art:'pier',animation:'promise'}
  ];
  const steps=Array.from({length:scenes.length},()=>{
    const segment=document.createElement('span'),fill=document.createElement('i');
    segment.append(fill);
    progressTrack.append(segment);
    return fill;
  });
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const fish=`<image href="${portrait}" x="-53" y="-36" width="106" height="72"/>`;
  const bowl=`<path d="M-46 -114C-92 -80 -76 -22 -34 0H34C76 -22 92 -80 46 -114Z" fill="#f0fffa" fill-opacity=".35" stroke="#fff9dd" stroke-width="3"/>
    <path d="M-65 -91Q-35 -98 0 -91T65 -91Q85 -35 33 -2H-33Q-85 -35 -65 -91" fill="url(#glassWater)" opacity=".89"/>
    <ellipse cy="-114" rx="48" ry="6" stroke="#fffde1" stroke-width="4" fill="#ecfff9" fill-opacity=".25"/>
    <path d="M-55 -87Q-67 -69 -58 -48M57 -47L53 -38" stroke="white" stroke-opacity=".75" stroke-linecap="round" fill="none" stroke-width="6"/>
    <g fill="none" stroke="#eefcda" opacity=".8"><circle cx="41" cy="-78" r="4"/><circle cx="49" cy="-85" r="2"/><circle cx="-38" cy="-40" r="2"/></g>`;
  function coast(dusk){
    return `<rect width="1000" height="480" fill="url(#skyLight)"/>
      <g fill="#fff6da" opacity="${dusk?.18:.63}">
        <path d="M0 102H348Q345 88 300 85Q271 45 232 73Q191 6 110 65Q81 53 55 88L0 92Z"/>
        <path d="M640 131H1000V93Q964 55 897 87Q852 31 783 96Q739 80 704 115Z"/>
      </g>
      ${dusk?repeat(42,i=>`<circle cx="${i*167%1000}" cy="${i*43%170}" r="${i%3*.5+1}" fill="#fff4c4" opacity=".78"/>`):''}
      <circle cx="692" cy="${dusk?211:146}" r="83" fill="#ffd78f" opacity=".25"/>
      <circle cx="692" cy="${dusk?211:146}" r="54" fill="#fff0b7"/>
      <path fill="#687e7d" d="M0 244V158L72 140L135 179L188 159L298 223L531 246L751 224L842 162L885 185L1000 126V255Z"/>
      <path fill="#2b575e" d="M0 255V208L90 170L173 217L259 244L744 249L808 215L891 203L943 166L1000 183V258Z"/>
      <g transform="translate(855 212)"><path fill="#fff0c9" d="M-20 0L-11 -78H11L20 0Z"/><path d="M-15 -35H15L13 -54H-13Z" fill="#cf5947"/>
        <path fill="#553c3f" d="M-19 -73V-93L0 -108L19 -93V-73Z"/><path fill="#ffe88b" d="M-12 -90H12V-78H-12Z"/></g>
      <g fill="none" stroke="#34515a" stroke-width="3" stroke-linecap="round"><path d="M504 85Q516 83 524 93Q530 79 542 79M555 109Q563 107 570 115Q575 105 582 105M198 130Q210 128 221 139Q228 127 242 129"/></g>
      <rect y="243" width="1000" height="237" fill="url(#tidalWater)"/>
      <g stroke-linecap="round" fill="none">
        ${repeat(72,i=>`<path d="M${i*173%1030-38} ${248+i*71%229}h${12+i*29%83}" stroke="#a5f0ea" stroke-width="${2+i%3}" opacity=".29"/>`)}
        ${repeat(23,i=>`<path d="M${690-i*2-(i%3)*23} ${247+i*8}h${38+(i%4)*11}" stroke="#ffdc90" stroke-width="${2+i%5}" opacity="${.85-i*.033}"/>`)}
      </g>`;
  }
  function home(){
    return `<rect width="1000" height="480" fill="#bc7251"/>
      ${repeat(16,i=>`<rect x="${i*66}" width="60" height="420" fill="#e6a974"/>`)}
      <rect x="53" y="-60" width="750" height="422" rx="12" fill="#fff0c6" stroke="#8b4f39" stroke-width="11"/>
      <g transform="translate(73 -17) scale(.71)">${coast(false)}</g>
      <path d="M274 0V330M73 102H783M723 0V330" stroke="#ffe9b5" stroke-width="16"/>
      <path d="M600 0L155 405H370L744 0Z" fill="#fff6cd" opacity=".22"/>
      <rect y="384" width="1000" height="96" fill="#874430"/>
      <path d="M0 352H1000V423H0Z" fill="#d88e52"/>
      <path d="M0 391H1000M0 423H1000" stroke="#ffc582" stroke-width="5"/>
      <g fill="#326257"><path d="M180 307Q40 292 77 141Q166 159 180 307M177 297Q125 167 209 92Q254 173 177 297M184 301Q203 173 310 204Q290 283 184 301"/>
        <path fill="#ae4933" d="M100 282H255L235 384H121Z"/><rect x="94" y="272" rx="6" width="168" height="27" fill="#f57a4c"/></g>
      <ellipse cx="488" cy="394" rx="221" ry="16" fill="#693b39" opacity=".42"/>
      <g transform="translate(482 390) scale(2.68)">${bowl}
        <g id="pet">${fish}</g>
      </g>
      <g id="finger"><path fill="#e9ae83" d="M1000 268L896 233Q870 205 833 211L710 218Q672 220 681 245Q685 256 709 255L794 254Q774 278 791 290Q778 329 819 340L862 343L1000 391Z"/>
        <path fill="#3c7581" d="M1000 237L917 217L864 366L1000 421Z"/>
        <path fill="none" stroke="#b86c4e" stroke-width="4" d="M793 290L830 290M795 318L825 318"/></g>
      <path id="tap" stroke="#fff9cd" fill="none" stroke-width="6" stroke-linecap="round" d="M665 190L655 172M681 191L693 171M670 279L675 299"/>`;
  }
  function found(memory){
    return `<rect width="1000" height="480" fill="${memory?'#e1a276':'#3d5368'}"/>
      <path d="M0 0H1000V258L807 224L620 258L443 224L235 260L0 231Z" fill="${memory?'#f1c18c':'#526b78'}"/>
      <path d="M0 95H1000M0 137H1000M0 179H1000" stroke="${memory?'#b87555':'#263b50'}" stroke-width="5" opacity=".7"/>
      <path d="M0 268L1000 244V480H0Z" fill="${memory?'#9d684f':'#263d4c'}"/>
      <path d="M0 338H1000M0 402H1000" stroke="${memory?'#d59668':'#52606a'}" stroke-width="8" opacity=".65"/>
      <path d="M0 444Q244 414 463 448T1000 431V480H0Z" fill="${memory?'#bd825b':'#345764'}"/>
      <ellipse cx="482" cy="442" rx="187" ry="17" fill="#102d3a" opacity=".55"/>
      <g id="rain" stroke="${memory?'#ffe3ad':'#b7d8e0'}" stroke-width="3" opacity="${memory ? .13 : .72}">
        ${repeat(42,i=>`<path d="M${i*83%1030} ${i*67%300}l-9 23" stroke-linecap="round"/>`)}
      </g>
      <g id="porchLight">
        <path d="M786 0V145M744 145H828L810 174H762Z" fill="${memory?'#784e42':'#263a48'}"/>
        <circle cx="786" cy="159" r="38" fill="#ffd58d" opacity="${memory ? .13 : .25}"/>
        <path d="M773 149H799V166H773Z" fill="#ffe8ad"/>
      </g>
      <path d="M601 263H914V280H601Z" fill="${memory?'#e5b27d':'#8c6a58'}"/>
      <g id="jar" transform="translate(474 411) scale(1.04)">${bowl}
        <g id="pet"><g transform="translate(0 -52) scale(.75)">${fish}</g></g>
      </g>
      <g transform="rotate(-5 740 354)">
        <rect x="677" y="315" width="159" height="78" rx="4" fill="${memory?'#f4dbad':'#dfd1ad'}" stroke="#755a48" stroke-width="3"/>
        <path d="M694 332H817M694 343H806" stroke="#887665" stroke-width="2" opacity=".55"/>
        <text x="757" y="365" text-anchor="middle" fill="#624c47" font-family="Georgia,serif" font-size="16">PLEASE LET HIM</text>
        <text x="757" y="383" text-anchor="middle" fill="#624c47" font-family="Georgia,serif" font-size="16">BE LOVED</text>
      </g>
      <path id="jarGlint" d="M432 305Q414 351 434 374M539 309L547 332" fill="none" stroke="#fff5d6" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
  }
  function pier(scene){
    const falling=scene==='loss',dusk=scene==='dusk'||scene==='promise';
    return `${coast(dusk)}
      <ellipse cx="242" cy="438" rx="330" ry="21" fill="#0b3441" opacity=".45"/>
      ${[65,233,467].map(x=>`<g transform="translate(${x} 306)">
         <rect width="44" height="138" fill="#583c37"/><rect width="14" height="131" fill="#8d4d34"/>
         <path d="M-4 62H49M-4 73H49M-4 84H49" stroke="#d6a469" stroke-width="9"/>
         <path d="M-29 133H67M-12 143H44" stroke="#79c5bc" stroke-width="4" stroke-linecap="round"/></g>`).join('')}
      <rect y="312" width="546" height="29" fill="#5a3533"/>
      ${repeat(9,i=>`<g transform="translate(${i*61} 303)"><rect width="60" height="24" rx="3" fill="#ad5f3d"/><rect width="60" height="7" rx="2" fill="#f2ac67"/><circle cx="12" cy="317" r="3" fill="#704338"/></g>`)}
      <g transform="translate(${dusk?348:331} 302)">
        <ellipse cy="-2" rx="113" ry="8" fill="#743f32" opacity=".58"/>
        <path d="M-22 -58L-62 -11H31L69 -73L82 -14" stroke="#1c3844" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M64 -25L94 -29L112 -12Q122 0 107 0H69ZM-58 -31L-92 -41L-98 -5H-64Z" fill="#583931"/>
        <g transform="rotate(${dusk?16:4})">
          <rect x="-92" y="-141" width="67" height="97" rx="17" fill="#a44732"/>
          <path fill="#d87547" d="M-94 -133Q-60 -153 -27 -128L-43 -94L-95 -100Z"/>
          <path d="M-74 -111V-61" stroke="#f5bc72" stroke-width="10"/>
          <path d="M-56 -41Q-62 -152 -14 -166Q31 -165 42 -57L32 -31Z" fill="#347486"/>
          <path d="M-47 -126Q-13 -180 15 -135L8 -84" fill="none" stroke="#f0bd72" stroke-width="11"/>
          <g transform="rotate(${dusk?15:6} 0 -172)">
            <path d="M-27 -155V-198H16V-151Q0 -138 -27 -155" fill="#b96e51"/>
            <path d="M-40 -210Q-37 -268 25 -247Q53 -239 51 -203L59 -190L50 -186Q48 -144 1 -160L-26 -177Z" fill="#edb080"/>
            <path d="M-41 -191Q-66 -228 -36 -251L40 -241Q12 -206 -7 -213V-187L-27 -178Z" fill="#433139"/>
            <circle cx="-16" cy="-188" r="13" fill="#e9a577"/>
            <ellipse cx="32" cy="-198" rx="5" ry="7" fill="#203744"/>
            <ellipse cx="23" cy="-182" rx="9" ry="5" fill="#d98262"/>
            <path d="M29 -171Q36 ${scene==='pier'?-164:-176} 41 -171" fill="none" stroke="#873f37" stroke-width="3"/>
            <path d="M-55 -214Q-64 -266 -18 -274Q38 -288 57 -230Z" fill="#ef7542"/>
            <path d="M-52 -228L49 -243" stroke="#ac4932" stroke-width="12"/>
            <ellipse cx="2" cy="-223" rx="81" ry="12" transform="rotate(-8 2 -223)" fill="#ffa657"/>
          </g>
          <g id="sleeve">
            <path d="M-14 -127L20 -72L91 -60" fill="none" stroke="#235469" stroke-width="37" stroke-linejoin="round" stroke-linecap="round"/>
            <path d="M-14 -130L20 -76L87 -64" fill="none" stroke="#40899b" stroke-width="29" stroke-linejoin="round" stroke-linecap="round"/>
            <path d="M81 -81L77 -47" stroke="#ffd693" stroke-width="9"/>
            <path d="M102 -61L122 -60" stroke="#edaf80" stroke-width="20" stroke-linecap="round"/>
          </g>
        </g>
      </g>
      <g transform="translate(500 302) scale(.82)"><g id="spill">${bowl}</g></g>
      ${dusk?'':`<g id="pet">${fish}</g>`}
      ${falling?`<g id="gust" fill="none" stroke="#fff3cf" stroke-linecap="round" stroke-width="4">
        <path d="M280 110Q443 174 576 123Q636 93 584 91Q553 94 574 109M376 147Q537 189 638 134M415 177H535"/></g>
        <g id="droplets" fill="#d2ffed"><ellipse cx="0" cy="0" rx="4" ry="7"/><circle cx="18" cy="-17" r="4"/><circle cx="-7" cy="-29" r="3"/></g>
        <g transform="translate(720 394)"><g id="spray" fill="#d2ffed">
          ${repeat(12,i=>`<ellipse transform="rotate(${i*14-77})" cy="-${i%2?65:48}" rx="5" ry="14"/>`)}
          <path d="M-50 0L-64 -32L-15 -11L0 -64L20 -13L53 -36L39 0Z"/></g>
          <ellipse id="splash" rx="90" ry="12" stroke="#dafff3" stroke-width="5" fill="none"/></g>`:''}
      ${dusk?`<rect width="1000" height="480" fill="#211f55" opacity=".22"/>
        <path id="echo" d="M437 226L428 211M450 224L452 206M432 264L416 273" fill="none" stroke="#fffad5" stroke-width="4" stroke-linecap="round"/>
        <g id="glint" fill="none" stroke-width="7" stroke-linecap="round">
          <path d="M688 293Q719 283 734 293" stroke="#ff513b"/>
          <path d="M675 300Q697 293 716 300" stroke="#409dff"/>
          <path d="M721 275V295M711 285H731" stroke="#fffadb" stroke-width="3"/>
        </g>`:''}`;
  }

  let page=0,elapsed=0,paused=false,previous=0,frame,finish;
  function draw(){
    const scene=scenes[page],dusk=scene.animation==='dusk'||scene.animation==='promise';
    onPierChange(scene.art==='pier');
    const box=matchMedia('(max-width:660px)').matches?'185 0 630 480':'0 0 1000 480';
    stage.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" aria-hidden="true">
      <defs>
        <linearGradient id="skyLight" x2="0" y2="1">
          <stop stop-color="${dusk?'#25375b':'#85cdd2'}"/><stop offset=".52" stop-color="${dusk?'#ff9671':'#ffe1a3'}"/>
        </linearGradient>
        <linearGradient id="tidalWater" x2="0" y2="1">
          <stop stop-color="${dusk?'#568594':'#4ca4a2'}"/><stop offset="1" stop-color="#10455d"/>
        </linearGradient>
        <linearGradient id="glassWater" x2="0" y2="1">
          <stop stop-color="#a9f0da"/><stop offset="1" stop-color="#3295b1"/>
        </linearGradient>
      </defs>${scene.art==='home'?home():scene.art==='found'?found(scene.animation==='found-memory'):pier(scene.animation)}</svg>`;
    dialog.querySelector('.memory-heading').textContent=scene.heading;
    caption.textContent=scene.text;
    next.textContent=page===scenes.length-1?'Find Jerry →':'Next →';
    back.disabled=page===0;
    elapsed=0;
    frameAt(0);
  }

  function frameAt(t){
    const clamp=v=>Math.max(0,Math.min(1,v));
    const move=(id,value)=>stage.querySelector('#'+id).setAttribute('transform',value);
    const alpha=(id,value)=>stage.querySelector('#'+id).setAttribute('opacity',clamp(value));
    const tap=Math.max(0,1-Math.abs(t-1)*5,1-Math.abs(t-1.45)*5);
    const animation=scenes[page].animation;
    if(animation==='home'||animation==='morning'||animation==='quiet'){
      move('finger',`translate(${24-36*tap} 0)`);
      alpha('tap',tap);
      move('pet',`translate(${-16+30*clamp((t-1.45)/1.2)} ${-54+3*Math.sin(t*2.5)}) scale(.86)`);
    }else if(animation==='pier'){
      move('pet',`translate(${500+5*Math.sin(t)} ${258+2*Math.sin(3*t)}) scale(.65)`);
    }else if(animation==='loss'){
      const tilt=clamp((t-1.1)/.8);
      const angle=90*tilt*tilt*(1-clamp((t-2.18)/1.1));
      move('spill',`rotate(${angle} 34 0)`);
      move('sleeve',`rotate(${-28*tilt} -14 -127)`);
      alpha('gust',Math.min((t-.35)*2,(2.1-t)*2));
      move('gust',`translate(${170*(t-1.1)} 0)`);
      // Follow the bowl lip, then travel in a gravity-driven arc to the surface.
      const flight=clamp((t-1.9)/.93);
      const a=tilt*tilt*Math.PI/2;
      const x=528-28*Math.cos(a)+(44+26*tilt)*Math.sin(a)+122*flight;
      const y=302-28*Math.sin(a)-(44+26*tilt)*Math.cos(a)-100*flight+220*flight*flight;
      move('pet',`translate(${x} ${y}) rotate(${-30*tilt+95*flight}) scale(.65)`);
      alpha('pet',(2.92-t)*10);
      const drops=clamp((t-2)/.79);
      move('droplets','translate('+(621+48*drops)+' '+(297+97*drops*drops)+')');
      alpha('droplets',Math.min(drops*7,(1-drops)*7));
      const impact=clamp((t-2.8)/.95);
      move('spray',`scale(${Math.sin(impact*Math.PI)})`);
      alpha('spray',1-impact);
      move('splash',`scale(${clamp((t-2.8)/1.6)})`);
      alpha('splash',(4.9-t)*.7);
    }else if(animation==='found'||animation==='found-memory'){
      move('pet',`translate(${2*Math.sin(t*2)} ${2*Math.sin(t*2.4)})`);
      alpha('rain',animation==='found'?Math.max(.12,.72-t*.07):.12);
      alpha('jarGlint',.56+.2*Math.sin(t*3));
    }else{
      move('sleeve',`rotate(${-12+7*tap} -14 -127)`);
      alpha('echo',tap);
      move('glint',`translate(${6*t} ${3*Math.sin(3*t)})`);
      alpha('glint',clamp((t-1.55)*3)*(.68+.32*Math.sin(3*t)));
    }
  }
  function progress(){
    steps.forEach((s,i)=>s.style.transform='scaleX('+(i<page?1:i>page?0:reduced?1:elapsed/scenes[page].duration)+')');
  }
  function go(index){
    if(!dialog.open)return;
    if(index>=scenes.length){end();return}
    page=Math.max(0,index);
    draw();
    progress();
  }
  function play(now){
    if(!dialog.open)return;
    if(!paused&&!document.hidden){
      elapsed+=Math.min(.1,(now-previous)/1000);
      if(elapsed>=scenes[page].duration)go(page+1);
      else{
        frameAt(elapsed);
        progress();
      }
    }
    previous=now;
    if(dialog.open)frame=requestAnimationFrame(play);
  }
  function end(){
    if(!dialog.open)return;
    cancelAnimationFrame(frame);
    dialog.close();
    stage.replaceChildren();
    finish();
  }
  next.onclick=()=>go(page+1);
  back.onclick=()=>go(page-1);
  pause.onclick=()=>{
    paused=!paused;
    pause.textContent=paused?'Resume':'Pause';
  };
  dialog.querySelector('.memory-skip').onclick=end;
  dialog.oncancel=e=>{e.preventDefault();end()};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'||e.code==='Space'){
      e.preventDefault();
      if(!e.repeat)go(page+(e.code==='ArrowLeft'?-1:1));
    }
  };
  return {
    get open(){return dialog.open},
    start(done){
      finish=done;
      paused=reduced;
      pause.hidden=reduced;
      pause.textContent='Pause';
      dialog.showModal();
      go(0);
      next.focus();
      previous=performance.now();
      if(!reduced)frame=requestAnimationFrame(play);
    }
  };
}
