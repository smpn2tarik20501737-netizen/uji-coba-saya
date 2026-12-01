import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LEVEL_MAP } from '../data/levels';
import { ROBOT_MAP, ROBOTS } from '../data/robots';
import {
  GameMode,
  HudSnapshot,
  LevelConfig,
  RobotAnimationState,
  RobotId,
} from '../types/game';
import { createRobotRig, RobotRig } from './robotBuilder';
import { soundEngine } from './soundEngine';
import {
  buildLevelWorld,
  getTrackCenterX,
  getTrackHeightY,
  LANE_WIDTH,
  LevelWorld,
} from './worldBuilder';

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onCallout: (text: string, color: string) => void;
  onSciencePortal: (isBoss: boolean, levelId: number) => void;
  onRaceFinish: (payload: {
    victory: boolean;
    defeatReason?: string;
    snapshot: HudSnapshot;
  }) => void;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  spin: number;
  active: boolean;
}

interface RivalBot {
  rig: RobotRig;
  z: number;
  lane: number;
  laneX: number;
  speedBase: number;
  nextLaneSwitch: number;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _tempColor = new THREE.Color();

export class RobotRaceEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private callbacks: EngineCallbacks;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private envTex: THREE.Texture | null = null;

  private modeView: 'showcase' | 'race' = 'showcase';
  private paused = false;
  private quizPaused = false;
  private raceOver = false;
  private raceVictory = false;

  // Showcase objects
  private showcaseGroup: THREE.Group;
  private showcasePedestalRings: THREE.Object3D[] = [];
  private showcaseRobot: RobotRig | null = null;
  private showcaseAnimState: RobotAnimationState = 'idle';
  private showcaseAnimTimer = 0;

  // Race objects
  private world: LevelWorld | null = null;
  private playerRig: RobotRig | null = null;
  private spawnPortalGroup: THREE.Group | null = null;
  private rivals: RivalBot[] = [];

  // Particle pool (zero-GC)
  private particles: Particle[] = [];
  private particleGroup: THREE.Group;

  // Race state
  private currentRobotId: RobotId = 'eco';
  private currentLevel: LevelConfig = LEVEL_MAP[1];
  private currentGameMode: GameMode = 'single';

  private playerZ = 0;
  private playerLane = 0; // -1, 0, 1
  private playerLaneOffsetX = 0;
  private playerLaneVel = 0;
  private playerJumpY = 0;
  private playerJumpVel = 0;
  private isSliding = false;
  private slideTimer = 0;
  private hitStunTimer = 0;
  private invulnTimer = 0;
  private shakeIntensity = 0;
  private portalSpawnTimer = 0; // 1.4s opening portal animation
  private miniSpeedTimer = 0;

  private currentSpeed = 0;
  private score = 0;
  private coins = 0;
  private crystals = 0;
  private stars = 0;
  private energyHealth = 100;
  private boostMeter = 30;
  private boostActive = false;
  private boostTimeLeft = 0;
  private boostCount = 0;
  private elapsedTime = 0;
  private crashes = 0;
  private dodges = 0;
  private correctAnswers = 0;
  private wrongAnswers = 0;

  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private totalElapsed = 0;
  private hudEmitAccum = 0;
  private boostTrailAccum = 0;
  private confettiAccum = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#071128');
    this.scene.fog = new THREE.FogExp2('#0D1E42', 0.0052);

    this.camera = new THREE.PerspectiveCamera(
      56,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.2,
      460
    );
    this.camera.position.set(0, 3.1, 7.6);

    // Studio RoomEnvironment for glossy metallic robot PBR reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    pmrem.dispose();

