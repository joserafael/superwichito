import * as THREE from 'three';
import { GAME_CONFIG } from './constants.js';
import {
  createWoodTextures,
  createWaterBumpTexture,
  createSkyTexture,
  createGroundTexture
} from './textures.js';

export function createWorld(scene) {
  // Gradient Sky Dome + cheerful tropical fog
  scene.background = new THREE.Color(0x6ecbff);
  scene.fog = new THREE.FogExp2(0x9ee3ff, 0.0036);

  const skyGeo = new THREE.SphereGeometry(230, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    map: createSkyTexture(),
    side: THREE.BackSide,
    depthWrite: false
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Lights: Hemisphere + Key Sun + Cool Rim Light
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b8a6b, 1.0);
  hemiLight.position.set(0, 40, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5d6, 1.55);
  sunLight.position.set(22, 36, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 110;
  const d = 32;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
  rimLight.position.set(-18, 16, -24);
  scene.add(rimLight);

  // Sun sphere + glowing halo in the sky
  const sunGeo = new THREE.SphereGeometry(4.5, 20, 20);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff08a });
  const sunMesh = new THREE.Mesh(sunGeo, sunMat);
  sunMesh.position.set(38, 42, -55);
  scene.add(sunMesh);

  const sunHalo = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xffe45e, transparent: true, opacity: 0.22 })
  );
  sunHalo.position.copy(sunMesh.position);
  scene.add(sunHalo);

  // Low-poly clouds
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    flatShading: true
  });
  for (let i = 0; i < 16; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.6 + Math.random() * 1.1, 0),
        cloudMat
      );
      puff.position.set((j - 1.5) * 1.6, Math.random() * 0.7, (Math.random() - 0.5) * 1.2);
      cloud.add(puff);
    }
    cloud.position.set(-115 + i * 15, 22 + (i % 3) * 3.5, -30 - (i % 2) * 16);
    scene.add(cloud);
    clouds.push(cloud);
  }

  // Sparkling blue Lake Maracaibo with procedural ripple bump map
  const waterGeo = new THREE.PlaneGeometry(360, 220, 84, 52);
  waterGeo.rotateX(-Math.PI / 2);
  const baseWaterY = new Float32Array(waterGeo.attributes.position.count);
  for (let i = 0; i < baseWaterY.length; i++) {
    baseWaterY[i] = waterGeo.attributes.position.getY(i);
  }
  const waterBump = createWaterBumpTexture();
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x158ef0,
    emissive: 0x053166,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.3,
    bumpMap: waterBump,
    bumpScale: 0.18
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = -1.6;
  water.receiveShadow = true;
  scene.add(water);

  // Wooden Bridge with procedural wood grain & bump maps
  const bridgeGroup = new THREE.Group();
  const halfLen = GAME_CONFIG.bridgeHalfLength;
  const halfWid = GAME_CONFIG.bridgeHalfWidth;

  const woodMainTex = createWoodTextures('#ab6d3a', '#6d3f1a');
  const woodAltTex = createWoodTextures('#bf7f47', '#7b4920');
  const woodDarkTex = createWoodTextures('#734620', '#48290f');

  const woodMainMat = new THREE.MeshStandardMaterial({
    map: woodMainTex.map,
    bumpMap: woodMainTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.78
  });
  const woodDarkMat = new THREE.MeshStandardMaterial({
    map: woodDarkTex.map,
    bumpMap: woodDarkTex.bumpMap,
    bumpScale: 0.04,
    roughness: 0.85
  });
  const railTopMat = new THREE.MeshStandardMaterial({
    map: woodAltTex.map,
    bumpMap: woodAltTex.bumpMap,
    bumpScale: 0.035,
    roughness: 0.72
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, metalness: 0.75, roughness: 0.35 });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffc300,
    emissiveIntensity: 1.4,
    roughness: 0.2
  });
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.55 });

  // Under-beams
  for (const zOff of [-halfWid + 0.5, 0, halfWid - 0.5]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(halfLen * 2 + 2, 0.5, 0.55),
      woodDarkMat
    );
    beam.position.set(0, -0.35, zOff);
    beam.castShadow = true;
    beam.receiveShadow = true;
    bridgeGroup.add(beam);
  }

  // Planks
  const plankCount = Math.round((halfLen * 2) / 1.3);
  const plankStep = (halfLen * 2) / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const px = -halfLen + plankStep * (i + 0.5);
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(plankStep * 0.86, 0.28, halfWid * 2),
      i % 2 === 0 ? woodMainMat : railTopMat
    );
    plank.position.set(px, -0.05, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }

  // Support pillars into the lake + water-level foam rings
  const foamRings = [];
  for (let x = -halfLen + 2; x <= halfLen - 2; x += 7) {
    for (const z of [-halfWid + 0.4, halfWid - 0.4]) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, 3.6, 10),
        woodDarkMat
      );
      pillar.position.set(x, -1.9, z);
      pillar.castShadow = true;
      bridgeGroup.add(pillar);

      const foam = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.62, 16), foamMat);
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(x, -1.42, z);
      bridgeGroup.add(foam);
      foamRings.push({ mesh: foam, phase: x * 0.4 + z });
    }
  }

  // Side railings (low enough so Wichito & fishes are clearly visible!) + lanterns
  for (const zSide of [-halfWid + 0.15, halfWid - 0.15]) {
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(halfLen * 2, 0.22, 0.24),
      railTopMat
    );
    topRail.position.set(0, 1.05, zSide);
    topRail.castShadow = true;
    bridgeGroup.add(topRail);

    const midRail = new THREE.Mesh(
      new THREE.BoxGeometry(halfLen * 2, 0.14, 0.18),
      woodMainMat
    );
    midRail.position.set(0, 0.55, zSide);
    bridgeGroup.add(midRail);

    for (let x = -halfLen; x <= halfLen; x += 5) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.25, 0.28),
        woodDarkMat
      );
      post.position.set(x, 0.58, zSide);
      post.castShadow = true;
      bridgeGroup.add(post);

      // Decorative iron cap + warm lantern on every 3rd post
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.34), ironMat);
      cap.position.set(x, 1.24, zSide);
      bridgeGroup.add(cap);

      if (Math.abs(x) % 15 === 0) {
        const lanternStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6), ironMat);
        lanternStem.position.set(x, 1.48, zSide);
        bridgeGroup.add(lanternStem);

        const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), lanternGlowMat);
        bulb.position.set(x, 1.76, zSide);
        bridgeGroup.add(bulb);

        const hood = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 6), ironMat);
        hood.position.set(x, 1.94, zSide);
        bridgeGroup.add(hood);
      }
    }
  }

  scene.add(bridgeGroup);

  // Tropical green shores at both ends of the bridge
  const grassMat = new THREE.MeshStandardMaterial({
    map: createGroundTexture('#4cc94c', '#369e36'),
    roughness: 0.9
  });
  const sandMat = new THREE.MeshStandardMaterial({
    map: createGroundTexture('#f2d08a', '#d9b166'),
    roughness: 0.95
  });

  for (const dir of [-1, 1]) {
    const island = new THREE.Group();
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(12, 14, 2.2, 12), sandMat);
    sand.position.set(dir * (halfLen + 9.5), -1.1, 0);
    sand.receiveShadow = true;
    island.add(sand);

    const grass = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.5, 0.6, 12), grassMat);
    grass.position.set(dir * (halfLen + 9.5), -0.05, 0);
    grass.receiveShadow = true;
    island.add(grass);

    // Palm trees
    for (const zOff of [-6.5, 6.5]) {
      const palm = createPalmTree();
      palm.position.set(dir * (halfLen + 7.5), 0.2, zOff);
      island.add(palm);
    }

    scene.add(island);
  }

  // El Tío Comandante's Base Tent/Outpost on the left shore
  const baseOutpost = createTioOutpost();
  baseOutpost.position.set(-(halfLen + 6.5), 0.25, -3.5);
  baseOutpost.rotation.y = Math.PI / 5;
  scene.add(baseOutpost);

  // Ciudad de Maracaibo skyline across Lake Maracaibo
  const maracaibo = createMaracaiboSkyline();
  scene.add(maracaibo.group);

  return {
    update(time, focusX = 0) {
      // Keep directional sun shadow centered on the player/camera along the long bridge
      sunLight.position.x = focusX + 22;
      sunLight.target.position.x = focusX;
      sunLight.target.updateMatrixWorld();

      // Animate lake waves & shimmering surface
      waterBump.offset.x = time * 0.025;
      waterBump.offset.y = time * 0.016;
      const pos = water.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const wave = Math.sin(x * 0.25 + time * 2.1) * 0.18 + Math.cos(z * 0.3 + time * 1.7) * 0.14;
        pos.setY(i, baseWaterY[i] + wave);
      }
      pos.needsUpdate = true;

      for (const fr of foamRings) {
        const s = 1 + Math.sin(time * 2.8 + fr.phase) * 0.16;
        fr.mesh.scale.set(s, s, 1);
      }

      // Drift clouds gently across the wide sky
      clouds.forEach((c, idx) => {
        c.position.x += 0.01 * (1 + (idx % 3) * 0.3);
        if (c.position.x > 125) c.position.x = -125;
      });

      // Animate boats & ferris wheel in Maracaibo background
      maracaibo.update(time);
    }
  };
}

