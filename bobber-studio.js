function createBobberStudio(bobber,top){
  const dialog=document.createElement('dialog');
  dialog.style.cssText='margin:auto;width:min(340px,92vw);padding:24px;border:2px solid #efd69e;border-radius:20px;background:#143c38;color:#fff4da;font:16px system-ui';
  dialog.innerHTML=`
    <style>#floatStudio{display:grid;gap:14px}#floatStudio label,#floatStudio footer{display:flex;align-items:center;justify-content:space-between}
    #floatStudio button,#floatStudio select{padding:9px;border:0;border-radius:9px;background:#ffdc93;color:#143c38;font-weight:bold;cursor:pointer}
    #floatStudio input{cursor:pointer}dialog:has(#floatStudio)::backdrop{background:#031f2799}</style>
    <form id="floatStudio">
      <h2>Bea’s Bobber Shop</h2>
      <svg viewBox="0 0 240 112" width="100%" style="background:#297673;border-radius:12px">
        <ellipse cx="120" cy="81" rx="63" ry="10" fill="none" stroke="#96d8ca"/>
        <ellipse cx="120" cy="58" rx="20" ry="35"/>
        <ellipse cx="120" cy="32" rx="21" ry="11"/>
      </svg>
      <label>Shape<select name="shape"><option>Classic</option><option>Round</option><option>Slender</option></select></label>
      <label>Premium bobber<select name="gearBobber"><option value="">Standard</option><option value="spark">Starlight bobber · 180 coins</option><option value="deep">Deepwater bobber · 320 coins</option></select></label>
      <label>Bait<select name="bait"><option value="">No bait</option><option value="glow">Glow bait · 90 coins</option><option value="spiced">Spiced bait · 160 coins</option></select></label>
      <label>Body<input name="base" type="color"></label>
      <label>Cap<input name="cap" type="color"></label>
      <footer><button type="button">Cancel</button><button>Equip bobber</button></footer>
    </form>`;
  document.body.append(dialog);
  const form=dialog.querySelector('form'),{shape,base,cap}=form.elements;
  const [,bodyPreview,capPreview]=dialog.querySelectorAll('ellipse');
  const gearBobber=form.elements.gearBobber,bait=form.elements.bait;
  gearBobber.onchange=()=>{
    const prices={spark:180,deep:320};
    if(gearBobber.value&&typeof window.buyTackle==='function'&&!window.buyTackle('bobber',gearBobber.value,prices[gearBobber.value]))gearBobber.value='';
  };
  bait.onchange=()=>{
    const prices={glow:90,spiced:160};
    if(bait.value&&typeof window.buyTackle==='function'&&!window.buyTackle('bait',bait.value,prices[bait.value]))bait.value='';
  };
  const sizes={Classic:[.13,.23],Round:[.19,.19],Slender:[.095,.28]};
  const key='mossyCove.bobber';
  let equipped={shape:'Classic',base:'#'+bobber.material.color.getHexString(),cap:'#'+top.material.color.getHexString()};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved && Object.hasOwn(sizes,saved.shape) && [saved.base,saved.cap].every(c=>/^#[a-f0-9]{6}$/i.test(c)))equipped=saved;
  }catch{}
  bobber.material=bobber.material.clone();
  top.material=top.material.clone();
  function apply(){
    const [r,h]=sizes[equipped.shape];
    const premium=gearBobber.value==='deep'?1.28:gearBobber.value==='spark'?1.12:1;
    bobber.scale.set(r*premium,h*premium,r*premium);
    top.scale.set(r+.01,.07,r+.01);
    bobber.material.color.set(equipped.base);
    top.material.color.set(equipped.cap);
    if(gearBobber.value==='spark')bobber.material.emissive?.set('#4f3db8');
  }
  apply();
  function preview(){
    const [r,h]=sizes[shape.value];
    bodyPreview.setAttribute('rx',150*r);
    bodyPreview.setAttribute('ry',150*h);
    bodyPreview.setAttribute('fill',base.value);
    capPreview.setAttribute('rx',150*(r+.01));
    capPreview.setAttribute('cy',58-150*(h-.06));
    capPreview.setAttribute('fill',cap.value);
  }
  form.oninput=preview;
  form.querySelector('button').onclick=()=>dialog.close();
  form.onsubmit=e=>{
    e.preventDefault();
    equipped={shape:shape.value,base:base.value,cap:cap.value};
    try{localStorage.setItem('mossyCove.selectedTackle',JSON.stringify({bobber:gearBobber.value,bait:bait.value}))}catch{}
    apply();
    try{localStorage.setItem(key,JSON.stringify(equipped))}catch{}
    dialog.close();
  };
  return {dialog,open(){
    shape.value=equipped.shape;
    base.value=equipped.base;
    cap.value=equipped.cap;
    try{
      const tackle=JSON.parse(localStorage.getItem('mossyCove.selectedTackle')||'{}');
      gearBobber.value=tackle.bobber||'';bait.value=tackle.bait||'';
    }catch{}
    preview();
    dialog.showModal();
  }};
}
