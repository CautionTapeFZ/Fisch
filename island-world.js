import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const material = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness });
const COLORS = {
  bark: material('#765c42'),
  leafDark: material('#3f715d'),
  leafLight: material('#709b6e'),
  leafSun: material('#95ad78'),
  stone: material('#878b7d'),
  stoneLight: material('#b4a88a'),
  sand: material('#dbc698'),
  wood: material('#916747'),
  woodLight: material('#bd8e64'),
  cabin: material('#eddfb8'),
  roof: material('#bc7357'),
  window: material('#8dc5c1', .42),
  boat: material('#d17e58'),
};

function addBox(scene, position, size, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function makeTerrain(scene) {
  const segments = 108;
  const geometry = new THREE.PlaneGeometry(78, 78, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const points = geometry.attributes.position;
  const colors = [];
  const sand = new THREE.Color('#d7c392');
  const grass = new THREE.Color('#6f9879');
  const grassLight = new THREE.Color('#94ad7d');
  const rock = new THREE.Color('#858879');
  const rockLight = new THREE.Color('#aaa184');

  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i);
    const z = points.getZ(i);
    const radius = Math.hypot(x, z);
    const noise = Math.sin(x * .31 + Math.cos(z * .17)) * Math.cos(z * .27 + x * .11);
    const inlandHill = 7.2 * Math.exp(-(((x - 9) ** 2) / 170 + ((z + 20) ** 2) / 125));
    const height = .28 + inlandHill + noise * .14;
    const cliff = THREE.MathUtils.smoothstep(radius, 29, 35.5);
    const y = THREE.MathUtils.lerp(height, -4.4, cliff);
    points.setY(i, y);

    let color;
    if (radius > 30) color = rock.clone().lerp(rockLight, THREE.MathUtils.clamp(noise * .45 + .5, 0, 1));
    else if (radius > 26 && y < .9) color = sand.clone().lerp(grass, .16);
    else color = grass.clone().lerp(grassLight, THREE.MathUtils.clamp((noise + .6) * .68, 0, 1));
    color.multiplyScalar(.92 + noise * .09 + Math.sin(x * .85 + z * .52) * .025);
    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const surface = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  }));
  surface.receiveShadow = true;
  scene.add(surface);

  // The lower half of the island fades below sea level, so no square terrain plane
  // can cover the water beyond the coastline.
  const rockShelf = new THREE.Mesh(new THREE.CylinderGeometry(29.5, 37, 5.4, 72, 3), material('#96917b'));
  rockShelf.position.set(0, -2.15, 0);
  rockShelf.scale.z = .93;
  rockShelf.receiveShadow = true;
  scene.add(rockShelf);

  const waterMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float waveA = sin(p.x * .13 + uTime * .48) * .045;
        float waveB = cos(p.y * .18 - uTime * .37) * .032;
        p.z += waveA + waveB;
        vWave = waveA + waveB;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float broad = .5 + .5 * sin(vUv.x * 18.0 + vUv.y * 12.0 + uTime * .12);
        float glint = pow(max(0.0, sin(vUv.x * 210.0 + vUv.y * 76.0 + uTime * .48)), 18.0);
        vec3 deep = vec3(.12, .32, .36);
        vec3 sunlit = vec3(.25, .53, .51);
        vec3 color = mix(deep, sunlit, .34 + broad * .28 + vWave * 1.3);
        color += vec3(.34, .43, .36) * glint * .38;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(220, 220, 180, 180), waterMaterial);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -.17;
  scene.add(sea);
  scene.userData.waterUniforms = waterMaterial.uniforms;

  for (let i = 0; i < 4; i++) {
    const surf = new THREE.Mesh(
      new THREE.TorusGeometry(35.4 + i * .78, .075, 5, 96),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#e6d5aa' : '#a6d8ce', transparent: true, opacity: .36 - i * .045 }),
    );
    surf.rotation.x = Math.PI / 2;
    surf.scale.z = .93;
    surf.position.y = -.105 + i * .01;
    scene.add(surf);
  }
}

