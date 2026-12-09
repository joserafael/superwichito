import * as THREE from 'three';
import { GAME_CONFIG, FOOD_TYPES, TIO_ENCOURAGEMENTS } from './constants.js';
import { soundFX } from './audio.js';
import { createWorld } from './world.js';
import {
  createSuperWichito,
  createGiantFish,
  createVenezuelanFood,
  createParticleSystem
} from './entities.js';

// DOM elements
const container = document.getElementById('game-container');
const startScreen = document.getElementById('start-screen');
const cutsceneScreen = document.getElementById('cutscene-screen');
const cutsceneVideo = document.getElementById('cutscene-video');
const hud = document.getElementById('hud');
const victoryScreen = document.getElementById('victory-screen');
const victoryVideo = document.getElementById('victory-video');
const gameoverScreen = document.getElementById('gameover-screen');

const btnTransform = document.getElementById('btn-transform');
const btnSkipCutscene = document.getElementById('btn-skip-cutscene');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnRetry = document.getElementById('btn-retry');
const btnMute = document.getElementById('btn-mute');
const btnRestartHud = document.getElementById('btn-restart-hud');
const btnJump = document.getElementById('btn-jump');
const btnLaser = document.getElementById('btn-laser');
const joystickZone = document.getElementById('joystick-zone');
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');

const energyBarFill = document.getElementById('energy-bar-fill');
const energyValueEl = document.getElementById('energy-value');
const hungryWarningEl = document.getElementById('hungry-warning');
const fishCounterEl = document.getElementById('fish-counter');
const waveCounterEl = document.getElementById('wave-counter');
const foodCounterEl = document.getElementById('food-counter');
const tioCommsEl = document.getElementById('tio-comms');
const tioMessageEl = document.getElementById('tio-message');
const floatingToastEl = document.getElementById('floating-toast');
const victoryFishEl = document.getElementById('victory-fish');
const victoryFoodEl = document.getElementById('victory-food');
const gameoverWaveEl = document.getElementById('gameover-wave');
const gameoverFishEl = document.getElementById('gameover-fish');
const gameoverFoodEl = document.getElementById('gameover-food');
const gameoverBestEl = document.getElementById('gameover-best');

// Three.js Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  58,
  window.innerWidth / window.innerHeight,
  0.1,
  400
);
camera.position.set(0, 9.5, 15.5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const world = createWorld(scene);
const wichito = createSuperWichito();
scene.add(wichito.mesh);
const particles = createParticleSystem(scene);

// Game State
let gameState = 'start'; // 'start' | 'cutscene' | 'playing' | 'victory' | 'gameover'
let energy = GAME_CONFIG.startEnergy;
let calmedFishCount = 0;
let wave = 1;
let highScore = Number(localStorage.getItem('wichito_highscore') || 0);
let eatenFoodCount = 0;
let playTime = 0;
let playerVelY = 0;
let isGrounded = true;
let wasLowEnergy = false;
let foodSpawnTimer = 1.0;
let fishSpawnTimer = 1.0;
let shootCooldown = 0;
let hitInvulnTimer = 0;

const foods = [];
const fishes = [];
const lasers = [];
const keys = {};

// Mobile / Touch Controls State
let joyX = 0;
let joyY = 0;
let joystickPointerId = null;

function enableTouchMode() {
  document.body.classList.add('touch-mode');
}

if (
  'ontouchstart' in window ||
  navigator.maxTouchPoints > 0 ||
  window.matchMedia('(pointer: coarse)').matches
) {
  enableTouchMode();
}

function resetJoystick() {
  joyX = 0;
  joyY = 0;
  joystickPointerId = null;
  joystickZone.classList.remove('active');
  joystickKnob.style.transform = 'translate(0px, 0px)';
}

function updateJoystickFromEvent(e) {
  const rect = joystickBase.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const maxRadius = rect.width * 0.36;

  let dx = e.clientX - centerX;
  let dy = e.clientY - centerY;
  const dist = Math.hypot(dx, dy);

  if (dist > maxRadius && dist > 0) {
    dx = (dx / dist) * maxRadius;
    dy = (dy / dist) * maxRadius;
  }

  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;

  const normX = dx / maxRadius;
  const normY = dy / maxRadius;
  const mag = Math.hypot(normX, normY);
  const deadzone = 0.12;

  if (mag < deadzone) {
    joyX = 0;
    joyY = 0;
  } else {
    const scaled = (mag - deadzone) / (1 - deadzone);
    joyX = (normX / mag) * Math.min(1, scaled);
    joyY = (normY / mag) * Math.min(1, scaled);
  }
}

function updateCameraProjection() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  // Widen vertical FOV on portrait mobile screens so both sides of the bridge stay visible
  camera.fov = aspect < 1 ? THREE.MathUtils.clamp(58 / Math.max(aspect, 0.58), 58, 76) : 58;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

updateCameraProjection();

// Helper: Show Tío Comandante message
function showTioMessage(msg) {
  tioMessageEl.textContent = msg;
  tioCommsEl.classList.remove('pop');
  void tioCommsEl.offsetWidth;
  tioCommsEl.classList.add('pop');
}

let toastTimeout = null;
function showFloatingToast(text) {
  floatingToastEl.textContent = text;
  floatingToastEl.classList.remove('hidden');
  // Restart animation
  floatingToastEl.style.animation = 'none';
  void floatingToastEl.offsetWidth;
  floatingToastEl.style.animation = '';
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    floatingToastEl.classList.add('hidden');
  }, 1250);
}

