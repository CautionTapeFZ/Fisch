// A single vector portrait supplies the journal, the catch bar and the world sprite.
function halfmoonBetta(){
  const fanRays=Array.from({length:33},(_,i)=>{
    const a=(i-16)*Math.PI/32;
    const x=122-107*Math.cos(a),y=120+107*Math.sin(a);
    return `<path d="M139 120 Q${90-8*Math.cos(a)} ${120+39*Math.sin(a)} ${x} ${y}" stroke="${i%2?'#fff':'#0c102b'}" stroke-width="${i%2?1.4:4}" opacity=".32"/>`;
  }).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="700" height="480" viewBox="0 0 350 240">
    <defs>
      <linearGradient id="silk" x1="0" y1="0" x2=".24" y2="1">
        <stop stop-color="#ff4826"/><stop offset=".18" stop-color="#ff2016"/>
        <stop offset=".37" stop-color="#ed0710"/><stop offset=".46" stop-color="#ad0518"/>
        <stop offset=".54" stop-color="#122ba8"/><stop offset=".66" stop-color="#124fff"/>
        <stop offset=".86" stop-color="#1783ff"/><stop offset="1" stop-color="#69bdff"/>
      </linearGradient>
      <linearGradient id="stream" href="#silk" x1="1" y1=".2" x2="0" y2=".45"/>
      <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#34374a"/><stop offset=".3" stop-color="#10111a"/>
        <stop offset=".74" stop-color="#02030a"/><stop offset="1" stop-color="#212334"/>
      </linearGradient>
      <pattern id="scale" width="12" height="14" patternUnits="userSpaceOnUse">
        <path d="M6 0Q-4 4 6 8M12 7Q2 11 12 15" fill="none" stroke="#aec8ee" opacity=".2"/>
      </pattern>
      <path id="fan" d="M149 118Q111 77 126 13Q108 3 93 17Q72 10 58 34Q33 31 32 55Q8 60 19 89Q0 101 14 120Q2 144 21 156Q12 178 36 187Q35 208 61 208Q73 233 94 222Q112 239 130 226Q111 168 149 118Z"/>
      <clipPath id="clip"><use href="#fan"/></clipPath>
      <path id="body" d="M124 109C177 111 220 67 282 80Q319 83 338 109L326 114L335 117Q312 149 267 147C211 150 185 128 124 131Q116 120 124 109Z"/>
    </defs>
    <path fill="url(#stream)" d="M243 138Q225 202 316 226Q267 191 276 138M245 134Q205 194 283 231Q242 182 268 139"/>
    <g fill="url(#stream)" stroke="#d7eaff" stroke-width="1.6">
      <path d="M255 89C204 18 163 17 141 20L147 34Q113 24 92 51L101 58Q73 58 63 92Q131 61 169 119Z"/>
      <path d="M258 139C227 197 198 202 162 224L156 209Q117 231 82 186L100 181Q77 174 72 148Q116 170 156 119Z"/>
    </g>
    <g stroke="#f3faff" stroke-width="2" fill="none" opacity=".44">
      <path d="M236 92Q179 32 111 47M220 95Q157 47 91 72M199 105Q148 67 94 84M239 145Q192 197 127 207M218 142Q161 200 106 187M201 141Q154 183 98 161"/>
    </g>
    <use href="#fan" fill="url(#silk)" stroke="#e1f1ff" stroke-width="2.6"/>
    <g clip-path="url(#clip)" fill="none">${fanRays}</g>
    <use href="#body" fill="url(#ink)" stroke="#070917" stroke-width="3"/>
    <use href="#body" fill="url(#scale)"/>
    <path d="M283 81Q245 119 280 145Q315 140 334 117L324 114L337 109Q315 84 283 81Z" fill="url(#ink)"/>
    <path d="M282 90Q251 117 279 140M147 111Q199 100 225 90" fill="none" stroke="#6d7598" stroke-width="2"/>
    <path d="M259 120Q219 105 203 149Q224 172 259 120" fill="url(#stream)" opacity=".92"/>
    <circle cx="302" cy="105" r="10" fill="#f6bc73"/><circle cx="303" cy="105" r="7.6" fill="#020309"/>
    <circle cx="306" cy="102" r="3" fill="#fff"/>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

function createJerryQuest(port,species){
  const image=halfmoonBetta();
  const portrait=`<img src="${image}" alt="Jerry, a black male halfmoon betta with red and blue gradient fins and tail">`;
  const storageKey='saltwind.fish-guide.v1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
  const collected=new Set(species.filter(name=>Array.isArray(saved.collected)&&saved.collected.includes(name)));
  const complete=()=>collected.size===species.length;
  let defeated=complete()&&saved.defeated===true;
  let landed=defeated&&saved.landed===true;
  function save(){
    try{localStorage.setItem(storageKey,JSON.stringify({collected:[...collected],defeated,landed}))}catch{}
  }
  const rarity={name:'One Of A Kind',color:'#ff91e2',bonus:10};
  const dialog=document.getElementById('warden');
  const action=document.getElementById('strike');
  const leave=document.getElementById('withdraw');
  const message=document.getElementById('duelMessage');
  const lane=document.getElementById('strikeLane');
  const target=document.getElementById('strikeZone');
  const marker=document.getElementById('strikeMarker');
  const armor=document.getElementById('armor');
  const lives=document.getElementById('lives');
  const timer=document.getElementById('strikeTime');
  let phase='ready',hits,hearts,elapsed,center,width,position,pause,castKeyCode='KeyF',castKeyLabel='F';
  let onVictory,onRetreat;
  function updateCastPrompt(){
    if(!dialog.open)return;
    if(phase==='attack')action.textContent='Strike · '+castKeyLabel;
    else if(phase==='won')action.textContent='Hook Jerry · '+castKeyLabel;
    else if(phase==='lost')action.textContent='Try again · '+castKeyLabel;
    else if(phase==='ready')action.textContent='Begin battle · '+castKeyLabel;
  }

  function guide(){
    const hint=landed?'Pet · Not for sale':!complete()
      ?'Catch every other species in both waters.'
      :defeated?'Warden defeated. Cast from the pier to hook Jerry.'
      :'Cast from the pier to challenge the Tide Warden.';
    document.getElementById('speciesCount').textContent=(collected.size+Number(landed))+' / '+(species.length+1);
    document.getElementById('jerryHint').textContent=hint;
    document.getElementById('jerryProgress').textContent=collected.size+' / '+species.length+' species · '+(defeated?'Warden defeated':'Warden unbeaten');
  }
  document.getElementById('jerryRarity').textContent=rarity.name;
  document.getElementById('jerryPortrait').innerHTML=portrait;
  document.getElementById('jerryPort').textContent='Island '+(port.tier+1)+' · '+port.name;
  document.getElementById('duelPort').textContent=port.name+' · Boss battle';

  function nextAttack(){
    phase='attack';
    elapsed=0;
    width=.27-.025*hits;
    center=.21+.58*Math.random();
    target.style.left=(center-width/2)*100+'%';
    target.style.width=width*100+'%';
    message.textContent='Strike when the white marker crosses the gold band.';
    action.textContent='Strike · '+castKeyLabel;
    action.disabled=false;
    tick(0);
  }
  function tick(dt){
    if(!dialog.open)return;
    if(phase==='recover'){
      pause-=dt;
      if(pause<=0)nextAttack();
      return;
    }
    if(phase!=='attack')return;
    elapsed+=dt;
    const duration=4.5-hits*.35;
    position=1-Math.abs((elapsed*(.78+.15*hits))%2-1);
    marker.style.left=position*100+'%';
    timer.style.width=Math.max(0,1-elapsed/duration)*100+'%';
    if(elapsed>=duration)resolveStrike(false);
  }
  function resolveStrike(hit){
    if(hit)hits++;
    else hearts--;
    armor.textContent='Shell '+(4-hits)+' / 4';
    lives.textContent='Hearts '+hearts+' / 3';
    dialog.classList.toggle('hurt',!hit);
    document.getElementById('wardenArt').animate(
      [{transform:'translateY(0)'},{transform:hit?'translateY(-7px)':'scale(1.1)'},{transform:'none'}],300);
    if(hits===4){
      defeated=true;
      save();
      guide();
      phase='won';
      lane.hidden=true;
      message.textContent='Shell shattered! Jerry is on your line. Hold '+castKeyLabel+' to move right and release to move left.';
      action.textContent='Hook Jerry · '+castKeyLabel;
    }else if(hearts===0){
      phase='lost';
      lane.hidden=true;
      message.textContent='The Warden broke your line. Your collection is safe.';
      action.textContent='Try again · '+castKeyLabel;
    }else{
      phase='recover';
      pause=.65;
      message.textContent=hit?'Direct hit! The Warden is speeding up.':'The Warden struck back! One heart lost.';
      action.textContent='Get ready…';
      action.disabled=true;
    }
  }
  function act(){
    if(phase==='attack')resolveStrike(Math.abs(position-center)<=width/2);
    else if(phase==='ready'||phase==='lost'){
      hits=0;
      hearts=3;
      dialog.classList.remove('hurt');
      armor.textContent='Shell 4 / 4';
      lives.textContent='Hearts 3 / 3';
      lane.hidden=false;
      nextAttack();
    }else if(phase==='won'){
      dialog.close();
      onVictory();
    }
  }
  action.onclick=act;
  leave.onclick=()=>{dialog.close();onRetreat()};
  dialog.oncancel=e=>{e.preventDefault();leave.click()};
  return {
    image,rarity,guide,complete,
    has:name=>collected.has(name),
    get defeated(){return defeated},
    record(name){
      if(name==='Jerry'&&defeated)landed=true;
      else if(species.includes(name))collected.add(name);
      save();
    },
    hook(){
      return {catch:[portrait,'Jerry',7,rarity],baseSpeed:.48,variation:.035};
    },
    challenge(victory,retreat){
      onVictory=victory;
      onRetreat=retreat;
      phase='ready';
      lane.hidden=true;
      action.disabled=false;
      dialog.classList.remove('hurt');
      armor.textContent='Shell 4 / 4';
      lives.textContent='Hearts 3 / 3';
      message.textContent='Break four shell plates before you lose three hearts. Press '+castKeyLabel+' in the gold band. A miss or a timeout costs a heart.';
      action.textContent='Begin battle · '+castKeyLabel;
      dialog.showModal();
      action.focus();
    },
    setCastKey(code,label){
      castKeyCode=code;
      castKeyLabel=label;
      updateCastPrompt();
    },
    handleKey(e,code=castKeyCode){
      if(!dialog.open)return false;
      if(e.code===code){
        e.preventDefault();
        if(!e.repeat)act();
      }
      return true;
    },
    tick
  };
}
