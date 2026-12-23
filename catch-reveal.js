// The same fisher turns to the camera for a catch. A second render pass keeps
// the portrait clear even when the camera moves past a tree or a boat cabin.
function createCatchReveal({THREE,renderer,scene,camera,person,player,walkArms,walkLegs,bettaTexture}){
  const dialog=document.getElementById('catchReveal');
  const game=document.getElementById('game');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=new THREE.Scene(),pivot=new THREE.Group();
  stage.add(pivot,new THREE.HemisphereLight(0xfff8e5,0xffdfcc,1.65));
  const key=new THREE.DirectionalLight(0xfff6dc,2.05);
  key.position.set(-3,5,4);
  key.target=pivot;
  const rim=new THREE.DirectionalLight(0xc6ffff,2.4);
  rim.position.set(3,4,-3);
  rim.target=pivot;
  pivot.add(key,rim);

  const shade=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{amount:{value:0}},
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.0);}`,
    fragmentShader:`varying vec2 vUv;
      uniform float amount;
      void main(){
        float edge=smoothstep(.03,.62,distance(vUv,vec2(.5,.62)));
        gl_FragColor=vec4(mix(vec3(.98,.82,.49),vec3(.02,.13,.16),edge),amount*(.13+.58*edge));
      }`
  }));
  shade.frustumCulled=false;
  shade.renderOrder=-1;
  stage.add(shade);

  const smilePath=new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-.067,2.015,.278),new THREE.Vector3(0,1.933,.286),new THREE.Vector3(.067,2.015,.278));
  const smile=new THREE.Mesh(new THREE.TubeGeometry(smilePath,12,.011,6,false),new THREE.MeshBasicMaterial({color:0x552d28}));
  const cheeks=new THREE.Group();
  cheeks.add(smile);
  const sphere=new THREE.SphereGeometry(1,28,18);
  function oval(parent,material,x,y,z,w,h,d){
    const mesh=new THREE.Mesh(sphere,material);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  }
  const mouth=oval(cheeks,smile.material,0,1.996,.282,.055,.03,.007);
  const blush=new THREE.MeshBasicMaterial({color:0xe98a72});
  for(const side of [-1,1])oval(cheeks,blush,side*.16,2.02,.242,.043,.021,.012).rotation.y=side*.54;
  player.add(cheeks);
  cheeks.visible=false;

  const prize=new THREE.Group(),catchFish=new THREE.Group(),tailFin=new THREE.Group();
  player.add(prize);
  prize.add(catchFish);
  prize.visible=false;
  const body=new THREE.MeshStandardMaterial({roughness:.32,metalness:.12});
  const fin=body.clone(),ink=new THREE.MeshStandardMaterial({color:0x152e39});
  const cream=new THREE.MeshStandardMaterial({color:0xfff4cd});
  const shine=new THREE.MeshBasicMaterial({color:0xfffdf4});
  // Two adjoining sections of one ellipsoid give the belly a clean edge.
  const seam=Math.PI*2/3;
  for(const [surface,from,span,rows] of [[body,0,seam,12],[cream,seam,Math.PI-seam,6]]){
    const section=new THREE.Mesh(new THREE.SphereGeometry(1,40,rows,0,2*Math.PI,from,span),surface);
    section.position.x=.09;
    section.scale.set(.64,.245,.185);
    catchFish.add(section);
  }
  const eye=new THREE.Group();
  eye.position.set(.5,.056,.139);
  catchFish.add(eye);
  oval(eye,cream,0,0,0,.081,.081,.04);
  oval(eye,ink,.015,.001,.028,.055,.056,.028);
  oval(eye,shine,.032,.021,.051,.014,.014,.009);
  oval(catchFish,fin,.11,-.045,.178,.144,.056,.03).rotation.z=.32;
  function makeFin(parent,coords){
    const shape=new THREE.Shape(coords.map(([x,y])=>new THREE.Vector2(x,y)));
    const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.035,bevelSegments:2,bevelThickness:.012,bevelSize:.012}),fin);
    mesh.position.z=-.018;
    parent.add(mesh);
    return mesh;
  }
  tailFin.position.x=-.46;
  catchFish.add(tailFin);
  makeFin(tailFin,[[.05,0],[-.36,.29],[-.26,.01],[-.36,-.26]]);
  const dorsal=makeFin(catchFish,[[.14,.2],[-.17,.36],[-.24,.28],[-.31,.14]]);
  makeFin(catchFish,[[-.03,-.17],[-.19,-.32],[-.22,-.14]]);
  const markings=new THREE.Group();
  catchFish.add(markings);
  for(let i=0;i<6;i++){
    const x=i*.11-.31,y=i%2 ? .11:.054;
    const z=.185*Math.sqrt(1-((x-.09)/.64)**2-(y/.245)**2);
    oval(markings,cream,x,y,z,.029,.021,.012);
  }
  const jerrySprite=new THREE.Sprite(new THREE.SpriteMaterial({map:bettaTexture,depthWrite:false}));
  jerrySprite.scale.set(1.13,.775,1);
  prize.add(jerrySprite);

  const starShape=new THREE.Shape();
  starShape.moveTo(0,1);
  for(const [x,y] of [[.18,.2],[.76,0],[.18,-.2],[0,-1],[-.18,-.2],[-.76,0],[-.18,.2]])starShape.lineTo(x,y);
  const starGeo=new THREE.ShapeGeometry(starShape),gold=new THREE.MeshBasicMaterial({color:0xffdd71});
  const stars=Array.from({length:12},(_,i)=>{
    const star=new THREE.Mesh(starGeo,i%3?gold:shine);
    pivot.add(star);
    return star;
  });

  // Body, fins and the fisher's remark for each species.
  const profiles={
    'Silver salmon':['#79afbb','#456a88','All that swimming upstream, and here we are!'],
    'Bluefin tuna':['#346ba9','#f4bd4c','Good thing I brought my sea legs.'],
    'Reef shark':['#66879b','#41586d','I think it was smiling at me.'],
    'Swordfish':['#387895','#82cfed','A duel at dawn, and I won!'],
    'Golden marlin':['#e4a62c','#e2652f','I struck gold without a shovel!'],
    'Storm serpent':['#8465ba','#82e8ff','Did my rod just rumble?'],
    'Abyssal leviathan':['#22406c','#39ddc7','So THAT’s what was rocking the pier!'],
    'Bluegill':['#4aa69d','#f29e4c','A little blue looks good on you!'],
    'Golden perch':['#f2b546','#d26939','Now where should I perch this one?'],
    'Old puff':['#dfac64','#a0673f','We both held our breath for that one.'],
    'Moonfin koi':['#fff1d5','#ef623c','A little piece of moonlight on my line.'],
    'Crown sturgeon':['#80958c','#e5b747','Your Majesty, welcome aboard!'],
    'Crystal arapaima':['#4dbbb7','#fc8163','I can see my reflection in those scales!'],
    'Starfall dragonfish':['#6556b0','#f5a2cf','I wished on a star. It bit!'],
    'Jerry':[null,null,'Two little taps and you swam right back to me.']
  };
  const bill=new THREE.Mesh(new THREE.ConeGeometry(.037,.36,8),fin);
  bill.rotation.z=-Math.PI/2;
  bill.position.set(.85,.005,0);
  catchFish.add(bill);
  const start=new THREE.Vector3(),towardCamera=new THREE.Vector3();
  const startRotation=new THREE.Quaternion();
  const closeCamera=camera.clone();
  const limbs=[...walkArms,...walkLegs];
  const initialPose=limbs.map(limb=>limb.rotation.clone());
  let elapsed=0,leaving=0,turn=0,pet=false;
  const smooth=x=>THREE.MathUtils.smoothstep(x,0,1);
  // Keep the hands above long quest dialogue and short landscape screens.
  const speech=dialog.querySelector('.catch-speech');
  let compact=0;
  function frameSpeech(){
    const freeHeight=speech.offsetTop-20;
    compact=THREE.MathUtils.clamp((.67-freeHeight/innerHeight)*5,0,1.5);
  }
  new ResizeObserver(frameSpeech).observe(speech);

  // Body depth as a fraction of length, excluding the fins.
  const depthRatio={'Silver salmon':.23,'Bluefin tuna':.23,'Reef shark':.16,
    'Swordfish':.15,'Bluegill':.4,'Golden perch':.28};
  let scale=1,prizeY=1.47,prizeZ=.84,armAngle=1.19,grip=0,span=0;
  function fitCatch(name,length){
    span=length||0;
    eye.scale.x=1;
    scale=1;
    prizeY=1.47;
    prizeZ=.84;
    armAngle=1.19;
    grip=0;
    if(!length)return;

    // Model bounds in the resting pose. The bill counts toward total length.
    const modelWidth=pet?1.13*324/350:bill.visible?1.86*.84:1.56;
    scale=length/modelWidth;
    const halfDepth=length*(depthRatio[name]||.68)/2;
    if(!pet){
      catchFish.scale.y=halfDepth/(.245*scale);
      catchFish.scale.z=catchFish.scale.y;
      eye.scale.x=Math.min(1,catchFish.scale.y/catchFish.scale.x);
      catchFish.position.y=0;
    }
    // Lower long catches to keep the dorsal fin clear of the face.
    prizeY=Math.min(1.48,1.82-1.52*halfDepth);
    const handY=Math.max(.67,prizeY-halfDepth-(pet ? .09:.075));
    armAngle=Math.acos((1.52-handY)/.88)-.051;
    const reach=.88*Math.sin(armAngle)+.045*Math.cos(armAngle);
    const inset=.37-THREE.MathUtils.clamp(length*.23,.105,.37);
    grip=Math.asin(inset/reach);
    prizeZ=pet?reach*Math.cos(grip)+.035:Math.max(.45+.185*catchFish.scale.z,reach*Math.cos(grip));
  }

  function show({fish,worldLength,xp,value,note,castKey}){
    const [,name,size,rarity]=fish;
    const [color,fins,remark]=profiles[name]||[rarity.color,'#e9945e','What a catch!'];
    pet=name==='Jerry';
    jerrySprite.visible=pet;
    catchFish.visible=!pet;
    if(!pet){
      body.color.set(color);
      fin.color.set(fins);
      bill.visible=name==='Swordfish'||name==='Golden marlin';
      markings.visible=name!=='Reef shark'&&name!=='Bluefin tuna';
      const puffer=name==='Old puff';
      dorsal.visible=!puffer;
      const height=puffer?1.22:name==='Storm serpent' ? .78:1;
      catchFish.scale.set(bill.visible||puffer ? .84:1,height,1);
      catchFish.position.set(bill.visible?-.1:.03,(height-1)*.245,0);
    }
    fitCatch(name,worldLength);
    document.getElementById('catchLead').textContent=pet?'I found ':'I caught '+(/^[aeiou]/i.test(name)?'an ':'a ');
    document.getElementById('catchName').textContent=name;
    document.getElementById('catchRemark').textContent=remark;
    document.getElementById('catchRarity').textContent=rarity.name;
    dialog.style.setProperty('--catch-color',rarity.color);
    document.getElementById('catchStats').textContent=size+' cm  ·  +'+xp+' XP  ·  '+(pet?'Pet · Not for sale':'Worth '+value+' coins');
    document.getElementById('catchNote').textContent=note;
    document.getElementById('catchKey').textContent=castKey;
    elapsed=leaving=0;
    start.copy(camera.position);
    startRotation.copy(camera.quaternion);
    pivot.position.copy(person.position);
    towardCamera.subVectors(start,pivot.position).setY(0).normalize();
    pivot.rotation.y=Math.atan2(towardCamera.x,towardCamera.z);
    turn=THREE.MathUtils.euclideanModulo(person.rotation.y-pivot.rotation.y+Math.PI*2,Math.PI*2)-Math.PI;
    limbs.forEach((limb,i)=>initialPose[i].copy(limb.rotation));
    pivot.add(player);
    person.visible=false;
    cheeks.visible=prize.visible=true;
    game.classList.add('showing-catch');
    dialog.style.setProperty('--reveal',0);
    dialog.showModal();
    frameSpeech();
  }
  function finish(){
    if(!dialog.open)return;
    person.add(player);
    person.visible=true;
    player.rotation.y=Math.PI;
    player.position.y=0;
    limbs.forEach((limb,i)=>limb.rotation.copy(initialPose[i]));
    cheeks.visible=prize.visible=false;
    camera.position.copy(start);
    camera.quaternion.copy(startRotation);
    game.classList.remove('showing-catch');
    dialog.close();
  }
  function dismiss(){
    if(leaving)return;
    if(reduced.matches||elapsed<.6){finish();return}
    leaving=elapsed;
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss()});
  dialog.addEventListener('click',dismiss);

  function render(dt){
    elapsed+=dt;
    if(elapsed>=6&&!leaving)dismiss();
    if(!dialog.open)return;
    if(leaving&&elapsed-leaving>=.4){finish();return}
    const motion=!reduced.matches;
    const exit=leaving?smooth((elapsed-leaving)/.4):0;
    const zoom=motion?smooth(elapsed/.62)*(1-exit):1;
    const lift=motion?smooth((elapsed-.17)/.47)*(1-exit):1;
    const bob=motion?Math.sin(elapsed*3.5)*.018*lift:0;
    const extra=Math.max(0,span-1.6);
    const dist=Math.max(3.66+.96*compact+(.39+.14*compact)*extra,prizeZ+.02+Math.max(2.45,span*1.5)/camera.aspect);
    const origin=pivot.position;
    closeCamera.position.copy(origin).addScaledVector(towardCamera,dist);
    closeCamera.position.y+=2.04;
    closeCamera.lookAt(origin.x,origin.y+1.34-.54*compact-.19*extra,origin.z);
    camera.position.lerpVectors(start,closeCamera.position,zoom);
    camera.quaternion.slerpQuaternions(startRotation,closeCamera.quaternion,zoom);
    player.rotation.y=turn*(1-zoom);
    player.position.y=bob;
    const speaking=motion&&elapsed>.5&&elapsed<2.55;
    const opening=speaking?Math.abs(Math.sin(elapsed*13)*Math.cos(elapsed*4)):0;
    mouth.visible=opening>.12;
    mouth.scale.y=.03*opening;
    mouth.position.y=1.977+mouth.scale.y;
    limbs.forEach((limb,i)=>{
      const from=initialPose[i];
      const angle=THREE.MathUtils.lerp(from.x,i<2?-armAngle:0,lift);
      const yaw=i<2?(i===0?grip:-grip)*lift:0;
      limb.rotation.set(angle,yaw,from.z*(1-lift),'YXZ');
    });
    prize.scale.setScalar(scale*Math.max(.001,lift));
    prize.position.set(0,prizeY-.48*(1-lift),prizeZ);
    prize.rotation.z=motion ? .035*Math.sin(elapsed*4):0;
    tailFin.rotation.y=motion ? .4*Math.sin(elapsed*10):0;
    stars.forEach((star,i)=>{
      const angle=i*2.4;
      const pulse=motion?Math.max(0,Math.sin(elapsed*3.8+i*1.9)): .65;
      star.position.set(Math.cos(angle)*(i%2 ? .91:1.05),1.72+Math.sin(angle)*.78+pulse*.06,.36);
      star.scale.setScalar((.045+.045*(i%3===0))*pulse*lift);
    });
    shade.material.uniforms.amount.value=zoom;
    dialog.style.setProperty('--reveal',lift);
    renderer.render(scene,camera);
    renderer.autoClear=false;
    renderer.clearDepth();
    renderer.render(stage,camera);
    renderer.autoClear=true;
  }
  return {show,render,dismiss,finish,get active(){return dialog.open}};
}