// Progressive difficulty: scales smoothly with play time (up to 10 min) and score
function getDifficulty() {
  const timeFactor = Math.min(1, playTime / 600); // 10 minutes -> 1.0
  const scoreFactor = Math.min(1, (calmedFishCount + eatenFoodCount * 0.5) / 65);
  const progress = Math.min(1, Math.max(timeFactor, scoreFactor));

  return {
    progress,
    fishSpeedScale: 1 + progress * 1.35, // Up to 2.35x faster fish
    fishSpawnInterval: THREE.MathUtils.lerp(GAME_CONFIG.fishSpawnInterval, 0.95, progress),
    foodSpawnInterval: THREE.MathUtils.lerp(GAME_CONFIG.foodSpawnInterval, 6.2, progress),
    maxFoodOnBridge: Math.max(3, Math.round(GAME_CONFIG.maxFoodOnBridge - progress * 5))
  };
}

function clearDynamicEntities() {
  foods.forEach((f) => scene.remove(f.mesh));
  foods.length = 0;
  fishes.forEach((f) => scene.remove(f.fish.mesh));
  fishes.length = 0;
  lasers.forEach((l) => scene.remove(l.mesh));
  lasers.length = 0;
}

function spawnFood(nearPlayer = false) {
  const { maxFoodOnBridge } = getDifficulty();
  if (foods.length >= maxFoodOnBridge && !nearPlayer) return;
  const foodType = FOOD_TYPES[Math.floor(Math.random() * FOOD_TYPES.length)];
  const mesh = createVenezuelanFood(foodType);

  let x = THREE.MathUtils.clamp(
    wichito.mesh.position.x + (Math.random() * 2 - 1) * 26,
    -GAME_CONFIG.bridgeHalfLength + 2.5,
    GAME_CONFIG.bridgeHalfLength - 2.5
  );
  let z = (Math.random() * 2 - 1) * (GAME_CONFIG.bridgeHalfWidth - 1.2);
  if (nearPlayer) {
    x = THREE.MathUtils.clamp(
      wichito.mesh.position.x + (Math.random() > 0.5 ? 2.5 : -2.5),
      -GAME_CONFIG.bridgeHalfLength + 2,
      GAME_CONFIG.bridgeHalfLength - 2
    );
    z = THREE.MathUtils.clamp(wichito.mesh.position.z, -2.5, 2.5);
  }

  mesh.position.set(x, 0.75, z);
  scene.add(mesh);
  particles.burst(mesh.position, foodType.color, 10);
  foods.push({ mesh, foodType, baseY: 0.75, phase: Math.random() * Math.PI * 2 });
}

