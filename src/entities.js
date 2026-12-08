import * as THREE from 'three';
import { createFishScaleTexture } from './textures.js';

/**
 * Creates Súper Wichito: a colorful Transformer-style robot hero
 * with black armor, metallic silver plates, and neon cyan/gold accents.
 */
export function createSuperWichito() {
  const root = new THREE.Group();

  const blackArmor = new THREE.MeshStandardMaterial({
    color: 0x1a1d26,
    metalness: 0.65,
    roughness: 0.3
  });
  const silverMetal = new THREE.MeshStandardMaterial({
    color: 0xb8c4d4,
    metalness: 0.8,
    roughness: 0.22
  });
  const neonCyan = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x00b8ff,
    emissiveIntensity: 1.2,
    roughness: 0.2
  });
  const goldAccent = new THREE.MeshStandardMaterial({
    color: 0xffc300,
    metalness: 0.6,
    roughness: 0.25
  });

  // Body pivot for bobbing/leaning
  const body = new THREE.Group();
  root.add(body);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.72), blackArmor);
  torso.position.y = 1.65;
  torso.castShadow = true;
  body.add(torso);

  // Chest armor plate
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.7, 0.8), silverMetal);
  chestPlate.position.set(0, 1.82, 0.04);
  chestPlate.castShadow = true;
  body.add(chestPlate);

  // Glowing Chest Core ("W" Power Core)
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), neonCyan);
  core.position.set(0, 1.84, 0.46);
  body.add(core);

  // Gold Hero Belt & Buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.76), goldAccent);
  belt.position.set(0, 1.12, 0);
  belt.castShadow = true;
  body.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.14), neonCyan);
  buckle.position.set(0, 1.12, 0.4);
  body.add(buckle);

  // Back Jetpack + Angled Wing Fins + Glowing Thrusters (visible from player camera!)
  const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.85, 0.42), silverMetal);
  jetpack.position.set(0, 1.78, -0.52);
  jetpack.castShadow = true;
  body.add(jetpack);

  const jetpackCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), neonCyan);
  jetpackCore.position.set(0, 1.82, -0.76);
  body.add(jetpackCore);

  const thrusterFlames = [];
  for (const side of [-1, 1]) {
    // Wing fin
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.08), blackArmor);
    wing.position.set(side * 0.68, 2.02, -0.58);
    wing.rotation.z = side * 0.38;
    wing.rotation.y = side * -0.22;
    wing.castShadow = true;
    body.add(wing);

    const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.1), neonCyan);
    wingTip.position.set(side * 0.94, 2.13, -0.64);
    wingTip.rotation.z = side * 0.38;
    wingTip.rotation.y = side * -0.22;
    body.add(wingTip);

    // Thruster nozzle
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.28, 10), blackArmor);
    nozzle.position.set(side * 0.24, 1.28, -0.54);
    nozzle.rotation.x = 0.25;
    body.add(nozzle);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 8), neonCyan);
    flame.position.set(side * 0.24, 1.04, -0.62);
    flame.rotation.x = Math.PI + 0.25;
    body.add(flame);
    thrusterFlames.push(flame);
  }

  // Subtle cyan hero glow on the bridge planks
  const heroLight = new THREE.PointLight(0x00e5ff, 0.75, 6.5);
  heroLight.position.set(0, 1.5, -0.5);
  body.add(heroLight);

  // Shoulder pads with cyan trim
  for (const side of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.45, 0.8), goldAccent);
    pad.position.set(side * 0.84, 2.15, 0);
    pad.rotation.z = side * -0.18;
    pad.castShadow = true;
    body.add(pad);

    const padTrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.82), neonCyan);
    padTrim.position.set(side * 0.84, 2.34, 0);
    padTrim.rotation.z = side * -0.18;
    body.add(padTrim);
  }

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.45, 0);
  body.add(headGroup);

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.68), blackArmor);
  helmet.position.y = 0.25;
  helmet.castShadow = true;
  headGroup.add(helmet);

  // Crest
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.74), neonCyan);
  crest.position.set(0, 0.56, 0);
  headGroup.add(crest);

  // Side ear antennae
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 4), silverMetal);
    fin.position.set(side * 0.38, 0.42, 0);
    headGroup.add(fin);
  }

  // Glowing Visor
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.12), neonCyan);
  visor.position.set(0, 0.29, 0.33);
  headGroup.add(visor);

  // Left Arm + Forearm Gauntlet
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.82, 2.02, 0);
  body.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), silverMetal);
  leftArm.position.y = -0.4;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  const leftGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), blackArmor);
  leftGauntlet.position.y = -0.68;
  leftArmPivot.add(leftGauntlet);

  // Right Arm + Gauntlet + Energy Blaster Cannon
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.82, 2.02, 0);
  body.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.38), silverMetal);
  rightArm.position.y = -0.4;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  const rightGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.44), blackArmor);
  rightGauntlet.position.y = -0.68;
  rightArmPivot.add(rightGauntlet);

  const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 12), blackArmor);
  cannon.rotation.x = Math.PI / 2;
  cannon.position.set(0, -0.78, 0.28);
  rightArmPivot.add(cannon);

  const cannonRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 16), goldAccent);
  cannonRing.position.set(0, -0.78, 0.48);
  rightArmPivot.add(cannonRing);

  const cannonTip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), neonCyan);
  cannonTip.position.set(0, -0.78, 0.62);
  rightArmPivot.add(cannonTip);

  // Legs + Knee Armor Pads
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.32, 1.02, 0);
  body.add(leftLegPivot);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.96, 0.44), blackArmor);
  leftLeg.position.y = -0.48;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  const leftKnee = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.5), goldAccent);
  leftKnee.position.set(0, -0.42, 0.03);
  leftLegPivot.add(leftKnee);
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.6), silverMetal);
  leftBoot.position.set(0, -0.88, 0.08);
  leftLegPivot.add(leftBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.32, 1.02, 0);
  body.add(rightLegPivot);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.96, 0.44), blackArmor);
  rightLeg.position.y = -0.48;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  const rightKnee = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.5), goldAccent);
  rightKnee.position.set(0, -0.42, 0.03);
  rightLegPivot.add(rightKnee);
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.6), silverMetal);
  rightBoot.position.set(0, -0.88, 0.08);
  rightLegPivot.add(rightBoot);

  // Power-Up aura ring
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.08, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe600, transparent: true, opacity: 0 })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.3;
  root.add(auraRing);

  let runCycle = 0;
  let shootTimer = 0;
  let powerUpTimer = 0;

  return {
    mesh: root,
    cannonTip,
    triggerShoot() {
      shootTimer = 0.28;
    },
    triggerPowerUp() {
      powerUpTimer = 0.85;
    },
    update(dt, { isMoving, isGrounded, isTired, time }) {
      // Power-up celebration spin & aura
      if (powerUpTimer > 0) {
        powerUpTimer = Math.max(0, powerUpTimer - dt);
        const p = powerUpTimer / 0.85;
        auraRing.material.opacity = p * 0.9;
        auraRing.scale.setScalar(1 + (1 - p) * 0.9);
        auraRing.position.y = 0.4 + (1 - p) * 1.8;
        core.scale.setScalar(1.35);
      } else {
        auraRing.material.opacity = 0;
        core.scale.setScalar(1 + Math.sin(time * 5) * 0.08);
      }

      // Dim visor & core slightly when tired; pulse jetpack thruster flames
      neonCyan.emissiveIntensity = isTired ? 0.35 + Math.sin(time * 3) * 0.2 : 1.3;
      const flameScale = isTired ? 0.35 : (isMoving || !isGrounded ? 1.15 : 0.7) + Math.sin(time * 24) * 0.18;
      for (const fl of thrusterFlames) {
        fl.scale.set(1, flameScale, 1);
      }

      if (!isGrounded) {
        // Jump pose
        leftLegPivot.rotation.x = 0.45;
        rightLegPivot.rotation.x = -0.4;
        leftArmPivot.rotation.x = -0.8;
        rightArmPivot.rotation.x = shootTimer > 0 ? -Math.PI / 2 : -0.5;
        body.position.y = 0;
      } else if (isMoving) {
        const speedMult = isTired ? 6.5 : 13;
        runCycle += dt * speedMult;
        const swing = Math.sin(runCycle) * (isTired ? 0.42 : 0.78);
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.85;
        rightArmPivot.rotation.x = shootTimer > 0 ? -Math.PI / 2 : swing * 0.85;
        body.position.y = Math.abs(Math.sin(runCycle)) * (isTired ? 0.06 : 0.16);
      } else {
        // Idle / tired yawn
        leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, 0, dt * 10);
        rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, 0, dt * 10);
        leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, 0, dt * 10);
        rightArmPivot.rotation.x = THREE.MathUtils.lerp(
          rightArmPivot.rotation.x,
          shootTimer > 0 ? -Math.PI / 2 : 0,
          dt * 12
        );
        body.position.y = Math.sin(time * 2.5) * 0.04;
      }

      // Tired posture: hunched forward + head nodding/yawning
      if (isTired) {
        body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0.24, dt * 5);
        headGroup.rotation.x = 0.25 + Math.sin(time * 2.2) * 0.18;
      } else {
        body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0, dt * 8);
        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, 0, dt * 8);
      }

      if (shootTimer > 0) {
        shootTimer = Math.max(0, shootTimer - dt);
        rightArmPivot.rotation.x = -Math.PI / 2 + 0.15;
      }
    }
  };
}