    // 3-point balanced lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
    this.sunLight.position.set(16, 28, 18);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 1;
      this.sunLight.shadow.camera.far = 90;
      const d = 18;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x00d4ff, 0.9);
    this.rimLight.position.set(-14, 12, -16);
    this.scene.add(this.rimLight);

    // Particle pool
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);
    this.initParticlePool();

    // Showcase pedestal scene
    this.showcaseGroup = new THREE.Group();
    this.scene.add(this.showcaseGroup);
    this.buildShowcaseStage();
    this.setShowcaseRobot('eco');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    this.lastTime = performance.now();
    this.tick();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public setHighGraphics(enabled: boolean): void {
    if (this.isSoftwareGl) return;
    this.renderer.setPixelRatio(enabled ? Math.min(window.devicePixelRatio, 2) : 1);
    this.renderer.shadowMap.enabled = enabled;
  }

  private initParticlePool(): void {
    const geo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < 110; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.particleGroup.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.6,
        gravity: 9,
        spin: 6,
        active: false,
      });
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number | string,
    count = 12,
    speed = 7,
    gravity = 10,
    scale = 1
  ): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.45;
      p.gravity = gravity;
      p.spin = (Math.random() - 0.5) * 14;
      p.mesh.visible = true;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(scale * (0.65 + Math.random() * 0.7));
      (p.mesh.material as THREE.MeshBasicMaterial).color.set(colorHex);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 1;
      p.vel.set(
        (Math.random() - 0.5) * speed * 1.4,
        Math.random() * speed + 1.5,
        (Math.random() - 0.5) * speed * 1.4
      );
      spawned++;
      if (spawned >= count) break;
    }
  }

  private buildShowcaseStage(): void {
    // Sleek futuristic circular holographic turntable
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.78,
      roughness: 0.25,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 0.42, 36), baseMat);
    base.position.y = -0.21;
    base.receiveShadow = true;
    this.showcaseGroup.add(base);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.08, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.8,
      })
    );
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 0.03;
    this.showcaseGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.05, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0xa855f7,
        emissiveIntensity: 1.4,
      })
    );
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -0.1;
    this.showcaseGroup.add(ring2);

    // Subtle futuristic backdrop pylons
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
    const stripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const dist = 9.5;
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 11, 0.8), pylonMat);
      pylon.position.set(Math.cos(ang) * dist, 4.5, Math.sin(ang) * dist - 2);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 9, 0.84), stripMat);
      strip.position.copy(pylon.position);
      this.showcaseGroup.add(pylon, strip);
    }

    // Floating holographic energy arc behind pedestal
    const backPortal = new THREE.Mesh(
      new THREE.TorusGeometry(3.7, 0.09, 10, 40),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x00d4ff,
        emissiveIntensity: 1.5,
      })
    );
    backPortal.position.set(0, 2.3, -2.5);
    this.showcaseGroup.add(backPortal);
    this.showcasePedestalRings = [ring1, ring2, backPortal];
  }

  public setShowcaseRobot(robotId: RobotId): void {
    this.currentRobotId = robotId;
    if (this.showcaseRobot) {
      this.showcaseGroup.remove(this.showcaseRobot.root);
      this.showcaseRobot.dispose();
    }
    this.showcaseRobot = createRobotRig(robotId);
    this.showcaseRobot.root.position.set(0, 0, 0);
    this.showcaseGroup.add(this.showcaseRobot.root);
    this.showcaseAnimState = 'idle';
    this.showcaseAnimTimer = 0;

    // Tint showcase glow ring to robot accent color
    const cfg = ROBOT_MAP[robotId];
    const r0 = this.showcasePedestalRings[0] as THREE.Mesh;
    if (r0 && r0.material instanceof THREE.MeshStandardMaterial) {
      r0.material.color.set(cfg.primaryColor);
      r0.material.emissive.set(cfg.glowColor);
    }
    this.spawnBurst(0, 1.4, 0, cfg.glowColor, 16, 5, 4, 0.9);
  }

  public previewShowcaseAnimation(anim: 'jump' | 'victory' | 'boost'): void {
    if (anim === 'boost') {
      this.showcaseAnimState = 'run';
      this.showcaseAnimTimer = 1.6;
      const cfg = ROBOT_MAP[this.currentRobotId];
      this.spawnBurst(0, 1.2, -0.5, cfg.glowColor, 20, 7, 2, 1.1);
    } else {
      this.showcaseAnimState = anim;
      this.showcaseAnimTimer = 1.6;
    }
  }

  public enterShowcaseMode(robotId?: RobotId): void {
    this.cleanupRace();
    this.modeView = 'showcase';
    this.paused = false;
    this.quizPaused = false;
    this.raceOver = false;
    soundEngine.stopMusic();
    soundEngine.stopEngineHum();
    soundEngine.setBoostMode(false);

    this.scene.background = new THREE.Color('#060D21');
    this.scene.fog = new THREE.FogExp2('#060D21', 0.032);
    this.hemiLight.color.set('#38BDF8');
    this.hemiLight.groundColor.set('#1E1B4B');
    this.sunLight.color.set('#FFF5E4');
    this.sunLight.position.set(8, 14, 10);
    this.sunLight.target.position.set(0, 1, 0);

    this.showcaseGroup.visible = true;
    if (robotId) {
      this.setShowcaseRobot(robotId);
    }
    this.camera.fov = 50;
    this.camera.updateProjectionMatrix();
  }

  private cleanupRace(): void {
    if (this.world) {
      this.scene.remove(this.world.root);
      this.world.dispose();
      this.world = null;
    }
    if (this.playerRig) {
      this.scene.remove(this.playerRig.root);
      this.playerRig.dispose();
      this.playerRig = null;
    }
    if (this.spawnPortalGroup) {
      this.scene.remove(this.spawnPortalGroup);
      this.spawnPortalGroup = null;
    }
    for (const r of this.rivals) {
      this.scene.remove(r.rig.root);
      r.rig.dispose();
    }
    this.rivals = [];
  }

  public startRace(robotId: RobotId, levelId: number, mode: GameMode): void {
    this.cleanupRace();
    this.showcaseGroup.visible = false;
    this.modeView = 'race';
    this.currentRobotId = robotId;
    this.currentLevel = LEVEL_MAP[levelId] || LEVEL_MAP[1];
    this.currentGameMode = mode;

    this.paused = false;
    this.quizPaused = false;
    this.raceOver = false;
    this.raceVictory = false;

    // Reset race metrics
    this.playerZ = 0;
    this.playerLane = 0;
    this.playerLaneOffsetX = 0;
    this.playerLaneVel = 0;
    this.playerJumpY = 0;
    this.playerJumpVel = 0;
    this.isSliding = false;
    this.slideTimer = 0;
    this.hitStunTimer = 0;
    this.invulnTimer = 0;
    this.shakeIntensity = 0;
    this.portalSpawnTimer = 1.45;
    this.miniSpeedTimer = 0;

    const robotCfg = ROBOT_MAP[robotId];
    this.currentSpeed = this.currentLevel.baseSpeed * robotCfg.modifiers.speedMult;
    this.score = 0;
    this.coins = 0;
    this.crystals = 0;
    this.stars = 0;
    this.energyHealth = 100;
    this.boostMeter = 35;
    this.boostActive = false;
    this.boostTimeLeft = 0;
    this.boostCount = 0;
    this.elapsedTime = 0;
    this.crashes = 0;
    this.dodges = 0;
    this.correctAnswers = 0;
    this.wrongAnswers = 0;

    // Theme lighting & fog
    this.scene.background = new THREE.Color(this.currentLevel.skyBottom);
    this.scene.fog = new THREE.FogExp2(this.currentLevel.fogColor, this.currentLevel.fogDensity);
    this.hemiLight.color.set(this.currentLevel.ambientSky);
    this.hemiLight.groundColor.set(this.currentLevel.ambientGround);
    this.sunLight.color.set(this.currentLevel.sunColor);

    // Build 3D level world
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.world = buildLevelWorld(this.currentLevel, maxAniso);
    this.scene.add(this.world.root);

    // Create player 3D robot facing forward (-Z)
    this.playerRig = createRobotRig(robotId);
    this.playerRig.root.rotation.y = Math.PI;
    this.playerRig.root.position.set(0, 0, 0);
    this.scene.add(this.playerRig.root);

    // Opening Light Portal at spawn z = 1.5
    const portal = new THREE.Group();
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.2, 12, 36),
      new THREE.MeshStandardMaterial({
        color: 0x00f5ff,
        emissive: 0x00d4ff,
        emissiveIntensity: 2.2,
      })
    );
    ring1.position.y = 2.4;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(2.4, 24),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    disc.position.y = 2.4;
    portal.add(ring1, disc);
    portal.position.set(0, 0, 1.8);
    this.spawnPortalGroup = portal;
    this.scene.add(portal);

    // Spawn 3 AI Rival Robots in Race Competition mode
    if (mode === 'competition') {
      const otherIds = ROBOTS.map((r) => r.id).filter((id) => id !== robotId);
      const startLanes = [-1, 1, 0];
      const startOffsets = [-6, -9, -13];
      otherIds.forEach((rid, i) => {
        const rig = createRobotRig(rid);
        rig.root.rotation.y = Math.PI;
        this.scene.add(rig.root);
        this.rivals.push({
          rig,
          z: startOffsets[i],
          lane: startLanes[i],
          laneX: startLanes[i] * LANE_WIDTH,
          speedBase: this.currentLevel.baseSpeed * (0.94 + i * 0.055),
          nextLaneSwitch: 1.5 + Math.random() * 2.5,
        });
      });
    }

    this.camera.fov = 62;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0, 6.2, 12.5);

    soundEngine.playPortal();
    soundEngine.setBoostMode(false);
    soundEngine.startMusic(this.currentLevel.id);
    soundEngine.startEngineHum();

    this.spawnBurst(0, 1.8, 0, robotCfg.glowColor, 24, 9, 4, 1.1);
    this.emitHud();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) {
      soundEngine.stopMusic();
      soundEngine.stopEngineHum();
    } else if (this.modeView === 'race' && !this.quizPaused && !this.raceOver) {
      soundEngine.startMusic(this.currentLevel.id);
      soundEngine.startEngineHum();
    }
  }

  public resumeFromQuiz(correct: boolean, isBoss: boolean): void {
    this.quizPaused = false;
    if (correct) {
      this.correctAnswers++;
      const pts = isBoss ? 200 : 100;
      this.score += pts;
      this.boostMeter = 100;
      this.energyHealth = Math.min(100, this.energyHealth + 18);
      this.activateBoost(true);
      this.callbacks.onCallout(
        isBoss ? `BOSS KALAH! +${pts} & NITRO BOOST!` : `BENAR! +${pts} & BOOST!`,
        '#22C55E'
      );
    } else {
      this.wrongAnswers++;
      this.callbacks.onCallout('TETAP SEMANGAT! LANJUT BALAPAN!', '#F59E0B');
    }
    this.invulnTimer = 2.0; // brief grace period after portal
    soundEngine.startMusic(this.currentLevel.id);
    soundEngine.startEngineHum();
    this.emitHud();
  }

  // ===== PLAYER CONTROLS =====
  public moveLeft(): void {
    if (!this.canControl()) return;
    if (this.playerLane > -1) {
      this.playerLane--;
      soundEngine.playLaneShift();
    }
  }

  public moveRight(): void {
    if (!this.canControl()) return;
    if (this.playerLane < 1) {
      this.playerLane++;
      soundEngine.playLaneShift();
    }
  }

  public jump(): void {
    if (!this.canControl()) return;
    if (this.playerJumpY <= 0.05) {
      this.playerJumpVel = 15.8;
      this.isSliding = false;
      this.slideTimer = 0;
      soundEngine.playJump();
      if (this.playerRig) {
        const p = this.playerRig.root.position;
        this.spawnBurst(p.x, p.y + 0.3, p.z, ROBOT_MAP[this.currentRobotId].glowColor, 10, 5, 8, 0.7);
      }
    }
  }

  public slide(): void {
    if (!this.canControl()) return;
    if (this.playerJumpY > 0.2) {
      // Fast slam down from jump
      this.playerJumpVel = -24;
    }
    this.isSliding = true;
    this.slideTimer = 0.72;
    soundEngine.playSlide();
  }

  public activateBoost(force = false): void {
    if (this.modeView !== 'race' || this.paused || this.quizPaused || this.raceOver) return;
    if (!force && (this.boostActive || this.boostMeter < 45)) return;
    const cfg = ROBOT_MAP[this.currentRobotId];
    this.boostActive = true;
    this.boostTimeLeft = cfg.modifiers.boostDuration;
    this.boostMeter = 0;
    this.boostCount++;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
    soundEngine.playBoost();
    soundEngine.setBoostMode(true);
    this.callbacks.onCallout('NITRO BOOST AKTIF!', '#F97316');
    if (this.playerRig) {
      const p = this.playerRig.root.position;
      this.spawnBurst(p.x, p.y + 1.4, p.z, 0xf97316, 22, 10, 3, 1.1);
    }
    this.emitHud();
  }

  private canControl(): boolean {
    return (
      this.modeView === 'race' &&
      !this.paused &&
      !this.quizPaused &&
      !this.raceOver &&
      this.portalSpawnTimer <= 0.25
    );
  }

  // ===== MAIN LOOP =====
  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);
    this.totalElapsed += dt;

    this.updateParticles(dt);

    if (this.modeView === 'showcase') {
      this.updateShowcase(dt);
    } else {
      this.updateRace(dt);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateShowcase(dt: number): void {
    if (this.showcaseRobot) {
      this.showcaseRobot.root.rotation.y += dt * 0.65;
      if (this.showcaseAnimTimer > 0) {
        this.showcaseAnimTimer -= dt;
        if (this.showcaseAnimTimer <= 0) {
          this.showcaseAnimState = 'idle';
        }
      }
      const isJump = this.showcaseAnimState === 'jump';
      const jumpH = isJump ? Math.abs(Math.sin(this.showcaseAnimTimer * 5)) * 1.1 : 0;
      this.showcaseRobot.root.position.y = jumpH;
      this.showcaseRobot.updateAnimation(dt, this.totalElapsed, this.showcaseAnimState, {
        speedRatio: 0.7,
        laneBank: 0,
        boostActive: this.showcaseAnimState === 'run',
        jumpY: jumpH,
        portalProgress: 1,
      });
    }
    this.showcasePedestalRings.forEach((r, idx) => {
      r.rotation.z += dt * (idx % 2 === 0 ? 0.55 : -0.4);
    });

    // Gentle orbital camera breathing
    const targetX = Math.sin(this.totalElapsed * 0.35) * 0.55;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetX, 4, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 2.55, 4, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 6.7, 4, dt);
    this.camera.lookAt(0, 1.5, 0);
  }

  private updateRace(dt: number): void {
    if (!this.world || !this.playerRig) return;

    // Animate environment props even on results screen
    for (const p of this.world.animatedProps) {
      if (p.mode === 'spin') {
        p.obj.rotation.y += dt * p.speed;
      } else if (p.mode === 'bubble') {
        p.obj.position.y += dt * p.speed;
        if (p.obj.position.y > p.baseY + 18) p.obj.position.y = p.baseY - 4;
      } else if (p.mode === 'cloud') {
        p.obj.position.x += Math.sin(this.totalElapsed * 0.2 + p.baseY) * dt * p.speed;
      }
    }

    // Animate portal rings
    for (const portal of this.world.portals) {
      if (portal.rings[0]) portal.rings[0].rotation.z += dt * 1.4;
      if (portal.rings[1]) portal.rings[1].rotation.z -= dt * 2.1;
      if (portal.rings[2]) {
        portal.rings[2].rotation.y += dt * 1.8;
        portal.rings[2].rotation.x += dt * 1.1;
      }
    }

    if (this.paused || this.quizPaused) {
      return;
    }

    // Victory / Defeat showcase camera & animations
    if (this.raceOver) {
      const pPos = this.playerRig.root.position;
      this.playerRig.root.rotation.y = THREE.MathUtils.damp(
        this.playerRig.root.rotation.y,
        0,
        5,
        dt
      );
      this.playerRig.updateAnimation(
        dt,
        this.totalElapsed,
        this.raceVictory ? 'victory' : 'defeat',
        {
          speedRatio: 0,
          laneBank: 0,
          boostActive: false,
          jumpY: 0,
          portalProgress: 1,
        }
      );

      // Orbit celebration / funny defeat cam
      const orbitAng = this.totalElapsed * 0.7;
      _camPos.set(
        pPos.x + Math.sin(orbitAng) * 5.6,
        pPos.y + (this.raceVictory ? 3.2 : 2.3),
        pPos.z + Math.cos(orbitAng) * 5.6
      );
      this.camera.position.lerp(_camPos, 1 - Math.exp(-4 * dt));
      this.camera.lookAt(pPos.x, pPos.y + 1.5, pPos.z);

      if (this.raceVictory) {
        this.confettiAccum += dt;
        if (this.confettiAccum > 0.14) {
          this.confettiAccum = 0;
          const colors = [0x38bdf8, 0xfacc15, 0x22c55e, 0xa855f7, 0xf97316];
          const col = colors[Math.floor(Math.random() * colors.length)];
          this.spawnBurst(
            pPos.x + (Math.random() - 0.5) * 4,
            pPos.y + 5.2,
            pPos.z + (Math.random() - 0.5) * 4,
            col,
            4,
            3.5,
            4.5,
            0.85
          );
        }
      }
      return;
    }

    const robotCfg = ROBOT_MAP[this.currentRobotId];

    // Opening portal animation
    if (this.portalSpawnTimer > 0) {
      this.portalSpawnTimer = Math.max(0, this.portalSpawnTimer - dt);
      const progress = 1 - this.portalSpawnTimer / 1.45;
      if (this.spawnPortalGroup) {
        this.spawnPortalGroup.rotation.z += dt * 4;
        const s = progress > 0.75 ? Math.max(0.01, (1 - progress) * 4) : 1;
        this.spawnPortalGroup.scale.setScalar(s);
        if (this.portalSpawnTimer <= 0.02) {
          this.spawnPortalGroup.visible = false;
        }
      }
      this.playerZ -= dt * 11 * progress;
    } else {
      this.elapsedTime += dt;

      // Boost timer
      if (this.boostActive) {
        this.boostTimeLeft -= dt;
        if (this.boostTimeLeft <= 0) {
          this.boostActive = false;
          this.boostTimeLeft = 0;
          soundEngine.setBoostMode(false);
        }
      }

      if (this.miniSpeedTimer > 0) {
        this.miniSpeedTimer -= dt;
      }
      if (this.hitStunTimer > 0) {
        this.hitStunTimer -= dt;
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer -= dt;
      }

      // Compute target speed (scales smoothly with distance + boost)
      const prog = Math.min(1, -this.playerZ / this.currentLevel.length);
      let targetSpeed =
        THREE.MathUtils.lerp(this.currentLevel.baseSpeed, this.currentLevel.maxSpeed, prog) *
        robotCfg.modifiers.speedMult;
      if (this.boostActive) targetSpeed *= 1.62;
      else if (this.miniSpeedTimer > 0) targetSpeed *= 1.32;
      else if (this.hitStunTimer > 0) targetSpeed *= 0.55;

      this.currentSpeed = THREE.MathUtils.damp(this.currentSpeed, targetSpeed, 5, dt);
      this.playerZ -= this.currentSpeed * dt;

      // Subtle passive energy recharge & boost charge over distance
      this.boostMeter = Math.min(100, this.boostMeter + dt * 2.2 * robotCfg.modifiers.boostChargeMult);
    }

    // Track curvature & elevation at player's Z
    const trackX = getTrackCenterX(this.playerZ, this.currentLevel);
    const trackY = getTrackHeightY(this.playerZ, this.currentLevel);

    // Smooth lane switching
    const targetLaneX = this.playerLane * LANE_WIDTH;
    const prevOffset = this.playerLaneOffsetX;
    this.playerLaneOffsetX = THREE.MathUtils.damp(
      this.playerLaneOffsetX,
      targetLaneX,
      robotCfg.modifiers.laneSwitchSpeed,
      dt
    );
    this.playerLaneVel = (this.playerLaneOffsetX - prevOffset) / Math.max(dt, 0.001);

    // Jump & Gravity
    if (this.playerJumpY > 0 || this.playerJumpVel > 0) {
      this.playerJumpY += this.playerJumpVel * dt;
      this.playerJumpVel -= 40 * dt;
      if (this.playerJumpY <= 0) {
        this.playerJumpY = 0;
        this.playerJumpVel = 0;
      }
    }

    // Slide timer
    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    // Position player robot
    const worldX = trackX + this.playerLaneOffsetX;
    const worldY = trackY + this.playerJumpY;
    this.playerRig.root.position.set(worldX, worldY, this.playerZ);

    // Invulnerability flicker
    this.playerRig.root.visible =
      this.invulnTimer <= 0 || Math.floor(this.totalElapsed * 18) % 2 === 0;

    // Pick robot animation state
    let animState: RobotAnimationState = 'run';
    if (this.portalSpawnTimer > 0) animState = 'portalSpawn';
    else if (this.hitStunTimer > 0) animState = 'hit';
    else if (this.playerJumpY > 0.15) animState = 'jump';
    else if (this.isSliding) animState = 'slide';

    const laneBank = THREE.MathUtils.clamp(-this.playerLaneVel * 0.032, -0.45, 0.45);
    this.playerRig.updateAnimation(dt, this.totalElapsed, animState, {
      speedRatio: this.currentSpeed / 45,
      laneBank,
      boostActive: this.boostActive,
      jumpY: this.playerJumpY,
      portalProgress: 1 - this.portalSpawnTimer / 1.45,
    });

    // Boost fire particle trail + glowing rail hyper-color
    if (this.boostActive) {
      this.boostTrailAccum += dt;
      if (this.boostTrailAccum > 0.045) {
        this.boostTrailAccum = 0;
        this.spawnBurst(worldX, worldY + 1.1, this.playerZ + 1.1, 0xf97316, 2, 3.2, 1.5, 0.95);
        this.spawnBurst(worldX, worldY + 0.9, this.playerZ + 1.3, 0x38bdf8, 1, 2.5, 1.0, 0.75);
      }
      _tempColor.setHSL((this.totalElapsed * 0.9) % 1, 1.0, 0.55);
      this.world.leftRailMat.emissive.copy(_tempColor);
      this.world.rightRailMat.emissive.copy(_tempColor);
      this.world.leftRailMat.emissiveIntensity = 2.6;
      this.world.rightRailMat.emissiveIntensity = 2.6;
    } else {
      this.world.leftRailMat.emissive.set(this.currentLevel.neonPrimary);
      this.world.rightRailMat.emissive.set(this.currentLevel.neonSecondary);
      this.world.leftRailMat.emissiveIntensity = 1.5;
      this.world.rightRailMat.emissiveIntensity = 1.5;
    }

    // Update AI Rivals in Competition Mode
    this.updateRivals(dt);

    // Update Collectibles & Magnetism
    const magnetR = robotCfg.modifiers.magnetRadius * (this.boostActive ? 1.45 : 1);
    for (const item of this.world.collectibles) {
      if (item.collected) continue;
      // Rotate 360° & hover bob
      item.mesh.rotation.y += dt * 3.0;
      const baseY = getTrackHeightY(item.z, this.currentLevel) + item.yOffset;
      item.mesh.position.y = baseY + Math.sin(this.totalElapsed * 4 + item.phase) * 0.24;

      const dz = Math.abs(item.z - this.playerZ);
      if (dz < 8) {
        const dx = item.mesh.position.x - worldX;
        const dy = item.mesh.position.y - (worldY + 1.1);
        const distSq = dx * dx + dy * dy + dz * dz;

        // Magnetic pull toward player
        if (distSq < magnetR * magnetR * 2.1 && item.kind !== 'speed_pad') {
          item.mesh.position.x = THREE.MathUtils.damp(item.mesh.position.x, worldX, 12, dt);
          item.mesh.position.y = THREE.MathUtils.damp(item.mesh.position.y, worldY + 1.2, 12, dt);
          item.mesh.position.z = THREE.MathUtils.damp(item.mesh.position.z, this.playerZ, 12, dt);
        }

        if (distSq < 2.9) {
          item.collected = true;
          item.mesh.visible = false;
          this.handleCollectible(item.kind, item.mesh.position);
        }
      }
    }

    // Update Obstacles & Collision / Dodge checks
    for (const obs of this.world.obstacles) {
      // Moving patrol obstacle oscillates smoothly across lanes
      if (obs.kind === 'moving' && !obs.hit) {
        const ox = getTrackCenterX(obs.z, this.currentLevel);
        const patrol = Math.sin(this.totalElapsed * obs.moveSpeed + obs.movePhase) * LANE_WIDTH;
        obs.mesh.position.x = ox + patrol;
        obs.mesh.rotation.y += dt * 3;
      }

      const dz = obs.z - this.playerZ; // negative when ahead, positive when passed
      if (Math.abs(dz) < 2.0 && !obs.hit) {
        const dx = Math.abs(obs.mesh.position.x - worldX);
        if (dx < 1.48) {
          if (obs.kind === 'energy_gate') {
            obs.hit = true;
            this.score += 60;
            this.boostMeter = Math.min(100, this.boostMeter + 18);
            this.miniSpeedTimer = 1.6;
            soundEngine.playStar();
            this.spawnBurst(worldX, worldY + 1.5, this.playerZ, 0x22c55e, 16, 8, 4, 1);
            this.callbacks.onCallout('GERBANG ENERGI! +60', '#22C55E');
          } else {
            const clearedByJump =
              (obs.kind === 'electric' || obs.kind === 'hole') && this.playerJumpY > 1.05;
            const clearedBySlide = obs.kind === 'laser' && this.isSliding;

            if (clearedByJump || clearedBySlide) {
              if (!obs.dodged) {
                obs.dodged = true;
                this.dodges++;
                this.score += 25;
                soundEngine.playDodge();
                this.spawnBurst(worldX, worldY + 1.2, this.playerZ, 0x38bdf8, 10, 6, 4, 0.8);
                this.callbacks.onCallout('HINDAR KEREN! +25', '#38BDF8');
              }
            } else if (this.boostActive) {
              // Boost shield smashes right through obstacles!
              obs.hit = true;
              obs.mesh.visible = false;
              this.score += 35;
              this.shakeIntensity = 0.2;
              soundEngine.playDodge();
              this.spawnBurst(obs.mesh.position.x, obs.mesh.position.y + 1.2, obs.z, 0xf97316, 18, 11, 8, 1.1);
              this.callbacks.onCallout('SHIELD SMASH! +35', '#F97316');
            } else if (this.invulnTimer <= 0) {
              // Collision!
              obs.hit = true;
              this.handleCrash(obs.mesh.position);
            }
          }
        }
      } else if (dz > 2.2 && dz < 4.5 && !obs.hit && !obs.dodged && obs.kind !== 'energy_gate') {
        // Near-miss dodge bonus when passing right beside an obstacle
        const dx = Math.abs(obs.mesh.position.x - worldX);
        if (dx < 3.6) {
          obs.dodged = true;
          this.dodges++;
          this.score += 15;
        }
      }
    }

    // Science Portal Trigger Check
    for (const portal of this.world.portals) {
      if (!portal.triggered && this.playerZ <= portal.z + 1.2) {
        portal.triggered = true;
        this.quizPaused = true;
        soundEngine.playPortal();
        soundEngine.stopMusic();
        soundEngine.stopEngineHum();
        this.spawnBurst(worldX, worldY + 2.0, this.playerZ, portal.isBoss ? 0xf97316 : 0x06b6d4, 24, 10, 3, 1.1);
        this.callbacks.onSciencePortal(portal.isBoss, this.currentLevel.id);
        this.emitHud();
        return;
      }
    }

    // Check Finish Line!
    if (this.playerZ <= this.world.finishZ) {
      this.finishRace(true);
      return;
    }

    // Update Sun Light target to follow player
    this.sunLight.position.set(worldX + 16, worldY + 28, this.playerZ + 18);
    this.sunLight.target.position.set(worldX, worldY, this.playerZ - 10);

    // Smooth dynamic Chase Camera with Boost FOV widening & Shake
    const targetFov = this.boostActive ? 78 : this.miniSpeedTimer > 0 ? 70 : 62;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 9, dt);
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;

    const camBack = this.boostActive ? 10.6 : 9.4;
    const camHeight = this.boostActive ? 4.4 : 4.8;
    _camPos.set(
      trackX + this.playerLaneOffsetX * 0.62 + sx,
      trackY + camHeight + this.playerJumpY * 0.32 + sy,
      this.playerZ + camBack
    );
    this.camera.position.lerp(_camPos, 1 - Math.exp(-9 * dt));

    const aheadZ = this.playerZ - 18;
    _camTarget.set(
      getTrackCenterX(aheadZ, this.currentLevel) + this.playerLaneOffsetX * 0.25,
      getTrackHeightY(aheadZ, this.currentLevel) + 1.9,
      aheadZ
    );
    this.camera.lookAt(_camTarget);
    // Subtle banking roll on camera during lane change
    this.camera.rotation.z = THREE.MathUtils.damp(this.camera.rotation.z, laneBank * 0.12, 8, dt);

    // Throttled HUD callback (~15 Hz for crisp, zero-jank React rendering)
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.065) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateRivals(dt: number): void {
    if (this.rivals.length === 0 || !this.world) return;
    for (const r of this.rivals) {
      // Rubber-banding so races feel competitive and exciting!
      const deltaZ = this.playerZ - r.z; // negative if player is ahead
      let speed = r.speedBase;
      if (deltaZ < -26) speed *= 1.18;
      else if (deltaZ > 28) speed *= 0.88;

      if (this.portalSpawnTimer <= 0) {
        r.z = Math.max(this.world.finishZ - 5, r.z - speed * dt);
      }

      r.nextLaneSwitch -= dt;
      if (r.nextLaneSwitch <= 0) {
        r.lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        r.nextLaneSwitch = 1.8 + Math.random() * 2.6;
      }

      r.laneX = THREE.MathUtils.damp(r.laneX, r.lane * LANE_WIDTH, 6, dt);
      const cx = getTrackCenterX(r.z, this.currentLevel);
      const cy = getTrackHeightY(r.z, this.currentLevel);
      r.rig.root.position.set(cx + r.laneX, cy, r.z);
      r.rig.updateAnimation(dt, this.totalElapsed + r.speedBase, 'run', {
        speedRatio: speed / 42,
        laneBank: 0,
        boostActive: false,
        jumpY: 0,
        portalProgress: 1,
      });
    }
  }

  private handleCollectible(kind: string, pos: THREE.Vector3): void {
    const cfg = ROBOT_MAP[this.currentRobotId];
    if (kind === 'coin') {
      this.coins++;
      this.score += 10;
      this.boostMeter = Math.min(100, this.boostMeter + 5 * cfg.modifiers.boostChargeMult);
      this.energyHealth = Math.min(100, this.energyHealth + 1.5);
      soundEngine.playCoin();
      this.spawnBurst(pos.x, pos.y, pos.z, 0xfacc15, 8, 6, 8, 0.7);
    } else if (kind === 'crystal') {
      this.crystals++;
      this.score += 50;
      this.boostMeter = Math.min(100, this.boostMeter + 26 * cfg.modifiers.boostChargeMult);
      this.energyHealth = Math.min(100, this.energyHealth + 6);
      soundEngine.playCrystal();
      this.spawnBurst(pos.x, pos.y, pos.z, 0xa855f7, 14, 8, 6, 0.95);
      this.callbacks.onCallout('POWER CRYSTAL! +50', '#A855F7');
    } else if (kind === 'star') {
      this.stars++;
      this.score += 30;
      this.boostMeter = Math.min(100, this.boostMeter + 16 * cfg.modifiers.boostChargeMult);
      soundEngine.playStar();
      this.spawnBurst(pos.x, pos.y, pos.z, 0x38bdf8, 14, 8, 5, 0.9);
      this.callbacks.onCallout('SCIENCE STAR! +30', '#38BDF8');
    } else if (kind === 'speed_pad') {
      this.score += 20;
      this.miniSpeedTimer = 2.0;
      soundEngine.playBoost();
      this.spawnBurst(pos.x, pos.y, pos.z, 0xf97316, 14, 9, 4, 0.95);
      this.callbacks.onCallout('SPEED BOOST! +20', '#F97316');
    }
  }

  private handleCrash(pos: THREE.Vector3): void {
    this.crashes++;
    this.hitStunTimer = 0.7;
    this.invulnTimer = 1.65;
    this.shakeIntensity = 0.65;
    this.currentSpeed *= 0.52;
    this.energyHealth = Math.max(0, this.energyHealth - 22);
    soundEngine.playCrash();
    this.spawnBurst(pos.x, pos.y + 1.2, pos.z, 0xef4444, 22, 11, 12, 1.0);
    this.callbacks.onCallout('BENTURAN! ENERGI -22%', '#EF4444');

    if (this.energyHealth <= 0) {
      this.finishRace(false, 'Energi robot habis akibat terlalu banyak benturan!');
    }
    this.emitHud();
  }

  private finishRace(victory: boolean, defeatReason?: string): void {
    this.raceOver = true;
    this.raceVictory = victory;
    this.boostActive = false;
    soundEngine.setBoostMode(false);
    soundEngine.stopMusic();
    soundEngine.stopEngineHum();

    if (victory) {
      soundEngine.playVictory();
    } else {
      soundEngine.playDefeat();
    }

    const snap = this.buildSnapshot();
    this.callbacks.onHudUpdate(snap);
    this.callbacks.onRaceFinish({
      victory,
      defeatReason,
      snapshot: snap,
    });
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.y += p.spin * dt;
      const alpha = 1 - p.life / p.maxLife;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
    }
  }

  private computeRacePosition(): number {
    if (this.currentGameMode !== 'competition' || this.rivals.length === 0) return 1;
    let rank = 1;
    for (const r of this.rivals) {
      if (r.z < this.playerZ) rank++;
    }
    return rank;
  }

  private buildSnapshot(): HudSnapshot {
    const progress = Math.min(1, Math.max(0, -this.playerZ / this.currentLevel.length));
    const bossApproaching = progress > 0.74 && progress < 0.86;
    return {
      score: Math.round(this.score),
      coins: this.coins,
      crystals: this.crystals,
      stars: this.stars,
      energyHealth: Math.round(this.energyHealth),
      boostMeter: Math.round(this.boostMeter),
      boostActive: this.boostActive,
      boostTimeLeft: Number(this.boostTimeLeft.toFixed(1)),
      speedKmh: Math.round(this.currentSpeed * 6.4),
      progress,
      elapsedTime: Number(this.elapsedTime.toFixed(1)),
      crashes: this.crashes,
      dodges: this.dodges,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      position: this.computeRacePosition(),
      totalRacers: this.currentGameMode === 'competition' ? 4 : 1,
      bossApproaching,
      portalOpening: this.portalSpawnTimer > 0.1,
      boostCount: this.boostCount,
    };
  }

  private emitHud(): void {
    this.callbacks.onHudUpdate(this.buildSnapshot());
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    soundEngine.stopMusic();
    soundEngine.stopEngineHum();
    this.cleanupRace();
    if (this.showcaseRobot) this.showcaseRobot.dispose();
    if (this.envTex) this.envTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