function spawnFish() {
  const maxFish = Math.min(
    GAME_CONFIG.maxActiveFishCap,
    GAME_CONFIG.maxActiveFishBase + (wave - 1)
  );
  if (fishes.length >= maxFish) return;
  const fishColors = [0xff595e, 0xff924c, 0x9b5de5, 0xf15bb5, 0x00bbf9];
  const color = fishColors[Math.floor(Math.random() * fishColors.length)];
  const fish = createGiantFish(color);

  // Approach from either side of the bridge in the lake near Wichito!
  const side = Math.random() > 0.5 ? 1 : -1;
  const x = THREE.MathUtils.clamp(
    wichito.mesh.position.x + (Math.random() * 2 - 1) * 22,
    -GAME_CONFIG.bridgeHalfLength + 3,
    GAME_CONFIG.bridgeHalfLength - 3
  );
  const z = side * (16 + Math.random() * 6);

  fish.mesh.position.set(x, -0.5, z);
  fish.mesh.lookAt(x, -0.5, 0);
  scene.add(fish.mesh);

  const waveSpeedBoost = 1 + (wave - 1) * 0.1;
  fishes.push({
    fish,
    side,
    speed: (1.6 + Math.random() * 1.2) * waveSpeedBoost,
    calmed: false,
    calmTimer: 0,
    phase: Math.random() * Math.PI * 2
  });
}

function fireLaser() {
  if (gameState !== 'playing' || shootCooldown > 0) return;

  if (energy < 4) {
    showTioMessage(TIO_ENCOURAGEMENTS.zeroEnergy);
    soundFX.lowEnergy();
    spawnFood(true);
    return;
  }

  shootCooldown = 0.26;
  energy = Math.max(0, energy - GAME_CONFIG.laserCost);
  wichito.triggerShoot();
  soundFX.laser();

  // World position of cannon tip
  const startPos = new THREE.Vector3();
  wichito.cannonTip.getWorldPosition(startPos);

  // Kid-friendly auto-assist: aim toward the closest uncalmed fish if one is reasonably close,
  // otherwise shoot in Wichito's facing direction!
  let targetDir = new THREE.Vector3(0, 0, 1).applyQuaternion(wichito.mesh.quaternion).normalize();
  let bestFish = null;
  let bestDist = 24;

  for (const f of fishes) {
    if (f.calmed) continue;
    const d = startPos.distanceTo(f.fish.mesh.position);
    if (d < bestDist) {
      bestDist = d;
      bestFish = f;
    }
  }

  if (bestFish) {
    targetDir = new THREE.Vector3()
      .subVectors(bestFish.fish.mesh.position, startPos)
      .normalize();
    // Turn Wichito slightly toward the fish
    const lookTarget = bestFish.fish.mesh.position.clone();
    lookTarget.y = wichito.mesh.position.y;
    wichito.mesh.lookAt(lookTarget);
  }

  const beamGeo = new THREE.SphereGeometry(0.32, 10, 10);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.scale.set(0.8, 0.8, 2.4);
  beam.position.copy(startPos);
  beam.lookAt(startPos.clone().add(targetDir));
  scene.add(beam);

  lasers.push({ mesh: beam, dir: targetDir, life: 1.6 });
}

