import * as THREE from 'three';
import { LevelConfig } from '../types/game';
import { createBuildingWindowTexture, createTrackTexture } from './textures';

export const LANE_WIDTH = 3.2;
export const TRACK_WIDTH = 10.6;
export const LANE_X = [-LANE_WIDTH, 0, LANE_WIDTH] as const;

export function getTrackCenterX(z: number, level: LevelConfig): number {
  const s = level.curveStrength;
  // Straight near spawn (z from 0 to -35) for smooth portal entry
  const fade = THREE.MathUtils.smoothstep(-z, 15, 70);
  return (Math.sin(z * 0.011) * 7.5 + Math.sin(z * 0.023) * 3.2) * s * fade;
}

export function getTrackHeightY(z: number, level: LevelConfig): number {
  const s = level.slopeStrength;
  const fade = THREE.MathUtils.smoothstep(-z, 15, 70);
  return (Math.sin(z * 0.015) * 3.4 + Math.cos(z * 0.007) * 1.8) * s * fade;
}

export type ObstacleKind =
  | 'boulder'
  | 'electric'
  | 'hole'
  | 'laser'
  | 'moving'
  | 'energy_gate';

export interface ObstacleItem {
  id: number;
  kind: ObstacleKind;
  z: number;
  lane: number; // -1, 0, 1
  baseLane: number;
  mesh: THREE.Group;
  hit: boolean;
  dodged: boolean;
  movePhase: number;
  moveSpeed: number;
}

export type CollectibleKind = 'coin' | 'crystal' | 'star' | 'speed_pad';

export interface CollectibleItem {
  id: number;
  kind: CollectibleKind;
  z: number;
  lane: number;
  yOffset: number;
  mesh: THREE.Object3D;
  collected: boolean;
  phase: number;
}

export interface SciencePortalItem {
  id: number;
  z: number;
  isBoss: boolean;
  triggered: boolean;
  mesh: THREE.Group;
  rings: THREE.Object3D[];
}

export interface LevelWorld {
  root: THREE.Group;
  trackTex: THREE.CanvasTexture;
  leftRailMat: THREE.MeshStandardMaterial;
  rightRailMat: THREE.MeshStandardMaterial;
  obstacles: ObstacleItem[];
  collectibles: CollectibleItem[];
  portals: SciencePortalItem[];
  animatedProps: { obj: THREE.Object3D; mode: 'spin' | 'bubble' | 'cloud' | 'orbit'; speed: number; baseY: number }[];
  finishZ: number;
  dispose: () => void;
}