/**
 * Creates a detailed, glossy Giant Fish with procedural scales, gills, and forked tail.
 */
export function createGiantFish(colorHex = 0xff595e) {
  const root = new THREE.Group();

  const scaleTex = createFishScaleTexture(colorHex);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: scaleTex,
    roughness: 0.28,
    metalness: 0.12
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d6,
    roughness: 0.45
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: 0xffca3a,
    roughness: 0.35,
    metalness: 0.1
  });
  const accentDark = new THREE.MeshStandardMaterial({
    color: 0x2b2d42,
    roughness: 0.5
  });

  // Smooth scaled fish body
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 22, 16), bodyMat);
  body.scale.set(0.84, 0.94, 1.56);
  body.castShadow = true;
  root.add(body);

  // Belly accent
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 12), bellyMat);
  belly.scale.set(0.72, 0.52, 1.26);
  belly.position.y = -0.4;
  root.add(belly);

  // Dorsal fin + secondary fin ridge
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 6), finMat);
  dorsal.position.set(0, 1.15, -0.08);
  dorsal.rotation.x = -0.35;
  dorsal.scale.set(0.32, 1, 1.2);
  root.add(dorsal);

  const dorsalBack = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 6), finMat);
  dorsalBack.position.set(0, 0.92, -0.78);
  dorsalBack.rotation.x = -0.45;
  dorsalBack.scale.set(0.28, 1, 1);
  root.add(dorsalBack);

  // Forked tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -1.62);
  root.add(tailPivot);

  const tailTop = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.25, 5), finMat);
  tailTop.rotation.x = Math.PI / 2 - 0.35;
  tailTop.scale.set(0.28, 1, 1);
  tailTop.position.set(0, 0.32, -0.48);
  tailPivot.add(tailTop);

  const tailBottom = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.15, 5), finMat);
  tailBottom.rotation.x = Math.PI / 2 + 0.35;
  tailBottom.scale.set(0.28, 1, 1);
  tailBottom.position.set(0, -0.28, -0.45);
  tailPivot.add(tailBottom);

  // Side pectoral fins + gill arches
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 5), finMat);
    fin.position.set(side * 0.92, -0.15, 0.25);
    fin.rotation.z = side * -1.1;
    fin.rotation.y = side * 0.3;
    fin.scale.set(0.35, 1, 1.1);
    root.add(fin);

    const gill = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 6, 12, Math.PI * 0.65), accentDark);
    gill.position.set(side * 0.72, 0.02, 0.65);
    gill.rotation.y = side * 0.9;
    gill.rotation.z = -0.6;
    root.add(gill);
  }

  // Expressive cartoon eyes with pupils & glossy shine
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), eyeWhiteMat);
    eye.position.set(side * 0.56, 0.36, 1.12);
    root.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), pupilMat);
    pupil.position.set(side * 0.63, 0.36, 1.32);
    root.add(pupil);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), shineMat);
    shine.position.set(side * 0.68, 0.43, 1.42);
    root.add(shine);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.14), bodyMat);
    brow.position.set(side * 0.56, 0.62, 1.16);
    brow.rotation.z = side * -0.22;
    root.add(brow);
  }

  // Open mouth with lips
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.1, 10, 16),
    new THREE.MeshStandardMaterial({ color: 0x9b1b3c, roughness: 0.4 })
  );
  mouth.position.set(0, -0.15, 1.66);
  root.add(mouth);

  return {
    mesh: root,
    tailPivot,
    updateTail(time, speed = 8) {
      tailPivot.rotation.y = Math.sin(time * speed) * 0.45;
    }
  };
}