function createPalmTree() {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71, roughness: 0.65, flatShading: true });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });

  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 - i * 0.028, 0.35 - i * 0.028, 0.98, 8),
      trunkMat
    );
    seg.position.set(i * 0.14, i * 0.85 + 0.48, 0);
    seg.rotation.z = -0.08 * i;
    seg.castShadow = true;
    group.add(seg);
  }

  // Coconuts cluster under the crown
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), coconutMat);
    coco.position.set(0.68 + Math.cos(ang) * 0.25, 4.95, Math.sin(ang) * 0.25);
    group.add(coco);
  }

  // Arching two-segment palm fronds
  for (let a = 0; a < 7; a++) {
    const angle = (a / 7) * Math.PI * 2;
    const frondGroup = new THREE.Group();
    frondGroup.position.set(0.68, 5.2, 0);
    frondGroup.rotation.y = -angle;

    const inner = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.55), leafMat);
    inner.position.set(0.75, 0.25, 0);
    inner.rotation.z = 0.25;
    inner.castShadow = true;
    frondGroup.add(inner);

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 4), leafMat);
    outer.position.set(1.9, 0.05, 0);
    outer.rotation.z = -Math.PI / 2.2;
    outer.scale.set(0.4, 1, 1.3);
    outer.castShadow = true;
    frondGroup.add(outer);

    group.add(frondGroup);
  }
  return group;
}

