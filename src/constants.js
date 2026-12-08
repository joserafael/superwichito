export const GAME_CONFIG = {
  fishPerWave: 10,
  maxEnergy: 100,
  startEnergy: 80,
  energyDrainPerSecond: 2.6,
  energyDrainMoveExtra: 1.4,
  laserCost: 6,
  lowEnergyThreshold: 20,
  bridgeHalfLength: 80,
  bridgeHalfWidth: 4.4,
  playerSpeed: 12,
  tiredSpeed: 5.5,
  jumpVelocity: 11.5,
  gravity: 28,
  foodSpawnInterval: 2.8,
  maxFoodOnBridge: 8,
  fishSpawnInterval: 2.2,
  maxActiveFishBase: 5,
  maxActiveFishCap: 10,
  fishDamage: 18,
  hitInvulnSeconds: 1.2
};

export const FOOD_TYPES = [
  {
    id: 'arepa',
    name: 'Arepa',
    emoji: '🫓',
    energy: 35,
    points: 1,
    grid: [0, 0],
    color: 0xf4c542,
    message: '¡Qué rica arepa con carne mechada! +35 Energía. ¡Así se hace, campeón!'
  },
  {
    id: 'cachapa',
    name: 'Cachapa',
    emoji: '🥞',
    energy: 40,
    points: 1,
    grid: [1, 0],
    color: 0xffd13b,
    message: '¡Cachapa con queso y mantequilla! +40 Energía. ¡Poder total!'
  },
  {
    id: 'almuerzo',
    name: 'Plato de Almuerzo',
    emoji: '🍛',
    energy: 70,
    points: 3,
    grid: [2, 0],
    color: 0xff6b35,
    message: '¡Tremendo Plato de Almuerzo! +70 Energía y +3 Puntos de Comida!'
  },
  {
    id: 'tequeno',
    name: 'Tequeño',
    emoji: '🧀',
    energy: 30,
    points: 1,
    grid: [0, 1],
    color: 0xf5b041,
    message: '¡Tequeño calientico! +30 Energía. ¡Nadie te para, Wichito!'
  },
  {
    id: 'empanada',
    name: 'Empanada',
    emoji: '🥟',
    energy: 35,
    points: 1,
    grid: [1, 1],
    color: 0xe69f24,
    message: '¡Empanada crujiente! +35 Energía. ¡Dale con todo!'
  },
  {
    id: 'sopa',
    name: 'Sopa',
    emoji: '🍲',
    energy: 65,
    points: 3,
    grid: [2, 1],
    color: 0x2ec4b6,
    message: '¡Sopa potente de la abuela! +65 Energía y +3 Puntos de Comida!'
  }
];

export const TIO_ENCOURAGEMENTS = {
  start: '¡Alerta, Súper Wichito! ¡Los peces gigantes vienen al puente! ¡Come rico y cálmalos con tu rayo!',
  lowEnergy: [
    '¡Dale Wichito, cómete esa arepa para derrotar a los peces!',
    '¡Pilas sobrino! Te baja la energía, ¡busca una empanada o cachapa!',
    '¡Wichito, a recargar baterías con comida venezolana!'
  ],
  zeroEnergy: '¡Wichito, se te acabó la pila! ¡Te envié comida cerquita, cómetela ya!',
  fishCalmed: [
    '¡Esooo! ¡Un pez gigante calmado y feliz!',
    '¡Tremendo rayo de luz, Súper Wichito!',
    '¡Mira cómo se encoge ese pez! ¡Eres un héroe!',
    '¡Bravo Luis Manuel! ¡El puente está más seguro!'
  ],
  fishHit: [
    '¡Ay! ¡Ese pez te dio un coletazo! ¡Salta o lánzale tu rayo!',
    '¡Cuidado Wichito! ¡Los peces atacan, busca una arepa!',
    '¡Pilas sobrino! ¡Esquiva a los peces y recarga energía!'
  ],
  waveUp: '¡BRUTAL WICHITO! ¡Pasaste de oleada! ¡Vienen más peces, a comer rico y seguir defendiendo!',
  victory: '¡LO LOGRASTE, SÚPER WICHITO! ¡Todos los peces están calmados y el puente está a salvo!'
};