const foodTextureCache = new Map();
let foodSheetImagePromise = null;

function loadFoodSheetImage() {
  if (!foodSheetImagePromise) {
    foodSheetImagePromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = './media/foods_sheet.jpeg';
    });
  }
  return foodSheetImagePromise;
}

/**
 * Slices a food cell from /media/foods_sheet.jpeg and removes the outer
 * checkerboard background via border flood-fill so interior whites/grays stay intact.
 */
function getFoodTexture(foodType) {
  if (foodTextureCache.has(foodType.id)) {
    return foodTextureCache.get(foodType.id);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 256;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  foodTextureCache.set(foodType.id, texture);

  loadFoodSheetImage().then((img) => {
    const [col, row] = foodType.grid || [0, 0];
    const cellW = img.width / 3;
    const cellH = img.height / 2;
    const sx = Math.round(col * cellW + 12);
    const sy = Math.round(row * cellH + 8);
    const sw = Math.round(cellW - 24);
    const sh = Math.round(cellH * 0.81); // Exclude the text label at the bottom of each cell

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const w = canvas.width;
    const h = canvas.height;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isCheckerBg = (idx) => {
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      // Neutral gray/white checkerboard squares (low saturation, medium-high brightness)
      return maxC - minC < 24 && lum > 135;
    };

    const enqueueIfBg = (x, y) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = y * w + x;
      if (visited[idx]) return;
      visited[idx] = 1;
      if (isCheckerBg(idx)) {
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      enqueueIfBg(x, 0);
      enqueueIfBg(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      enqueueIfBg(0, y);
      enqueueIfBg(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0; // Make transparent
      const x = idx % w;
      const y = (idx - x) / w;
      enqueueIfBg(x + 1, y);
      enqueueIfBg(x - 1, y);
      enqueueIfBg(x, y + 1);
      enqueueIfBg(x, y - 1);
    }

    ctx.putImageData(imgData, 0, 0);
    texture.needsUpdate = true;
  }).catch(() => {});

  return texture;
}

/**
 * Creates sprite-based Venezuelan food pickups using the custom food illustrations!
 */
export function createVenezuelanFood(foodType) {
  const group = new THREE.Group();

  const texture = getFoodTexture(foodType);
  const spriteMat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.15
  });
  const sprite = new THREE.Sprite(spriteMat);
  const isBonus = (foodType.points || 1) > 1;
  sprite.scale.set(isBonus ? 2.35 : 2.0, isBonus ? 1.9 : 1.6, 1);
  sprite.position.y = 0.45;
  group.add(sprite);

  // Glowing halo underneath food so it's super easy for a 6-year-old to spot!
  const glow = new THREE.Mesh(
    new THREE.RingGeometry(isBonus ? 0.85 : 0.75, isBonus ? 1.1 : 0.95, 20),
    new THREE.MeshBasicMaterial({
      color: foodType.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isBonus ? 0.9 : 0.75
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -0.35;
  group.add(glow);

  return group;
}

/**
 * Lightweight 3D particle burst system.
 */
export function createParticleSystem(scene) {
  const particles = [];
  const geo = new THREE.OctahedronGeometry(0.18, 0);

  return {
    burst(position, colorHex, count = 14) {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colorHex });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(position);
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 5.5;
        const vel = new THREE.Vector3(
          Math.cos(angle) * speed,
          3 + Math.random() * 6,
          Math.sin(angle) * speed
        );
        scene.add(mesh);
        particles.push({ mesh, vel, life: 0.65 + Math.random() * 0.35 });
      }
    },
    update(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vel.y -= 14 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += 6 * dt;
        p.mesh.rotation.y += 6 * dt;
        p.mesh.scale.setScalar(Math.max(0.01, p.life));
        if (p.life <= 0) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          particles.splice(i, 1);
        }
      }
    }
  };
}