export function buildLevelWorld(level: LevelConfig, maxAnisotropy: number): LevelWorld {
  const root = new THREE.Group();
  const finishZ = -level.length;
  const obstacles: ObstacleItem[] = [];
  const collectibles: CollectibleItem[] = [];
  const portals: SciencePortalItem[] = [];
  const animatedProps: LevelWorld['animatedProps'] = [];

  // ===== 1. CURVED & SLOPED 3-LANE SKY TRACK =====
  const segments = Math.ceil((level.length + 140) / 4);
  const startZ = 30;
  const endZ = finishZ - 110;
  const totalLen = startZ - endZ;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const leftRailPoints: THREE.Vector3[] = [];
  const rightRailPoints: THREE.Vector3[] = [];

  const halfW = TRACK_WIDTH / 2;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = startZ - t * totalLen;
    const cx = getTrackCenterX(z, level);
    const cy = getTrackHeightY(z, level);

    // Top road left & right vertices
    positions.push(cx - halfW, cy, z);
    positions.push(cx + halfW, cy, z);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, t * (totalLen / 14));
    uvs.push(1, t * (totalLen / 14));

    if (i % 2 === 0) {
      leftRailPoints.push(new THREE.Vector3(cx - halfW - 0.15, cy + 0.55, z));
      rightRailPoints.push(new THREE.Vector3(cx + halfW + 0.15, cy + 0.55, z));
    }

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);
  roadGeo.computeVertexNormals();

  const trackTex = createTrackTexture(
    level.trackColor,
    level.neonPrimary,
    level.neonSecondary,
    maxAnisotropy
  );

  const roadMat = new THREE.MeshStandardMaterial({
    map: trackTex,
    roughness: 0.42,
    metalness: 0.35,
  });

  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  root.add(roadMesh);

  // Underside structural deck beam so floating sky-track looks solid in 3D
  const deckPositions: number[] = [];
  const deckIndices: number[] = [];
  for (let i = 0; i <= segments; i += 2) {
    const t = i / segments;
    const z = startZ - t * totalLen;
    const cx = getTrackCenterX(z, level);
    const cy = getTrackHeightY(z, level) - 0.85;
    deckPositions.push(cx - halfW * 0.86, cy, z);
    deckPositions.push(cx + halfW * 0.86, cy, z);
    const idx = (i / 2) * 2;
    if (i + 2 <= segments) {
      deckIndices.push(idx, idx + 1, idx + 2);
      deckIndices.push(idx + 1, idx + 3, idx + 2);
    }
  }
  const deckGeo = new THREE.BufferGeometry();
  deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPositions, 3));
  deckGeo.setIndex(deckIndices);
  deckGeo.computeVertexNormals();
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x0b1120,
    metalness: 0.6,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  root.add(new THREE.Mesh(deckGeo, deckMat));

  // Glowing neon tubular guardrails along left & right edges
  const leftCurve = new THREE.CatmullRomCurve3(leftRailPoints);
  const rightCurve = new THREE.CatmullRomCurve3(rightRailPoints);
  const leftRailMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(level.neonPrimary),
    emissive: new THREE.Color(level.neonPrimary),
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.3,
  });
  const rightRailMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(level.neonSecondary),
    emissive: new THREE.Color(level.neonSecondary),
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.3,
  });

  const leftRail = new THREE.Mesh(new THREE.TubeGeometry(leftCurve, segments, 0.16, 6, false), leftRailMat);
  const rightRail = new THREE.Mesh(new THREE.TubeGeometry(rightCurve, segments, 0.16, 6, false), rightRailMat);
  root.add(leftRail, rightRail);

  // ===== 2. SKY SUN & MOVING CLOUDS =====
  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(24, 24, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(level.sunColor) })
  );
  sunMesh.position.set(45, 78, -320);
  root.add(sunMesh);

  // Stylized moving cloud clusters (or glowing nebula clouds in galaxy)
  const cloudMat = new THREE.MeshStandardMaterial({
    color: level.theme === 'galaxy' ? 0x6d28d9 : level.theme === 'ocean' ? 0x0e7490 : 0xe2e8f0,
    emissive: level.theme === 'galaxy' ? 0x4c1d95 : 0x000000,
    emissiveIntensity: level.theme === 'galaxy' ? 0.5 : 0,
    roughness: 0.9,
    metalness: 0.05,
    transparent: true,
    opacity: level.theme === 'ocean' ? 0.4 : 0.72,
  });
  const cloudPuffGeo = new THREE.DodecahedronGeometry(6.5, 1);
  for (let i = 0; i < 24; i++) {
    const cloudGroup = new THREE.Group();
    const p1 = new THREE.Mesh(cloudPuffGeo, cloudMat);
    const p2 = new THREE.Mesh(cloudPuffGeo, cloudMat);
    p2.scale.set(0.75, 0.7, 0.75);
    p2.position.set(6, -1.2, 1);
    const p3 = new THREE.Mesh(cloudPuffGeo, cloudMat);
    p3.scale.set(0.68, 0.62, 0.7);
    p3.position.set(-5.8, -1.4, -0.6);
    cloudGroup.add(p1, p2, p3);
    const zPos = -i * (level.length / 22) - 20;
    const xPos = (i % 2 === 0 ? -1 : 1) * (24 + Math.random() * 55);
    const yPos = 24 + Math.random() * 28;
    cloudGroup.position.set(xPos, yPos, zPos);
    root.add(cloudGroup);
    animatedProps.push({ obj: cloudGroup, mode: 'cloud', speed: 1.8 + Math.random() * 2.5, baseY: yPos });
  }

  // ===== 3. LEVEL-SPECIFIC ROADSIDE 3D ENVIRONMENTS =====
  buildThemeEnvironment(root, level, finishZ, animatedProps);

  // ===== 4. SCIENCE PORTALS (at 26%, 56%, and 85% BOSS) =====
  const portalFractions = [
    { frac: 0.26, isBoss: false },
    { frac: 0.56, isBoss: false },
    { frac: 0.85, isBoss: true },
  ];
  const portalZList: number[] = [];

  portalFractions.forEach((pf, idx) => {
    const pz = -Math.round(level.length * pf.frac);
    portalZList.push(pz);
    const portalObj = createSciencePortal(pz, level, pf.isBoss, idx + 1);
    root.add(portalObj.mesh);
    portals.push(portalObj);
  });

  // ===== 5. FINISH LINE ARCH =====
  const finishGate = createFinishArch(finishZ, level);
  root.add(finishGate);

  // ===== 6. PROCEDURAL OBSTACLES & COLLECTIBLES (ALWAYS SOLVABLE) =====
  let obsId = 1;
  let colId = 1;

  // Shared collectible geometries/materials for mobile performance
  const coinGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.14, 16);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.7,
    metalness: 0.85,
    roughness: 0.18,
  });

  const crystalGeo = new THREE.OctahedronGeometry(0.58, 0);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
    metalness: 0.35,
    roughness: 0.15,
  });

  const starGeo = createStarGeometry(0.62, 0.28, 0.16);
  const starMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    metalness: 0.6,
    roughness: 0.2,
  });

  const speedPadGeo = new THREE.TorusGeometry(0.75, 0.13, 10, 20);
  const speedPadMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 1.4,
    metalness: 0.4,
    roughness: 0.2,
  });

  const spacing = Math.max(23, 32 - level.id * 1.8);

  for (let z = -55; z > finishZ + 45; z -= spacing) {
    // Keep clear zone around Science Portals
    if (portalZList.some((pz) => Math.abs(z - pz) < 28)) continue;

    const cx = getTrackCenterX(z, level);
    const cy = getTrackHeightY(z, level);

    // Choose 1 or 2 lanes to place obstacles (always leaving at least 1 safe lane!)
    const lanes = [-1, 0, 1];
    const safeLane = lanes[Math.floor(Math.random() * 3)];

    // Occasionally spawn a Bonus Lane Strip or Energy Gate on the safe lane
    const rollSpecial = Math.random();
    if (rollSpecial < 0.18) {
      // Energy Gate on safe lane!
      const gateMesh = createObstacleMesh('energy_gate', level);
      gateMesh.position.set(cx + safeLane * LANE_WIDTH, cy, z);
      root.add(gateMesh);
      obstacles.push({
        id: obsId++,
        kind: 'energy_gate',
        z,
        lane: safeLane,
        baseLane: safeLane,
        mesh: gateMesh,
        hit: false,
        dodged: false,
        movePhase: 0,
        moveSpeed: 0,
      });
    } else if (rollSpecial < 0.32) {
      // Speed boost ring on safe lane
      const padMesh = new THREE.Mesh(speedPadGeo, speedPadMat);
      padMesh.position.set(cx + safeLane * LANE_WIDTH, cy + 1.1, z);
      root.add(padMesh);
      collectibles.push({
        id: colId++,
        kind: 'speed_pad',
        z,
        lane: safeLane,
        yOffset: 1.1,
        mesh: padMesh,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Spawn 1 obstacle (or 2 on higher levels) on non-safe lanes
    const blockedLanes = lanes.filter((l) => l !== safeLane);
    const numObstacles = level.id >= 3 && Math.random() < 0.48 ? 2 : 1;

    for (let k = 0; k < numObstacles; k++) {
      const targetLane = blockedLanes[k];
      const kind = pickObstacleKind(level.id);
      const mesh = createObstacleMesh(kind, level);
      mesh.position.set(cx + targetLane * LANE_WIDTH, cy, z);
      root.add(mesh);

      obstacles.push({
        id: obsId++,
        kind,
        z,
        lane: targetLane,
        baseLane: targetLane,
        mesh,
        hit: false,
        dodged: false,
        movePhase: Math.random() * Math.PI * 2,
        moveSpeed: 1.6 + level.id * 0.28,
      });
    }

    // Spawn row of collectibles along safe lane (coins, crystals, science stars)
    const itemTypeRoll = Math.random();
    const rowCount = 3;
    for (let c = 0; c < rowCount; c++) {
      const cz = z - 7 - c * 4.5;
      if (cz <= finishZ + 25) break;
      const ccx = getTrackCenterX(cz, level);
      const ccy = getTrackHeightY(cz, level);
      let kind: CollectibleKind = 'coin';
      let mesh: THREE.Object3D;

      if (c === 1 && itemTypeRoll < 0.26) {
        kind = 'crystal';
        mesh = new THREE.Mesh(crystalGeo, crystalMat);
      } else if (c === 1 && itemTypeRoll < 0.42) {
        kind = 'star';
        mesh = new THREE.Mesh(starGeo, starMat);
      } else {
        kind = 'coin';
        mesh = new THREE.Mesh(coinGeo, coinMat);
      }

      const yOffset = 1.15;
      mesh.position.set(ccx + safeLane * LANE_WIDTH, ccy + yOffset, cz);
      root.add(mesh);

      collectibles.push({
        id: colId++,
        kind,
        z: cz,
        lane: safeLane,
        yOffset,
        mesh,
        collected: false,
        phase: cz * 0.25,
      });
    }
  }

  return {
    root,
    trackTex,
    leftRailMat,
    rightRailMat,
    obstacles,
    collectibles,
    portals,
    animatedProps,
    finishZ,
    dispose() {
      trackTex.dispose();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };
}

function pickObstacleKind(levelId: number): ObstacleKind {
  const r = Math.random();
  if (levelId === 1) {
    if (r < 0.35) return 'boulder';
    if (r < 0.62) return 'electric';
    if (r < 0.82) return 'laser';
    return 'hole';
  }
  if (r < 0.24) return 'boulder';
  if (r < 0.46) return 'electric';
  if (r < 0.66) return 'laser';
  if (r < 0.83) return 'hole';
  return 'moving';
}

function createStarGeometry(outerR: number, innerR: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createObstacleMesh(kind: ObstacleKind, level: LevelConfig): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'boulder') {
    // Themed solid tall obstacle (Cyber Crate / Jungle Boulder / Coral Rock / Reactor Block / Meteor)
    const rockColor =
      level.theme === 'jungle'
        ? 0x6b7280
        : level.theme === 'ocean'
          ? 0xf43f5e
          : level.theme === 'galaxy'
            ? 0x7c3aed
            : 0x334155;
    const body = new THREE.Mesh(
      level.theme === 'city' || level.theme === 'factory'
        ? new THREE.BoxGeometry(2.1, 2.2, 1.8)
        : new THREE.DodecahedronGeometry(1.25, 0),
      new THREE.MeshStandardMaterial({
        color: rockColor,
        roughness: 0.65,
        metalness: level.theme === 'city' ? 0.55 : 0.15,
      })
    );
    body.position.y = 1.15;
    body.castShadow = true;
    g.add(body);

    const warnBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.22, 0.24, 1.9),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xf97316,
        emissiveIntensity: 1.1,
      })
    );
    warnBand.position.y = 1.35;
    g.add(warnBand);
  } else if (kind === 'electric') {
    // Low/mid twin pylons with crackling electric bar (can JUMP over!)
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
    const pylonGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.35, 10);
    const pL = new THREE.Mesh(pylonGeo, pylonMat);
    pL.position.set(-1.1, 0.68, 0);
    const pR = new THREE.Mesh(pylonGeo, pylonMat);
    pR.position.set(1.1, 0.68, 0);
    g.add(pL, pR);

    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x00f5ff,
      emissive: 0x00d4ff,
      emissiveIntensity: 2.0,
    });
    const beam1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.24), beamMat);
    beam1.position.y = 0.85;
    const beam2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.16), beamMat);
    beam2.position.y = 0.42;
    g.add(beam1, beam2);
  } else if (kind === 'hole') {
    // Glowing hazard pit on road (JUMP over or dodge!)
    const pitMat = new THREE.MeshBasicMaterial({ color: 0x02040a });
    const pit = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.4), pitMat);
    pit.rotation.x = -Math.PI / 2;
    pit.position.y = 0.04;
    g.add(pit);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const rimF = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.24), rimMat);
    rimF.position.set(0, 0.05, 2.2);
    const rimB = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.24), rimMat);
    rimB.position.set(0, 0.05, -2.2);
    g.add(rimF, rimB);
  } else if (kind === 'laser') {
    // High overhead laser barrier (SLIDE under or switch lane!)
    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 });
    const postGeo = new THREE.BoxGeometry(0.28, 3.2, 0.32);
    const pL = new THREE.Mesh(postGeo, postMat);
    pL.position.set(-1.25, 1.6, 0);
    const pR = new THREE.Mesh(postGeo, postMat);
    pR.position.set(1.25, 1.6, 0);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 0.4), postMat);
    topBar.position.y = 3.1;
    g.add(pL, pR, topBar);

    const laserMat = new THREE.MeshStandardMaterial({
      color: 0xff2a6d,
      emissive: 0xff1e56,
      emissiveIntensity: 2.2,
    });
    const laser1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.5, 8), laserMat);
    laser1.rotation.z = Math.PI / 2;
    laser1.position.y = 1.95;
    const laser2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.5, 8), laserMat);
    laser2.rotation.z = Math.PI / 2;
    laser2.position.y = 2.5;
    g.add(laser1, laser2);
  } else if (kind === 'moving') {
    // Patrolling hover security drone
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 1),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 1.1,
        metalness: 0.65,
        roughness: 0.25,
      })
    );
    core.position.y = 1.3;
    g.add(core);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.11, 8, 20),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.2,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.3;
    g.add(ring);
  } else if (kind === 'energy_gate') {
    // Beneficial glowing green-cyan Energy Gate! Steer THROUGH for speed + score!
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.8,
      metalness: 0.3,
      roughness: 0.2,
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.16, 10, 24, Math.PI), archMat);
    arch.position.y = 1.5;
    g.add(arch);

    const innerField = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 2.8),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    innerField.position.y = 1.4;
    g.add(innerField);
  }

  return g;
}

