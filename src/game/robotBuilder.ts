import * as THREE from 'three';
import { ROBOT_MAP } from '../data/robots';
import { RobotAnimationState, RobotId } from '../types/game';
import { createContactShadowTexture, createVisorTexture, VisorExpression } from './textures';

export interface RobotRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftWheel: THREE.Mesh;
  rightWheel: THREE.Mesh;
  chestCore: THREE.Mesh;
  jetLeft: THREE.Mesh;
  jetRight: THREE.Mesh;
  flameMain: THREE.Mesh;
  shieldSphere: THREE.Mesh;
  contactShadow: THREE.Mesh;
  visorMat: THREE.MeshBasicMaterial;
  visorTextures: Record<VisorExpression, THREE.CanvasTexture>;
  currentExpression: VisorExpression;
  robotId: RobotId;
  extraRotors: THREE.Object3D[];
  setExpression: (expr: VisorExpression) => void;
  updateAnimation: (
    dt: number,
    elapsed: number,
    state: RobotAnimationState,
    options: {
      speedRatio: number;
      laneBank: number;
      boostActive: boolean;
      jumpY: number;
      portalProgress: number;
    }
  ) => void;
  dispose: () => void;
}

const sharedShadowTex = createContactShadowTexture();

export function createRobotRig(robotId: RobotId): RobotRig {
  const cfg = ROBOT_MAP[robotId];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.primaryColor),
    metalness: 0.55,
    roughness: 0.25,
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.secondaryColor),
    metalness: 0.35,
    roughness: 0.52,
  });

  const jointMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.72,
    roughness: 0.3,
  });

  const accentGlowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.accentColor),
    emissive: new THREE.Color(cfg.glowColor),
    emissiveIntensity: 1.4,
    metalness: 0.2,
    roughness: 0.2,
  });

  const extraRotors: THREE.Object3D[] = [];

  // Grounded soft contact shadow plane at y = 0.03
  const shadowGeo = new THREE.PlaneGeometry(2.2, 2.2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: sharedShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.52,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  // ===== 1. PELVIS & TORSO (Primary Silhouette) =====
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.28, 12), jointMat);
  pelvis.position.y = 0.92;
  pelvis.castShadow = true;
  bodyGroup.add(pelvis);

  // Sculpted beveled torso using ExtrudeGeometry
  const torsoShape = new THREE.Shape();
  torsoShape.moveTo(-0.46, 0);
  torsoShape.lineTo(0.46, 0);
  torsoShape.lineTo(0.58, 0.72);
  torsoShape.lineTo(0.36, 0.96);
  torsoShape.lineTo(-0.36, 0.96);
  torsoShape.lineTo(-0.58, 0.72);
  torsoShape.closePath();

  const torsoGeo = new THREE.ExtrudeGeometry(torsoShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  torsoGeo.center();
  const torso = new THREE.Mesh(torsoGeo, primaryMat);
  torso.position.y = 1.52;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Chest armor plate
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.16), secondaryMat);
  chestPlate.position.set(0, 1.56, 0.31);
  chestPlate.castShadow = true;
  bodyGroup.add(chestPlate);

  // Glowing chest energy core
  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), accentGlowMat);
  chestCore.position.set(0, 1.56, 0.42);
  bodyGroup.add(chestCore);

  // Chest core ring
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 24), jointMat);
  coreRing.position.set(0, 1.56, 0.4);
  bodyGroup.add(coreRing);

  // ===== 2. BACK JETPACK & THRUSTERS =====
  const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.32), secondaryMat);
  jetpack.position.set(0, 1.55, -0.44);
  jetpack.castShadow = true;
  bodyGroup.add(jetpack);

  const nozzleGeo = new THREE.CylinderGeometry(0.11, 0.17, 0.32, 12);
  const nozzleL = new THREE.Mesh(nozzleGeo, jointMat);
  nozzleL.position.set(-0.22, 1.28, -0.52);
  nozzleL.rotation.x = 0.25;
  bodyGroup.add(nozzleL);

  const nozzleR = new THREE.Mesh(nozzleGeo, jointMat);
  nozzleR.position.set(0.22, 1.28, -0.52);
  nozzleR.rotation.x = 0.25;
  bodyGroup.add(nozzleR);

  // Engine flames
  const flameMat = new THREE.MeshBasicMaterial({
    color: robotId === 'fire' ? 0xff6b00 : new THREE.Color(cfg.glowColor),
    transparent: true,
    opacity: 0.9,
  });
  const jetGeo = new THREE.ConeGeometry(0.13, 0.65, 10);
  jetGeo.rotateX(Math.PI);
  const jetLeft = new THREE.Mesh(jetGeo, flameMat);
  jetLeft.position.set(-0.22, 1.0, -0.58);
  jetLeft.rotation.x = 0.32;
  bodyGroup.add(jetLeft);

  const jetRight = new THREE.Mesh(jetGeo, flameMat);
  jetRight.position.set(0.22, 1.0, -0.58);
  jetRight.rotation.x = 0.32;
  bodyGroup.add(jetRight);

  // Giant BOOST flame cone (visible during BOOST)
  const boostFlameMat = new THREE.MeshBasicMaterial({
    color: 0xffaa00,
    transparent: true,
    opacity: 0.0,
  });
  const boostFlameGeo = new THREE.ConeGeometry(0.45, 2.2, 12);
  boostFlameGeo.rotateX(-Math.PI / 2);
  const flameMain = new THREE.Mesh(boostFlameGeo, boostFlameMat);
  flameMain.position.set(0, 1.45, -1.65);
  bodyGroup.add(flameMain);

  // ===== 3. ROBOT-SPECIFIC SILHOUETTE ACCENTS =====
  if (robotId === 'eco') {
    // Twin eco wing fins on jetpack
    const finGeo = new THREE.BoxGeometry(0.55, 0.14, 0.28);
    const finL = new THREE.Mesh(finGeo, accentGlowMat);
    finL.position.set(-0.62, 1.72, -0.45);
    finL.rotation.z = 0.35;
    bodyGroup.add(finL);
    const finR = new THREE.Mesh(finGeo, accentGlowMat);
    finR.position.set(0.62, 1.72, -0.45);
    finR.rotation.z = -0.35;
    bodyGroup.add(finR);
  } else if (robotId === 'fire') {
    // Flame reactor shoulder vents
    const ventGeo = new THREE.ConeGeometry(0.18, 0.45, 8);
    const ventL = new THREE.Mesh(ventGeo, accentGlowMat);
    ventL.position.set(-0.56, 2.02, -0.2);
    ventL.rotation.z = 0.4;
    bodyGroup.add(ventL);
    const ventR = new THREE.Mesh(ventGeo, accentGlowMat);
    ventR.position.set(0.56, 2.02, -0.2);
    ventR.rotation.z = -0.4;
    bodyGroup.add(ventR);
  } else if (robotId === 'speed') {
    // Sleek racing spoiler wing on back
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.34), primaryMat);
    wing.position.set(0, 2.08, -0.68);
    wing.rotation.x = 0.18;
    bodyGroup.add(wing);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 0.08), accentGlowMat);
    trim.position.set(0, 2.1, -0.85);
    bodyGroup.add(trim);
  } else if (robotId === 'energy') {
    // Spinning plasma halo ring behind torso
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 10, 28), accentGlowMat);
    halo.position.set(0, 1.65, -0.62);
    bodyGroup.add(halo);
    extraRotors.push(halo);
  }

  // ===== 4. HEAD & DIGITAL FACE VISOR =====
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.14, 0);
  bodyGroup.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 10), jointMat);
  neck.position.y = -0.02;
  headGroup.add(neck);

  // Rounded helmet head
  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.66, 0.74), secondaryMat);
  helmet.position.y = 0.34;
  helmet.castShadow = true;
  headGroup.add(helmet);

  // Helmet top crown
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.64), primaryMat);
  crown.position.set(0, 0.7, -0.02);
  headGroup.add(crown);

  // Ear pods
  const earGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.14, 14);
  earGeo.rotateZ(Math.PI / 2);
  const earL = new THREE.Mesh(earGeo, primaryMat);
  earL.position.set(-0.46, 0.34, 0);
  headGroup.add(earL);
  const earR = new THREE.Mesh(earGeo, primaryMat);
  earR.position.set(0.46, 0.34, 0);
  headGroup.add(earR);

  // Antenna / Crest
  const antStick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.34, 8), jointMat);
  antStick.position.set(0, 0.9, 0);
  headGroup.add(antStick);
  const antBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), accentGlowMat);
  antBulb.position.set(0, 1.1, 0);
  headGroup.add(antBulb);

  // Digital Face Visor with dynamic expressions
  const visorTextures: Record<VisorExpression, THREE.CanvasTexture> = {
    normal: createVisorTexture(cfg.glowColor, 'normal'),
    boost: createVisorTexture(cfg.glowColor, 'boost'),
    hit: createVisorTexture(cfg.glowColor, 'hit'),
    victory: createVisorTexture(cfg.glowColor, 'victory'),
    defeat: createVisorTexture(cfg.glowColor, 'defeat'),
  };
  const visorMat = new THREE.MeshBasicMaterial({ map: visorTextures.normal });
  const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.44, 0.08), jointMat);
  visorFrame.position.set(0, 0.34, 0.36);
  headGroup.add(visorFrame);

  const visorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.38), visorMat);
  visorScreen.position.set(0, 0.34, 0.41);
  headGroup.add(visorScreen);

  // ===== 5. ARTICULATED ARMS =====
  function buildArm(side: -1 | 1): THREE.Group {
    const arm = new THREE.Group();
    arm.position.set(side * 0.72, 1.85, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), primaryMat);
    arm.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.42, 10), jointMat);
    upperArm.position.y = -0.26;
    arm.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.24), secondaryMat);
    forearm.position.set(0, -0.56, 0.06);
    forearm.castShadow = true;
    arm.add(forearm);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.26), accentGlowMat);
    cuff.position.set(0, -0.74, 0.06);
    arm.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), primaryMat);
    hand.position.set(0, -0.84, 0.08);
    arm.add(hand);

    return arm;
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  bodyGroup.add(leftArm, rightArm);

  // ===== 6. ARTICULATED LEGS WITH SPINNING TURBO WHEELS =====
  function buildLeg(side: -1 | 1): { group: THREE.Group; wheel: THREE.Mesh } {
    const leg = new THREE.Group();
    leg.position.set(side * 0.27, 0.88, 0);

    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), jointMat);
    leg.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.38, 10), primaryMat);
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    leg.add(thigh);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.28), secondaryMat);
    shin.position.set(0, -0.54, 0.02);
    shin.castShadow = true;
    leg.add(shin);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.46), primaryMat);
    foot.position.set(0, -0.76, 0.08);
    leg.add(foot);

    // Spinning glowing skate/turbo wheel on outer foot
    const wheelGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.12, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheel = new THREE.Mesh(wheelGeo, accentGlowMat);
    wheel.position.set(side * 0.16, -0.74, 0.04);
    leg.add(wheel);

    return { group: leg, wheel };
  }

  const lLegObj = buildLeg(-1);
  const rLegObj = buildLeg(1);
  const leftLeg = lLegObj.group;
  const rightLeg = rLegObj.group;
  const leftWheel = lLegObj.wheel;
  const rightWheel = rLegObj.wheel;
  bodyGroup.add(leftLeg, rightLeg);

  // ===== 7. BOOST ENERGY SHIELD AURA =====
  const shieldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(cfg.glowColor),
    transparent: true,
    opacity: 0,
    wireframe: true,
    depthWrite: false,
  });
  const shieldSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.65, 1), shieldMat);
  shieldSphere.position.y = 1.5;
  root.add(shieldSphere);

  // Orient robot facing forward (-Z along track) by default when placed on track
  // Note: Robot local +Z is its front (visor faces +Z). The engine rotates root.rotation.y = Math.PI during race
  // and keeps root.rotation.y = 0 in the 3D garage preview so the player sees its expressive face!

  const rig: RobotRig = {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftWheel,
    rightWheel,
    chestCore,
    jetLeft,
    jetRight,
    flameMain,
    shieldSphere,
    contactShadow,
    visorMat,
    visorTextures,
    currentExpression: 'normal',
    robotId,
    extraRotors,
    setExpression(expr: VisorExpression) {
      if (this.currentExpression === expr) return;
      this.currentExpression = expr;
      this.visorMat.map = this.visorTextures[expr];
      this.visorMat.needsUpdate = true;
    },
    updateAnimation(dt, elapsed, state, opts) {
      const { speedRatio, laneBank, boostActive, jumpY, portalProgress } = opts;

      // Spin extra rotors & chest core
      chestCore.rotation.y += dt * (boostActive ? 8 : 2.5);
      for (const r of extraRotors) {
        r.rotation.z += dt * (boostActive ? 7 : 2);
      }

      // Spin wheels
      const wheelSpin = dt * (8 + speedRatio * 18) * (boostActive ? 1.8 : 1);
      leftWheel.rotation.x += wheelSpin;
      rightWheel.rotation.x += wheelSpin;

      // Contact shadow scales down as robot jumps higher
      const shadowScale = Math.max(0.35, 1 - jumpY * 0.14);
      contactShadow.scale.set(shadowScale, shadowScale, 1);
      (contactShadow.material as THREE.MeshBasicMaterial).opacity = 0.52 * shadowScale;

      // Boost shield & flame visibility
      const sMat = shieldSphere.material as THREE.MeshBasicMaterial;
      const targetShieldOp = boostActive ? 0.28 + Math.sin(elapsed * 16) * 0.08 : 0;
      sMat.opacity = THREE.MathUtils.damp(sMat.opacity, targetShieldOp, 10, dt);
      shieldSphere.rotation.y += dt * 3.5;
      shieldSphere.rotation.x += dt * 1.4;

      const fMat = flameMain.material as THREE.MeshBasicMaterial;
      const targetFlameOp = boostActive ? 0.85 : 0;
      fMat.opacity = THREE.MathUtils.damp(fMat.opacity, targetFlameOp, 12, dt);
      if (boostActive) {
        const pulse = 1 + Math.sin(elapsed * 40) * 0.22;
        flameMain.scale.set(1, 1, pulse);
      }

      // Jet flame idle/run flicker
      const jetPulse = (boostActive ? 1.7 : 0.85) + Math.sin(elapsed * 32) * 0.25;
      jetLeft.scale.set(1, jetPulse, 1);
      jetRight.scale.set(1, jetPulse, 1);

      // Reset base transforms softly
      let targetBodyY = 0;
      let targetBodyPitch = 0;
      let targetBodyScaleY = 1;
      let targetBodyScaleXZ = 1;

      if (state === 'idle') {
        this.setExpression('normal');
        targetBodyY = Math.sin(elapsed * 3) * 0.08;
        leftArm.rotation.x = Math.sin(elapsed * 2.2) * 0.18;
        rightArm.rotation.x = -Math.sin(elapsed * 2.2) * 0.18;
        leftArm.rotation.z = 0.16;
        rightArm.rotation.z = -0.16;
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
        headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.22;
        headGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.06;
      } else if (state === 'portalSpawn') {
        this.setExpression('boost');
        const p = Math.min(1, Math.max(0, portalProgress));
        const scale = THREE.MathUtils.smoothstep(p, 0, 0.75);
        targetBodyScaleY = Math.max(0.05, scale);
        targetBodyScaleXZ = Math.max(0.05, scale);
        targetBodyY = (1 - p) * 1.1;
        leftArm.rotation.x = -0.6 * (1 - p);
        rightArm.rotation.x = -0.6 * (1 - p);
        leftLeg.rotation.x = 0.2;
        rightLeg.rotation.x = -0.2;
      } else if (state === 'run') {
        this.setExpression(boostActive ? 'boost' : 'normal');
        const freq = boostActive ? 18 : 11 + speedRatio * 5;
        const stride = Math.sin(elapsed * freq);
        targetBodyY = Math.abs(Math.cos(elapsed * freq)) * 0.14;
        targetBodyPitch = boostActive ? 0.34 : 0.16;
        leftArm.rotation.x = stride * 0.85;
        rightArm.rotation.x = -stride * 0.85;
        leftArm.rotation.z = 0.14;
        rightArm.rotation.z = -0.14;
        leftLeg.rotation.x = -stride * 0.9;
        rightLeg.rotation.x = stride * 0.9;
        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, -laneBank * 0.4, 10, dt);
        headGroup.rotation.z = 0;
      } else if (state === 'jump') {
        this.setExpression(boostActive ? 'boost' : 'normal');
        targetBodyPitch = 0.1;
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -2.1, 14, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -2.1, 14, dt);
        leftArm.rotation.z = 0.45;
        rightArm.rotation.z = -0.45;
        leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, -0.85, 14, dt);
        rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0.55, 14, dt);
        targetBodyScaleY = 1.08;
        targetBodyScaleXZ = 0.94;
      } else if (state === 'slide') {
        this.setExpression('boost');
        targetBodyY = -0.58;
        targetBodyPitch = -0.72;
        targetBodyScaleY = 0.72;
        targetBodyScaleXZ = 1.1;
        leftArm.rotation.x = 1.1;
        rightArm.rotation.x = 1.1;
        leftLeg.rotation.x = -1.15;
        rightLeg.rotation.x = -0.7;
      } else if (state === 'hit') {
        this.setExpression('hit');
        targetBodyPitch = -0.35 + Math.sin(elapsed * 30) * 0.15;
        leftArm.rotation.x = -1.2;
        rightArm.rotation.x = -1.2;
        leftArm.rotation.z = 0.75;
        rightArm.rotation.z = -0.75;
        headGroup.rotation.z = Math.sin(elapsed * 32) * 0.28;
      } else if (state === 'victory') {
        this.setExpression('victory');
        targetBodyY = Math.abs(Math.sin(elapsed * 6.5)) * 0.65;
        leftArm.rotation.x = -2.5 + Math.sin(elapsed * 12) * 0.35;
        rightArm.rotation.x = -2.5 - Math.sin(elapsed * 12) * 0.35;
        leftArm.rotation.z = 0.55;
        rightArm.rotation.z = -0.55;
        leftLeg.rotation.x = Math.sin(elapsed * 6.5) * 0.35;
        rightLeg.rotation.x = -Math.sin(elapsed * 6.5) * 0.35;
        headGroup.rotation.y = Math.sin(elapsed * 4) * 0.3;
        headGroup.rotation.z = Math.sin(elapsed * 6) * 0.12;
      } else if (state === 'defeat') {
        // Funny slumped wobble sit-down with dizzy spinning head
        this.setExpression('defeat');
        targetBodyY = -0.42;
        targetBodyPitch = 0.36;
        leftArm.rotation.x = -0.25;
        rightArm.rotation.x = -0.25;
        leftArm.rotation.z = 0.45 + Math.sin(elapsed * 5) * 0.1;
        rightArm.rotation.z = -0.45 - Math.sin(elapsed * 5) * 0.1;
        leftLeg.rotation.x = -1.35;
        rightLeg.rotation.x = -1.35;
        headGroup.rotation.z = Math.sin(elapsed * 7) * 0.35;
        headGroup.rotation.y = Math.cos(elapsed * 4.5) * 0.45;
      }

      bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, targetBodyY, 14, dt);
      bodyGroup.rotation.x = THREE.MathUtils.damp(bodyGroup.rotation.x, targetBodyPitch, 14, dt);
      bodyGroup.rotation.z = THREE.MathUtils.damp(bodyGroup.rotation.z, laneBank, 12, dt);
      bodyGroup.scale.y = THREE.MathUtils.damp(bodyGroup.scale.y, targetBodyScaleY, 14, dt);
      bodyGroup.scale.x = THREE.MathUtils.damp(bodyGroup.scale.x, targetBodyScaleXZ, 14, dt);
      bodyGroup.scale.z = THREE.MathUtils.damp(bodyGroup.scale.z, targetBodyScaleXZ, 14, dt);
    },
    dispose() {
      Object.values(visorTextures).forEach((t) => t.dispose());
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };

  return rig;
}