function createTioOutpost() {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 2.2, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.7 })
  );
  base.position.y = 1.1;
  base.castShadow = true;
  group.add(base);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.8, 1.4, 4),
    new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.7 })
  );
  roof.position.y = 2.8;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  // Dish antenna sending food!
  const dish = new THREE.Mesh(
    new THREE.ConeGeometry(0.8, 0.5, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.3 })
  );
  dish.position.set(0, 3.7, 0);
  dish.rotation.x = Math.PI;
  group.add(dish);

  return group;
}

function createMaracaiboSkyline() {
  const group = new THREE.Group();

  // Coastal Malecón / Vereda del Lago shoreline
  const shoreMat = new THREE.MeshStandardMaterial({ color: 0xe6c88a, roughness: 0.95, flatShading: true });
  const parkMat = new THREE.MeshStandardMaterial({ color: 0x45b854, roughness: 0.9, flatShading: true });
  const seawallMat = new THREE.MeshStandardMaterial({ color: 0xd9d9d9, roughness: 0.85 });

  const shore = new THREE.Mesh(new THREE.BoxGeometry(320, 2.2, 34), shoreMat);
  shore.position.set(0, -1.3, -68);
  group.add(shore);

  const parkStrip = new THREE.Mesh(new THREE.BoxGeometry(320, 0.6, 26), parkMat);
  parkStrip.position.set(0, -0.1, -69);
  group.add(parkStrip);

  const seawall = new THREE.Mesh(new THREE.BoxGeometry(320, 1.4, 1.6), seawallMat);
  seawall.position.set(0, -0.7, -51.5);
  group.add(seawall);

  // Palm trees along the Vereda del Lago promenade
  for (let x = -120; x <= 120; x += 14) {
    const palm = createPalmTree();
    palm.position.set(x + (x % 3), 0.1, -54.5);
    palm.scale.setScalar(1.15);
    group.add(palm);
  }

  // Basílica de Nuestra Señora de Chiquinquirá (iconic yellow & white church)
  const basilica = new THREE.Group();
  const basilicaYellow = new THREE.MeshStandardMaterial({ color: 0xf6c945, roughness: 0.75 });
  const basilicaWhite = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.75 });
  const domeRed = new THREE.MeshStandardMaterial({ color: 0xc94a38, roughness: 0.7 });

  const nave = new THREE.Mesh(new THREE.BoxGeometry(12, 7.5, 9), basilicaYellow);
  nave.position.y = 3.75;
  basilica.add(nave);

  const facade = new THREE.Mesh(new THREE.BoxGeometry(9.5, 9, 1.2), basilicaWhite);
  facade.position.set(0, 4.5, 4.3);
  basilica.add(facade);

  const centralDome = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    domeRed
  );
  centralDome.position.set(0, 7.5, 0);
  basilica.add(centralDome);

  for (const xOff of [-4.6, 4.6]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 13.5, 2.4), basilicaYellow);
    tower.position.set(xOff, 6.75, 3.6);
    basilica.add(tower);

    const belfry = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 2.0), basilicaWhite);
    belfry.position.set(xOff, 14.5, 3.6);
    basilica.add(belfry);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 8), domeRed);
    spire.position.set(xOff, 17.3, 3.6);
    basilica.add(spire);
  }
  basilica.position.set(-12, 0.1, -63);
  group.add(basilica);

  // Colorful Maracaibo skyline: Saladillo houses + modern downtown towers
  const towerColors = [
    0xf4a261, 0x2ec4b6, 0xe76f51, 0xffd166,
    0x4ea8de, 0xf7ede2, 0xff6b6b, 0x90be6d
  ];
  const roofColors = [0xc84b31, 0x2a9d8f, 0xe63946, 0x457b9d];
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffd166,
    emissiveIntensity: 0.25,
    roughness: 0.4
  });

  // Deterministic pseudo-random helper so city layout is stable
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  for (let i = 0; i < 42; i++) {
    const x = -126 + i * 6.1;
    // Leave space around the Basilica
    if (Math.abs(x - -12) < 10) continue;

    const r1 = hash(i);
    const r2 = hash(i + 50);
    const r3 = hash(i + 100);

    const isTower = r1 > 0.42;
    const width = isTower ? 4.2 + r2 * 3.4 : 3.8 + r2 * 2.4;
    const height = isTower ? 10 + r3 * 17 : 4.2 + r3 * 3.6;
    const depth = 4.2 + r1 * 3.2;
    const z = -61 - (i % 3) * 5.2;

    const bldg = new THREE.Group();
    const color = towerColors[i % towerColors.length];
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({ color, roughness: 0.78, flatShading: true })
    );
    body.position.y = height / 2;
    bldg.add(body);

    if (isTower) {
      // Horizontal window bands on modern Maracaibo towers
      const floors = Math.floor(height / 3);
      for (let f = 1; f < floors; f++) {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(width + 0.08, 0.75, depth + 0.08),
          windowMat
        );
        band.position.y = f * 2.8;
        bldg.add(band);
      }
      if (r2 > 0.6) {
        const penthouse = new THREE.Mesh(
          new THREE.BoxGeometry(width * 0.55, 2.2, depth * 0.55),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })
        );
        penthouse.position.y = height + 1.1;
        bldg.add(penthouse);
      }
    } else {
      // Colonial pitched roof for Saladillo-style colorful houses
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(width * 0.8, 2.2, 4),
        new THREE.MeshStandardMaterial({ color: roofColors[i % roofColors.length], roughness: 0.8 })
      );
      roof.position.y = height + 1.1;
      roof.rotation.y = Math.PI / 4;
      bldg.add(roof);
    }

    bldg.position.set(x, 0.1, z);
    group.add(bldg);
  }

  // Rotating Ferris Wheel / Mirador in Vereda del Lago
  const wheelGroup = new THREE.Group();
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0xff4d6d, roughness: 0.5 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.3, 8, 20), wheelMat);
  wheelGroup.add(rim);
  for (let s = 0; s < 8; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 13, 0.22), seawallMat);
    spoke.rotation.z = (s / 8) * Math.PI;
    wheelGroup.add(spoke);
  }
  wheelGroup.position.set(34, 8.2, -59);
  group.add(wheelGroup);

  const wheelSupport = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 8.5, 4),
    new THREE.MeshStandardMaterial({ color: 0x3a86ff, roughness: 0.7 })
  );
  wheelSupport.position.set(34, 4.2, -59.5);
  wheelSupport.rotation.y = Math.PI / 4;
  group.add(wheelSupport);

  // Iconic Puente General Rafael Urdaneta (Puente sobre el Lago) on the right horizon
  const lakeBridge = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.8 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(85, 0.9, 2.8), concreteMat);
  deck.position.set(88, 5.2, -44);
  lakeBridge.add(deck);

  for (let tx = 58; tx <= 118; tx += 20) {
    // Iconic A-frame / tall piers
    for (const zOff of [-1.1, 1.1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 15, 0.8), concreteMat);
      leg.position.set(tx, 5.8, -44 + zOff);
      lakeBridge.add(leg);
    }
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 3.0), concreteMat);
    crossBar.position.set(tx, 12.2, -44);
    lakeBridge.add(crossBar);

    for (const dir of [-1, 1]) {
      const cable = new THREE.Mesh(new THREE.BoxGeometry(0.14, 9.5, 0.14), cableMat);
      cable.position.set(tx + dir * 4.2, 8.8, -44);
      cable.rotation.z = dir * 0.72;
      lakeBridge.add(cable);
    }
  }
  group.add(lakeBridge);

  // Sailing boats / lanchas cruising on Lake Maracaibo
  const boats = [];
  const hullColors = [0xff595e, 0xffca3a, 0x1982c4, 0xffffff];
  for (let b = 0; b < 5; b++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.7, 1.3),
      new THREE.MeshStandardMaterial({ color: hullColors[b % hullColors.length], roughness: 0.6 })
    );
    hull.position.y = 0.25;
    boat.add(hull);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.7, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.7 })
    );
    cabin.position.set(-0.2, 0.85, 0);
    boat.add(cabin);

    const dir = b % 2 === 0 ? 1 : -1;
    boat.position.set(-80 + b * 40, -1.45, -24 - (b % 3) * 6);
    if (dir < 0) boat.rotation.y = Math.PI;
    group.add(boat);
    boats.push({ mesh: boat, dir, speed: 1.6 + (b % 3) * 0.7, baseZ: boat.position.z, phase: b * 1.3 });
  }

  return {
    group,
    update(time) {
      wheelGroup.rotation.z = time * 0.35;
      for (const b of boats) {
        b.mesh.position.x += b.dir * b.speed * 0.016;
        b.mesh.position.y = -1.45 + Math.sin(time * 2.5 + b.phase) * 0.12;
        b.mesh.rotation.z = Math.sin(time * 2.0 + b.phase) * 0.04;
        if (b.dir > 0 && b.mesh.position.x > 115) b.mesh.position.x = -115;
        if (b.dir < 0 && b.mesh.position.x < -115) b.mesh.position.x = 115;
      }
    }
  };
}