function startPlaying() {
  cutsceneVideo.pause();
  startScreen.classList.remove('active');
  cutsceneScreen.classList.remove('active');
  victoryScreen.classList.remove('active');
  gameoverScreen.classList.remove('active');
  victoryVideo.pause();
  hud.classList.remove('hidden');

  clearDynamicEntities();
  resetJoystick();
  energy = GAME_CONFIG.startEnergy;
  calmedFishCount = 0;
  wave = 1;
  eatenFoodCount = 0;
  playTime = 0;
  playerVelY = 0;
  isGrounded = true;
  wasLowEnergy = false;
  foodSpawnTimer = 0.8;
  fishSpawnTimer = 0.8;
  hitInvulnTimer = 0;

  wichito.mesh.visible = true;
  wichito.mesh.position.set(0, 0.1, 0);
  wichito.mesh.rotation.set(0, 0, 0);

  // Spawn initial Venezuelan food and fishes right away
  spawnFood(false);
  spawnFood(false);
  spawnFish();
  spawnFish();

  showTioMessage(TIO_ENCOURAGEMENTS.start);
  updateHUD();
  gameState = 'playing';
}

function startCutscene() {
  soundFX.buttonClick();
  soundFX.transform();
  startScreen.classList.remove('active');
  cutsceneScreen.classList.add('active');
  gameState = 'cutscene';

  cutsceneVideo.currentTime = 0;
  cutsceneVideo.muted = soundFX.muted;
  cutsceneVideo.play().catch(() => {
    // Fallback if video autoplay is blocked
    startPlaying();
  });
}

function triggerVictory() {
  gameState = 'victory';
  resetJoystick();
  hud.classList.add('hidden');
  victoryScreen.classList.add('active');
  victoryFishEl.textContent = `🐟 Peces Calmados: ${calmedFishCount}`;
  victoryFoodEl.textContent = `🫓 Comidas Ricas: ${eatenFoodCount}`;
  soundFX.victory();

  victoryVideo.currentTime = 0;
  victoryVideo.play().catch(() => {});
}

function triggerGameOver() {
  gameState = 'gameover';
  resetJoystick();
  wichito.mesh.visible = true;
  hud.classList.add('hidden');
  gameoverScreen.classList.add('active');
  if (calmedFishCount > highScore) {
    highScore = calmedFishCount;
    localStorage.setItem('wichito_highscore', String(highScore));
  }
  gameoverWaveEl.textContent = `🌊 Oleada: ${wave}`;
  gameoverFishEl.textContent = `🐟 Peces Calmados: ${calmedFishCount}`;
  gameoverFoodEl.textContent = `🫓 Comidas Ricas: ${eatenFoodCount}`;
  gameoverBestEl.textContent = `🏆 Récord: ${highScore}`;
  soundFX.gameOver();
}

function updateHUD() {
  const pct = Math.round(energy);
  energyValueEl.textContent = `${pct}%`;
  energyBarFill.style.width = `${pct}%`;

  energyBarFill.classList.remove('medium', 'low');
  if (pct < GAME_CONFIG.lowEnergyThreshold) {
    energyBarFill.classList.add('low');
    hungryWarningEl.classList.remove('hidden');
  } else if (pct < 50) {
    energyBarFill.classList.add('medium');
    hungryWarningEl.classList.add('hidden');
  } else {
    hungryWarningEl.classList.add('hidden');
  }

  waveCounterEl.textContent = `${wave}`;
  fishCounterEl.textContent = `${calmedFishCount}`;
  foodCounterEl.textContent = `${eatenFoodCount}`;
}

// Event Listeners
btnTransform.addEventListener('click', startCutscene);
btnSkipCutscene.addEventListener('click', () => {
  soundFX.buttonClick();
  startPlaying();
});
cutsceneVideo.addEventListener('ended', () => {
  if (gameState === 'cutscene') startPlaying();
});

btnPlayAgain.addEventListener('click', () => {
  soundFX.buttonClick();
  soundFX.transform();
  startPlaying();
});

btnRetry.addEventListener('click', () => {
  soundFX.buttonClick();
  soundFX.transform();
  startPlaying();
});

btnRestartHud.addEventListener('click', () => {
  soundFX.buttonClick();
  startPlaying();
});

btnMute.addEventListener('click', () => {
  soundFX.setMuted(!soundFX.muted);
  btnMute.textContent = soundFX.muted ? '🔇' : '🔊';
});