function addForest(scene) {
  const positions = [];
  for (let i = 0; i < 60; i++) {
    const angle = i * 2.399963;
    const radius = 7.5 + Math.sqrt((i + .5) / 60) * 20;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const inPierClearing = Math.abs(x) < 6 && z > 2 && z < 23;
    const inCabinClearing = x > -17 && x < -5 && z > -8 && z < 5;
    if (!inPierClearing && !inCabinClearing) positions.push([x, z, .72 + (i % 5) * .09]);
  }
  positions.push([-24, -7, 1], [23, -14, 1.08], [25, 5, .92], [-19, 18, .82], [13, 22, .94]);

  const bark = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .21, 1.45, 7), COLORS.bark, positions.length);
  const crownSpecs = [
    [.84, .92, COLORS.leafDark],
    [.66, 1.56, COLORS.leafLight],
    [.46, 2.12, COLORS.leafSun],
  ];
  const crowns = crownSpecs.map(([radius, y, mat]) => new THREE.InstancedMesh(new THREE.ConeGeometry(radius, .95, 7), mat, positions.length));
  const dummy = new THREE.Object3D();

  positions.forEach(([x, z, scale], index) => {
    const terrainNoise = Math.sin(x * .31 + Math.cos(z * .17)) * Math.cos(z * .27 + x * .11);
    const hill = 7.2 * Math.exp(-(((x - 9) ** 2) / 170 + ((z + 20) ** 2) / 125));
    const ground = THREE.MathUtils.lerp(.28 + hill + terrainNoise * .14, -4.4, THREE.MathUtils.smoothstep(Math.hypot(x, z), 29, 35.5));
    const base = ground;
    dummy.position.set(x, base + .72 * scale, z);
    dummy.rotation.set(0, index * 1.7, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    bark.setMatrixAt(index, dummy.matrix);

    crownSpecs.forEach(([, y], layer) => {
      dummy.position.set(x, base + y * scale, z);
      dummy.rotation.set(0, index * 1.7 + layer * .17, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      crowns[layer].setMatrixAt(index, dummy.matrix);
    });
  });
  bark.castShadow = true;
  bark.receiveShadow = true;
  scene.add(bark, ...crowns);
}

function addIslandDetails(scene) {
  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), COLORS.stone, 18);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.17;
    const radius = 11 + (i % 5) * 4.1;
    dummy.position.set(Math.cos(angle) * radius, .25, Math.sin(angle) * radius);
    dummy.rotation.set(i * .23, angle, i * .13);
    dummy.scale.set(.6 + (i % 3) * .18, .35 + (i % 4) * .12, .5 + (i % 2) * .2);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  scene.add(rocks);

  // Cabin base, cut roof, timber framing and simple blue-green windows.
  addBox(scene, [-11, 2.1, -2], [8, 3.8, 6], COLORS.cabin);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 3.1, 4), COLORS.roof);
  roof.position.set(-11, 5.45, -2);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, .72);
  roof.castShadow = true;
  scene.add(roof);
  addBox(scene, [-7, 1.7, 1.05], [1.1, 2.8, .14], COLORS.wood);
  for (const x of [-12, -10]) {
    addBox(scene, [x, 1.8, 1.08], [1.35, 1.1, .12], COLORS.window);
    addBox(scene, [x, 1.8, 1.16], [.12, 1.12, .08], COLORS.wood);
    addBox(scene, [x, 1.8, 1.16], [1.38, .12, .08], COLORS.wood);
  }

  // Dock boards are individual for a visible warm wood rhythm; supports add depth.
  for (let i = 0; i < 11; i++) {
    const board = addBox(scene, [0, .34, 7 + i * 1.4], [4.8, .24, 1.17], i % 3 ? COLORS.woodLight : COLORS.wood);
    board.position.x = (i % 2) * .035;
  }
  for (let z = 7; z < 22; z += 3.15) {
    addBox(scene, [-2.1, .02, z], [.16, .8, .16], COLORS.wood);
    addBox(scene, [2.1, .02, z], [.16, .8, .16], COLORS.wood);
  }

  // Tie-off skiff, with one bench and two simple oars.
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), material('#ce7954'));
  hull.position.set(7, .22, 5);
  hull.scale.set(1.6, .4, 3);
  hull.rotation.y = -.35;
  hull.castShadow = true;
  scene.add(hull);
  addBox(scene, [7, .55, 5], [1.2, .14, .2], COLORS.wood);
  for (let i = 0; i < 2; i++) addBox(scene, [6.55 + i * .8, .53, 5], [.1, .3, .1], COLORS.woodLight);

  // Small flowers sit in the grass as one low-cost instanced draw call.
  const blooms = new THREE.InstancedMesh(new THREE.SphereGeometry(.13, 7, 5), material('#e7d3a2'), 104);
  for (let i = 0; i < 104; i++) {
    const angle = i * 2.399963;
    const radius = 9 + ((i * 37) % 160) / 10;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if ((Math.abs(x) < 5 && z > 5 && z < 22) || (x > -16 && x < -6 && z > -7 && z < 4)) {
      dummy.position.set(x, -12, z);
      dummy.scale.setScalar(.001);
      dummy.updateMatrix();
      blooms.setMatrixAt(i, dummy.matrix);
      continue;
    }
    dummy.position.set(x, .17, z);
    dummy.rotation.set(0, angle, 0);
    const size = .7 + (i % 4) * .12;
    dummy.scale.set(size, .6, size);
    dummy.updateMatrix();
    blooms.setMatrixAt(i, dummy.matrix);
    blooms.setColorAt(i, new THREE.Color(i % 5 === 0 ? '#f0e4bd' : i % 3 === 0 ? '#e88d70' : '#e9c77f'));
  }
  scene.add(blooms);
}

function addClouds(scene) {
  const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), material('#edf1dc'), 20);
  const dummy = new THREE.Object3D();
  const groups = [[-42, 18, -35, 1.7], [38, 21, -46, 2.1], [-18, 24, -52, 1.4], [48, 17, 2, 1.5], [-48, 20, 12, 1.6]];
  let index = 0;
  for (const [x, y, z, size] of groups) for (let puff = 0; puff < 4; puff++) {
    dummy.position.set(x + (puff - 1.5) * size * .54, y + (puff % 2) * size * .12, z);
    dummy.scale.set(size * (.6 + (puff % 2) * .14), size * .42, size * .6);
    dummy.rotation.set(0, puff * .4, 0);
    dummy.updateMatrix();
    cloud.setMatrixAt(index++, dummy.matrix);
  }
  cloud.castShadow = false;
  scene.add(cloud);
}

export function buildIsland(scene, { hero = false } = {}) {
  scene.background = new THREE.Color('#b9d6cf');
  scene.fog = new THREE.Fog('#b9d6cf', hero ? 82 : 64, hero ? 150 : 126);
  scene.add(new THREE.HemisphereLight('#f4f1dd', '#566a5b', 2.05));
  const sun = new THREE.DirectionalLight('#ffe8bd', 3.1);
  sun.position.set(-24, 42, -20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48 });
  sun.shadow.bias = -.0003;
  scene.add(sun);
  makeTerrain(scene);
  addForest(scene);
  addIslandDetails(scene);
  addClouds(scene);
}