function createSciencePortal(
  z: number,
  level: LevelConfig,
  isBoss: boolean,
  id: number
): SciencePortalItem {
  const g = new THREE.Group();
  const cx = getTrackCenterX(z, level);
  const cy = getTrackHeightY(z, level);
  g.position.set(cx, cy, z);

  const primaryHex = isBoss ? 0xf97316 : 0x06b6d4;
  const secondaryHex = isBoss ? 0xef4444 : 0xa855f7;

  const ringMat1 = new THREE.MeshStandardMaterial({
    color: primaryHex,
    emissive: primaryHex,
    emissiveIntensity: 2.0,
    metalness: 0.5,
    roughness: 0.2,
  });
  const ringMat2 = new THREE.MeshStandardMaterial({
    color: secondaryHex,
    emissive: secondaryHex,
    emissiveIntensity: 1.8,
    metalness: 0.5,
    roughness: 0.2,
  });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(6.0, 0.38, 12, 36), ringMat1);
  outerRing.position.y = 4.2;
  g.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.24, 10, 32), ringMat2);
  innerRing.position.y = 4.2;
  g.add(innerRing);

  // Shimmering portal energy curtain
  const curtain = new THREE.Mesh(
    new THREE.CircleGeometry(4.8, 28),
    new THREE.MeshBasicMaterial({
      color: primaryHex,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  curtain.position.y = 4.2;
  g.add(curtain);

  // Boss floating guardian core above portal
  const rings: THREE.Object3D[] = [outerRing, innerRing];
  if (isBoss) {
    const bossCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xef4444,
        emissiveIntensity: 1.7,
        metalness: 0.7,
        roughness: 0.2,
      })
    );
    bossCore.position.y = 8.8;
    g.add(bossCore);
    rings.push(bossCore);
  }

  return {
    id,
    z,
    isBoss,
    triggered: false,
    mesh: g,
    rings,
  };
}