function triggerJump() {
  if (gameState === 'playing' && isGrounded) {
    playerVelY = GAME_CONFIG.jumpVelocity;
    isGrounded = false;
    soundFX.jump();
  }
}

btnJump.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (e.pointerType === 'touch') enableTouchMode();
  triggerJump();
});

btnLaser.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (e.pointerType === 'touch') enableTouchMode();
  fireLaser();
});

joystickZone.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (e.pointerType === 'touch') enableTouchMode();
  if (joystickPointerId !== null) return;
  joystickPointerId = e.pointerId;
  joystickZone.classList.add('active');
  if (joystickZone.setPointerCapture) {
    joystickZone.setPointerCapture(e.pointerId);
  }
  updateJoystickFromEvent(e);
});

joystickZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joystickPointerId) return;
  e.preventDefault();
  updateJoystickFromEvent(e);
});

function handleJoystickEnd(e) {
  if (e.pointerId !== joystickPointerId) return;
  e.preventDefault();
  resetJoystick();
}

joystickZone.addEventListener('pointerup', handleJoystickEnd);
joystickZone.addEventListener('pointercancel', handleJoystickEnd);

window.addEventListener('blur', () => {
  Object.keys(keys).forEach((k) => {
    keys[k] = false;
  });
  resetJoystick();
});

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState !== 'playing') return;

  if (e.code === 'Space' && isGrounded) {
    e.preventDefault();
    triggerJump();
  }
  if (e.code === 'KeyE') {
    fireLaser();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') enableTouchMode();
  if (gameState === 'playing') {
    fireLaser();
  }
});

window.addEventListener('resize', updateCameraProjection);