function createFinishArch(z: number, level: LevelConfig): THREE.Group {
  const g = new THREE.Group();
  const cx = getTrackCenterX(z, level);
  const cy = getTrackHeightY(z, level);
  g.position.set(cx, cy, z);

  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.25 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.9,
  });

  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8, 0.9), pillarMat);
  pL.position.set(-5.6, 4, 0);
  const pR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8, 0.9), pillarMat);
  pR.position.set(5.6, 4, 0);
  const banner = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.5, 1.1), glowMat);
  banner.position.set(0, 7.8, 0);
  g.add(pL, pR, banner);

  // Checkered finish strip on road
  for (let i = -5; i <= 5; i++) {
    const tile = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 1.8),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffffff : 0x0f172a })
    );
    tile.rotation.x = -Math.PI / 2;
    tile.position.set(i * 0.96, 0.05, 0);
    g.add(tile);
  }

  return g;
}

function buildThemeEnvironment(
  root: THREE.Group,
  level: LevelConfig,
  finishZ: number,
  animatedProps: LevelWorld['animatedProps']
): void {
  const step = 32;

  if (level.theme === 'city') {
    const winTex1 = createBuildingWindowTexture(level.neonPrimary);
    const winTex2 = createBuildingWindowTexture(level.neonSecondary);
    const bMat1 = new THREE.MeshStandardMaterial({ map: winTex1, roughness: 0.4, metalness: 0.5 });
    const bMat2 = new THREE.MeshStandardMaterial({ map: winTex2, roughness: 0.4, metalness: 0.5 });
    const roofGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(level.neonPrimary) });

    for (let z = 10; z > finishZ - 60; z -= step) {
      const cx = getTrackCenterX(z, level);
      const cy = getTrackHeightY(z, level);
      for (const side of [-1, 1]) {
        const w = 6 + Math.random() * 8;
        const h = 18 + Math.random() * 38;
        const d = 6 + Math.random() * 8;
        const bGroup = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          Math.random() > 0.5 ? bMat1 : bMat2
        );
        body.position.y = h / 2;
        const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.45, d + 0.3), roofGlow);
        trim.position.y = h + 0.22;
        bGroup.add(body, trim);
        bGroup.position.set(cx + side * (13 + w * 0.5 + Math.random() * 14), cy - 16, z);
        root.add(bGroup);
      }
    }
  } else if (level.theme === 'jungle') {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });

    for (let z = 10; z > finishZ - 60; z -= 26) {
      const cx = getTrackCenterX(z, level);
      const cy = getTrackHeightY(z, level);
      for (const side of [-1, 1]) {
        const tree = new THREE.Group();
        const h = 11 + Math.random() * 10;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, h, 8), trunkMat);
        trunk.position.y = h / 2;
        const crown1 = new THREE.Mesh(new THREE.ConeGeometry(4.4, 7.5, 7), leafMat1);
        crown1.position.y = h + 1.5;
        const crown2 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 6, 7), leafMat2);
        crown2.position.y = h + 5.2;
        tree.add(trunk, crown1, crown2);
        tree.position.set(cx + side * (11 + Math.random() * 16), cy - 8, z);
        root.add(tree);

        if (Math.random() < 0.45) {
          const hill = new THREE.Mesh(new THREE.ConeGeometry(12, 16, 6), rockMat);
          hill.position.set(cx + side * (32 + Math.random() * 18), cy - 12, z - 8);
          root.add(hill);
        }
      }
    }
  } else if (level.theme === 'ocean') {
    const coralColors = [0xf43f5e, 0x06b6d4, 0x34d399, 0xa855f7];
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.55,
      roughness: 0.1,
    });
    const bubbleGeo = new THREE.SphereGeometry(0.85, 10, 10);

    for (let z = 10; z > finishZ - 60; z -= 26) {
      const cx = getTrackCenterX(z, level);
      const cy = getTrackHeightY(z, level);
      for (const side of [-1, 1]) {
        const coralGroup = new THREE.Group();
        const cMat = new THREE.MeshStandardMaterial({
          color: coralColors[Math.floor(Math.random() * coralColors.length)],
          roughness: 0.6,
        });
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 9, 8), cMat);
        stem.position.y = 4.5;
        const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 5, 7), cMat);
        branch1.position.set(1.4, 6.2, 0);
        branch1.rotation.z = -0.5;
        const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 5, 7), cMat);
        branch2.position.set(-1.4, 7.0, 0);
        branch2.rotation.z = 0.5;
        coralGroup.add(stem, branch1, branch2);
        coralGroup.position.set(cx + side * (11 + Math.random() * 14), cy - 9, z);
        root.add(coralGroup);

        // Rising animated bubbles
        const b = new THREE.Mesh(bubbleGeo, bubbleMat);
        const by = cy - 4 + Math.random() * 12;
        b.position.set(cx + side * (8 + Math.random() * 10), by, z - 5);
        root.add(b);
        animatedProps.push({ obj: b, mode: 'bubble', speed: 2.5 + Math.random() * 3, baseY: by });
      }
    }
  } else if (level.theme === 'factory') {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 1.5,
    });

    for (let z = 10; z > finishZ - 60; z -= 34) {
      const cx = getTrackCenterX(z, level);
      const cy = getTrackHeightY(z, level);
      for (const side of [-1, 1]) {
        const tower = new THREE.Group();
        const silo = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 22, 12), steelMat);
        silo.position.y = 11;
        const band = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.25, 8, 20), glowMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = 15;
        const rotor = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.55, 0.8), glowMat);
        rotor.position.y = 22.5;
        tower.add(silo, band, rotor);
        tower.position.set(cx + side * (14 + Math.random() * 12), cy - 12, z);
        root.add(tower);
        animatedProps.push({ obj: rotor, mode: 'spin', speed: 2.4, baseY: 22.5 });
      }
    }
  } else if (level.theme === 'galaxy') {
    // Instanced starfield + ringed planets + floating meteors
    const starCount = 420;
    const starInst = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe }),
      starCount
    );
    starInst.frustumCulled = false;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      dummy.position.set(
        (Math.random() - 0.5) * 260,
        -25 + Math.random() * 120,
        20 - Math.random() * (level.length + 140)
      );
      const s = 0.5 + Math.random() * 1.6;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      starInst.setMatrixAt(i, dummy.matrix);
    }
    starInst.instanceMatrix.needsUpdate = true;
    root.add(starInst);

    const planetColors = [0x8b5cf6, 0x06b6d4, 0xf97316, 0xec4899, 0x22c55e];
    for (let z = -30; z > finishZ - 80; z -= 85) {
      const cx = getTrackCenterX(z, level);
      const cy = getTrackHeightY(z, level);
      const side = Math.random() > 0.5 ? 1 : -1;
      const pGroup = new THREE.Group();
      const radius = 5.5 + Math.random() * 7;
      const col = planetColors[Math.floor(Math.random() * planetColors.length)];
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 20, 20),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.2 })
      );
      pGroup.add(sphere);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 1.3, radius * 1.9, 28),
        new THREE.MeshBasicMaterial({ color: 0xe9d5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      ring.rotation.x = Math.PI / 2.4;
      pGroup.add(ring);
      pGroup.position.set(cx + side * (28 + Math.random() * 24), cy + 10 + Math.random() * 18, z);
      root.add(pGroup);
      animatedProps.push({ obj: pGroup, mode: 'spin', speed: 0.45, baseY: pGroup.position.y });
    }
  }
}