// Main Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  world.update(elapsed, camera.position.x);
  particles.update(dt);

  if (gameState === 'playing') {
    playTime += dt;
    if (shootCooldown > 0) shootCooldown -= dt;
    const difficulty = getDifficulty();

    // Movement (Keyboard + Virtual Joystick)
    let moveX = joyX;
    let moveZ = joyY;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;
    if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;

    const inputMag = Math.hypot(moveX, moveZ);
    const isMoving = inputMag > 0.05;
    const isTired = energy < GAME_CONFIG.lowEnergyThreshold;
    const speed = isTired ? GAME_CONFIG.tiredSpeed : GAME_CONFIG.playerSpeed;

    if (isMoving) {
      const clampedMag = Math.min(1, inputMag);
      const dir = new THREE.Vector3(moveX, 0, moveZ).normalize();
      const stepSpeed = speed * clampedMag;
      wichito.mesh.position.x = THREE.MathUtils.clamp(
        wichito.mesh.position.x + dir.x * stepSpeed * dt,
        -GAME_CONFIG.bridgeHalfLength + 1,
        GAME_CONFIG.bridgeHalfLength - 1
      );
      wichito.mesh.position.z = THREE.MathUtils.clamp(
        wichito.mesh.position.z + dir.z * stepSpeed * dt,
        -GAME_CONFIG.bridgeHalfWidth + 0.8,
        GAME_CONFIG.bridgeHalfWidth - 0.8
      );

      const targetAngle = Math.atan2(dir.x, dir.z);
      const currentQuat = wichito.mesh.quaternion.clone();
      const targetQuat = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        targetAngle
      );
      wichito.mesh.quaternion.slerpQuaternions(currentQuat, targetQuat, dt * 12);
    }

    // Jump & Gravity
    if (!isGrounded) {
      playerVelY -= GAME_CONFIG.gravity * dt;
      wichito.mesh.position.y += playerVelY * dt;
      if (wichito.mesh.position.y <= 0.1) {
        wichito.mesh.position.y = 0.1;
        playerVelY = 0;
        isGrounded = true;
      }
    }

    // Energy drain
    const drain =
      GAME_CONFIG.energyDrainPerSecond + (isMoving ? GAME_CONFIG.energyDrainMoveExtra : 0);
    energy = Math.max(0, energy - drain * dt);

    if (energy < GAME_CONFIG.lowEnergyThreshold && !wasLowEnergy) {
      wasLowEnergy = true;
      soundFX.lowEnergy();
      const msgs = TIO_ENCOURAGEMENTS.lowEnergy;
      showTioMessage(msgs[Math.floor(Math.random() * msgs.length)]);
      spawnFood(true);
    } else if (energy >= GAME_CONFIG.lowEnergyThreshold) {
      wasLowEnergy = false;
    }

    if (energy <= 0) {
      updateHUD();
      triggerGameOver();
      renderer.render(scene, camera);
      return;
    }

    if (hitInvulnTimer > 0) {
      hitInvulnTimer = Math.max(0, hitInvulnTimer - dt);
      wichito.mesh.visible = Math.floor(hitInvulnTimer * 16) % 2 === 0;
    } else {
      wichito.mesh.visible = true;
    }

    wichito.update(dt, { isMoving, isGrounded, isTired, time: elapsed });

    // Spawn food & fish (scales with time & score)
    foodSpawnTimer -= dt;
    if (foodSpawnTimer <= 0) {
      spawnFood(false);
      foodSpawnTimer = difficulty.foodSpawnInterval;
    }

    fishSpawnTimer -= dt;
    if (fishSpawnTimer <= 0) {
      spawnFish();
      fishSpawnTimer = difficulty.fishSpawnInterval;
    }

    // Update foods & check pickup
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      f.mesh.rotation.y += 1.8 * dt;
      f.mesh.position.y = f.baseY + Math.sin(elapsed * 3.5 + f.phase) * 0.18;

      const dist = wichito.mesh.position.distanceTo(f.mesh.position);
      if (dist < 1.9) {
        const pts = f.foodType.points || 1;
        energy = Math.min(GAME_CONFIG.maxEnergy, energy + f.foodType.energy);
        eatenFoodCount += pts;
        soundFX.eat();
        wichito.triggerPowerUp();
        particles.burst(f.mesh.position, f.foodType.color, pts > 1 ? 26 : 18);
        showTioMessage(f.foodType.message);
        const bonusLabel = pts > 1 ? ` · +${pts} Puntos!` : '';
        showFloatingToast(`${f.foodType.emoji} +${f.foodType.energy} Energía${bonusLabel}`);

        scene.remove(f.mesh);
        foods.splice(i, 1);
      }
    }

    // Update lasers & hit detection
    for (let i = lasers.length - 1; i >= 0; i--) {
      const l = lasers[i];
      l.life -= dt;
      l.mesh.position.addScaledVector(l.dir, 34 * dt);

      let hit = false;
      for (const f of fishes) {
        if (f.calmed) continue;
        if (l.mesh.position.distanceTo(f.fish.mesh.position) < 2.3) {
          f.calmed = true;
          f.calmTimer = 1.1;
          calmedFishCount += 1;
          soundFX.calmFish();
          particles.burst(f.fish.mesh.position, 0x00f5ff, 20);
          showFloatingToast('✨ ¡Pez Calmado!');
          const msgs = TIO_ENCOURAGEMENTS.fishCalmed;
          showTioMessage(msgs[Math.floor(Math.random() * msgs.length)]);
          hit = true;
          break;
        }
      }

      if (hit || l.life <= 0) {
        scene.remove(l.mesh);
        lasers.splice(i, 1);
      }
    }

    // Update fishes
    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      if (f.calmed) {
        f.calmTimer -= dt;
        const s = Math.max(0.15, f.calmTimer);
        f.fish.mesh.scale.setScalar(s);
        f.fish.mesh.rotation.y += 8 * dt;
        f.fish.mesh.position.z += f.side * 6 * dt;
        if (f.calmTimer <= 0) {
          scene.remove(f.fish.mesh);
          fishes.splice(i, 1);
          const nextWave = Math.floor(calmedFishCount / GAME_CONFIG.fishPerWave) + 1;
          if (nextWave > wave) {
            wave = nextWave;
            soundFX.victory();
            showFloatingToast(`🌊 ¡OLEADA ${wave}!`);
            showTioMessage(TIO_ENCOURAGEMENTS.waveUp);
          }
        }
      } else {
        f.fish.updateTail(elapsed + f.phase, 11);

        // Swim & leap onto the bridge to attack Wichito!
        const toPlayer = new THREE.Vector3().subVectors(
          wichito.mesh.position,
          f.fish.mesh.position
        );
        const horizDist = Math.hypot(toPlayer.x, toPlayer.z);
        const dirXZ = new THREE.Vector2(toPlayer.x, toPlayer.z);
        if (dirXZ.lengthSq() > 0.001) {
          dirXZ.normalize();
          const chaseSpeed = f.speed * 1.45 * difficulty.fishSpeedScale;
          f.fish.mesh.position.x += dirXZ.x * chaseSpeed * dt;
          f.fish.mesh.position.z += dirXZ.y * chaseSpeed * dt;
        }

        // Face Wichito
        const lookPos = wichito.mesh.position.clone();
        lookPos.y = f.fish.mesh.position.y;
        f.fish.mesh.lookAt(lookPos);

        // Hop onto bridge height when close to/on the bridge
        const onBridge = Math.abs(f.fish.mesh.position.z) <= GAME_CONFIG.bridgeHalfWidth + 1.5;
        if (onBridge) {
          f.fish.mesh.position.y = 0.75 + Math.abs(Math.sin(elapsed * 5.5 + f.phase)) * 1.05;
        } else {
          f.fish.mesh.position.y = -0.35 + Math.sin(elapsed * 3.5 + f.phase) * 0.45;
        }

        // Attack collision with Wichito!
        if (
          horizDist < 1.85 &&
          wichito.mesh.position.y < 1.45 &&
          hitInvulnTimer <= 0
        ) {
          energy = Math.max(0, energy - GAME_CONFIG.fishDamage);
          hitInvulnTimer = GAME_CONFIG.hitInvulnSeconds;
          playerVelY = 6.5;
          isGrounded = false;
          soundFX.hit();
          particles.burst(wichito.mesh.position, 0xff4d6d, 16);
          showFloatingToast(`💥 -${GAME_CONFIG.fishDamage} Energía!`);
          const msgs = TIO_ENCOURAGEMENTS.fishHit;
          showTioMessage(msgs[Math.floor(Math.random() * msgs.length)]);

          // Bounce the attacking fish back slightly
          if (dirXZ.lengthSq() > 0.001) {
            f.fish.mesh.position.x -= dirXZ.x * 3.5;
            f.fish.mesh.position.z -= dirXZ.y * 3.5;
          }

          if (energy <= 0) {
            updateHUD();
            triggerGameOver();
            renderer.render(scene, camera);
            return;
          }
        }
      }
    }

    updateHUD();

    // Smooth third-person camera following Wichito 1:1 so the bridge & Maracaibo skyline scroll
    const portraitExtra = camera.aspect < 1 ? (1 - camera.aspect) * 4.5 : 0;
    const desiredCamPos = new THREE.Vector3(
      wichito.mesh.position.x,
      8.4 + portraitExtra * 0.45,
      wichito.mesh.position.z * 0.45 + 13.8 + portraitExtra
    );
    camera.position.lerp(desiredCamPos, dt * 6);
    camera.lookAt(wichito.mesh.position.x, 1.4, wichito.mesh.position.z * 0.3);
  } else {
    // Gentle showcase camera orbit on start/cutscene/victory
    camera.position.x = Math.sin(elapsed * 0.25) * 6;
    camera.position.y = 8.5;
    camera.position.z = 16;
    camera.lookAt(0, 1.2, 0);
  }

  renderer.render(scene, camera);
}

animate();
