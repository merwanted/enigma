import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import modelMap from '../data/modelMap.json';

const CAMERA_PRESETS = {
  overview:  { position: [-0.44, 0.34, 0.32], target: [0.015, 0.135, 0.0] },
  plugboard: { position: [-0.36, 0.11, 0.11], target: [-0.14, 0.055, 0.0] },
  keyboard:  { position: [-0.28, 0.25, 0.07], target: [-0.075, 0.115, 0.0] },
  rotors:    { position: [-0.06, 0.26, 0.03], target: [0.085, 0.126, -0.026] },
  lampboard: { position: [-0.16, 0.29, 0.02], target: [0.01, 0.122, 0.003] },
  simulator: { position: [-0.38, 0.36, 0.19], target: [0.015, 0.135, 0.0] },
};

function makeRotorLetterTexture(letter = 'A') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#171411';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 116, 116);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 82px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

export class EnigmaScene3D {
  constructor(container) {
    this.container = container;
    this.keys = {};
    this.lamps = {};
    this.rotorWheels = [];
    this.rotorBadges = [];
    this.currentRotorLetters = ['A', 'A', 'A'];
    this.highlightNodes = { plugboard: [], rotors: [], lampboard: [] };
    this.highlightedMaterials = [];

    this.keyAnims = new Map();
    this.rotorAnims = [0, 0, 0];
    this.activeLampChar = null;
    this.lampTimer = null;
    this.isLoaded = false;
    this.isVisible = true;
    this.currentDock = 'hero';

    this.camAnim = null;
    this.pointerDownPos = null;
    this.userInteracting = false;
    this.resumeAutoRotateAt = 0;
    this.heroDemoElapsed = 0;
    this.heroDemoIdx = 0;

    this.initEngine();
    this.loadModel();
    this.bindEvents();
    this.animate = this.animate.bind(this);
    this.clock = new THREE.Clock();
    requestAnimationFrame(this.animate);
  }

  initEngine() {
    const w = this.container.clientWidth || 560;
    const h = this.container.clientHeight || 390;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.02, 10);
    this.camera.position.set(...CAMERA_PRESETS.overview.position);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(w, h, false);
    this.lastW = w;
    this.lastH = h;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.querySelectorAll('canvas').forEach((c) => c.remove());
    this.container.appendChild(this.renderer.domElement);

    // Studio metallic reflections without external HDRI fetch
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.65;
    pmrem.dispose();

    // Warm Bletchley Park desk lamp + cool rim light
    const warmKey = new THREE.SpotLight(0xffcf87, 3.2, 3.0, Math.PI / 3, 0.45, 1.2);
    warmKey.position.set(-0.35, 0.75, 0.28);
    this.scene.add(warmKey);

    const coolRim = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    coolRim.position.set(0.45, 0.5, -0.4);
    this.scene.add(coolRim);

    const frontFill = new THREE.PointLight(0xf59e0b, 0.55, 1.2);
    frontFill.position.set(-0.38, 0.08, 0.0);
    this.scene.add(frontFill);

    // Dynamic bulb point light & subtle halo for active lampboard output
    this.bulbLight = new THREE.PointLight(0xffb703, 0, 0.16, 1.6);
    this.scene.add(this.bulbLight);

    const haloGeo = new THREE.RingGeometry(0.0065, 0.0105, 24);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.lampHalo = new THREE.Mesh(haloGeo, haloMat);
    this.scene.add(this.lampHalo);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...CAMERA_PRESETS.overview.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enableZoom = false; // Enabled in Focus Mode or Ctrl+Wheel so page scrolling never snags
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = -1.15; // Negative theta speed rotates model's front face slowly to the right
    this.controls.minDistance = 0.14;
    this.controls.maxDistance = 0.95;
    this.controls.maxPolarAngle = Math.PI * 0.52;
    this.controls.addEventListener('start', () => {
      this.userInteracting = true;
      this.camAnim = null;
      this.controls.autoRotate = false;
    });
    this.controls.addEventListener('end', () => {
      this.userInteracting = false;
      // Resume slow rightward auto-rotation 2 seconds after user releases pointer
      this.resumeAutoRotateAt = performance.now() + 2000;
    });
    this.controls.update();

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
  }

  loadModel() {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const modelUrl = `${import.meta.env.BASE_URL}models/enigma_opt.glb`;
    const loaderTextEl = document.querySelector('#stageLoader [data-i18n="stageLoading"]');
    const baseLoadingText = loaderTextEl?.textContent || '';

    loader.load(
      modelUrl,
      (gltf) => {
        this.modelRoot = gltf.scene;
        this.scene.add(this.modelRoot);

        this.indexNamedParts();
        this.createRotorWindowBadges();

        this.isLoaded = true;
        document.getElementById('stageLoader')?.classList.add('hidden');
      },
      (xhr) => {
        if (loaderTextEl && xhr.total > 0) {
          const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
          const prefix = document.documentElement.lang === 'en' ? 'Loading 3D Enigma...' : '3D Enigma Yükleniyor...';
          loaderTextEl.textContent = `${baseLoadingText ? prefix : prefix} %${pct}`;
        }
      },
      (err) => {
        console.error('Failed to load 3D Enigma model:', err);
        const loaderEl = document.getElementById('stageLoader');
        if (loaderEl) loaderEl.textContent = '3D model yüklenemedi / Failed to load 3D model';
      }
    );
  }

  indexNamedParts() {
    this.interactiveKeyMeshes = [];
    this.litLampMaterial = null;
    this.highlightMaterial = null;

    this.modelRoot.traverse((obj) => {
      if (!obj.name) return;

      if (obj.name.startsWith('key_') && obj.isMesh) {
        const ch = obj.name.slice(4);
        obj.userData.keyChar = ch;
        obj.userData.baseZ = obj.position.z;
        this.keys[ch] = obj;
        this.interactiveKeyMeshes.push(obj);
      } else if (obj.name.startsWith('lamp_') && obj.isMesh) {
        const ch = obj.name.slice(5);
        obj.userData.origMat = obj.material;
        if (!this.litLampMaterial) {
          this.litLampMaterial = obj.material.clone();
          this.litLampMaterial.emissive.setHex(0xffa600);
          this.litLampMaterial.emissiveIntensity = 2.6;
        }
        this.lamps[ch] = obj;
        this.highlightNodes.lampboard.push(obj);
      } else if (obj.name.startsWith('rotor_wheel_') && obj.isMesh) {
        const idx = Number(obj.name.slice(12)) - 1;
        obj.userData.origMat = obj.material;
        obj.userData.baseRotY = obj.rotation.y;
        obj.userData.basePosX = obj.position.x;
        this.rotorWheels[idx] = obj;
        this.highlightNodes.rotors.push(obj);
      } else if (obj.name === 'rotor_window_frames') {
        obj.traverse((c) => {
          if (c.isMesh) {
            c.userData.origMat = c.material;
            this.highlightNodes.rotors.push(c);
          }
        });
      } else if (
        obj.name === 'plugboard_sockets' ||
        obj.name === 'plugboard_cables' ||
        obj.name === 'plugboard_labels'
      ) {
        obj.traverse((c) => {
          if (c.isMesh) {
            c.userData.origMat = c.material;
            if (!this.highlightMaterial) {
              this.highlightMaterial = c.material.clone();
              this.highlightMaterial.side = THREE.DoubleSide;
              this.highlightMaterial.emissive.setHex(0xf59e0b);
              this.highlightMaterial.emissiveIntensity = 0.42;
            }
            this.highlightNodes.plugboard.push(c);
          }
        });
      }
    });
  }

  createRotorWindowBadges() {
    ['rotor_drum_1', 'rotor_drum_2', 'rotor_drum_3'].forEach((drumKey, idx) => {
      const info = modelMap.rotorDrums[drumKey];
      if (!info) return;
      const initChar = this.currentRotorLetters[idx] || 'A';
      const badge = makeRotorLetterTexture(initChar);
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.0095, 0.0095),
        new THREE.MeshBasicMaterial({ map: badge.tex })
      );
      // Place right above the drum surface, beneath the glass window, facing upward/front
      plane.position.set(info.center[0], info.max[1] + 0.0006, info.center[2]);
      plane.rotation.x = -Math.PI / 2;
      plane.rotation.z = -Math.PI / 2;
      this.scene.add(plane);
      this.rotorBadges[idx] = { ...badge, mesh: plane, currentChar: initChar };
    });
  }

  setRotorLetters(letters = ['A', 'A', 'A']) {
    this.currentRotorLetters = [...letters];
    letters.forEach((ch, idx) => {
      const b = this.rotorBadges[idx];
      if (b && b.currentChar !== ch) {
        b.currentChar = ch;
        const { ctx, tex } = b;
        ctx.fillStyle = '#171411';
        ctx.fillRect(10, 10, 108, 108);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(ch, 64, 68);
        tex.needsUpdate = true;
      }
    });
    const r1 = document.getElementById('hudR1');
    const r2 = document.getElementById('hudR2');
    const r3 = document.getElementById('hudR3');
    if (r1) r1.textContent = letters[0];
    if (r2) r2.textContent = letters[1];
    if (r3) r3.textContent = letters[2];
  }

  triggerKeyStep({ input, output, steppedRotors = [false, false, true], positionsAfter }) {
    if (positionsAfter) this.setRotorLetters(positionsAfter);

    // Depress 3D key (-4.5mm in local Z maps to -4.5mm in world Y)
    if (input && this.keys[input]) {
      this.keyAnims.set(input, 1.0);
    }

    // Trigger ratchet tooth step pulse on whichever rotors stepped
    steppedRotors.forEach((didStep, idx) => {
      if (didStep) this.rotorAnims[idx] = 1.0;
    });

    // Light 3D output lamp
    if (output) this.lightLamp(output, 950);
  }

  lightLamp(ch, durationMs = 900) {
    this.clearActiveLamp();
    const mesh = this.lamps[ch];
    const info = modelMap.lamps[`lamp_${ch}`];
    if (!mesh || !info) return;

    this.activeLampChar = ch;
    if (this.litLampMaterial) mesh.material = this.litLampMaterial;

    this.bulbLight.position.set(info.center[0], info.center[1] + 0.012, info.center[2]);
    this.bulbLight.intensity = 0.55;

    this.lampHalo.position.set(info.center[0], info.max[1] + 0.0008, info.center[2]);
    this.lampHalo.material.opacity = 0.9;

    if (durationMs > 0) {
      clearTimeout(this.lampTimer);
      this.lampTimer = setTimeout(() => this.clearActiveLamp(), durationMs);
    }
  }

  clearActiveLamp() {
    if (this.activeLampChar && this.lamps[this.activeLampChar]) {
      const m = this.lamps[this.activeLampChar];
      if (m.userData.origMat) m.material = m.userData.origMat;
    }
    this.activeLampChar = null;
    this.bulbLight.intensity = 0;
    this.lampHalo.material.opacity = 0;
  }

  clearHighlights() {
    this.highlightedMaterials.forEach((mesh) => {
      if (mesh.userData?.origMat) mesh.material = mesh.userData.origMat;
    });
    this.highlightedMaterials = [];
  }

  focusPart(presetName = 'overview', withHighlight = true) {
    const preset = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.overview;
    this.camAnim = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...preset.position),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...preset.target),
      progress: 0,
    };

    this.clearHighlights();
    if (!withHighlight || !this.isLoaded) return;

    if (presetName === 'lampboard') {
      this.lightLamp('E', 1400);
      return;
    }

    const group = this.highlightNodes[presetName] || [];
    if (this.highlightMaterial) {
      this.highlightMaterial.emissive.setHex(presetName === 'plugboard' ? 0xd97706 : 0xf59e0b);
      group.forEach((mesh) => {
        mesh.material = this.highlightMaterial;
        this.highlightedMaterials.push(mesh);
      });
    }
  }

  dockTo(slotId, modeName) {
    if (this.currentDock === modeName) return;
    const slot = document.getElementById(slotId);
    if (!slot) return;
    this.currentDock = modeName;
    this.isVisible = true;

    if (modeName === 'hero') {
      slot.prepend(this.container);
      this.resumeAutoRotateAt = 0;
      this.focusPart('overview', false);
    } else {
      this.controls.autoRotate = false;
      this.clearActiveLamp();
      slot.appendChild(this.container);
      if (modeName === 'sim') {
        this.focusPart('simulator', false);
      }
    }
    this.resize();
  }

  resize() {
    const w = Math.round(this.container.clientWidth);
    const h = Math.round(this.container.clientHeight);
    if (!w || !h || (w === this.lastW && h === this.lastH)) return;
    this.lastW = w;
    this.lastH = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  bindEvents() {
    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        this.resize();
      });
    });
    ro.observe(this.container);

    if ('IntersectionObserver' in window) {
      const visObserver = new IntersectionObserver(
        (entries) => {
          this.isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.01 }
      );
      visObserver.observe(this.container);
    }

    // Click-to-press 3D keys without interfering with OrbitControls drag
    const dom = this.renderer.domElement;
    dom.addEventListener(
      'wheel',
      (e) => {
        this.controls.enableZoom =
          e.ctrlKey || e.metaKey || document.body.classList.contains('focus-mode');
      },
      { passive: true, capture: true }
    );

    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointerup', (e) => {
      if (!this.pointerDownPos || !this.isLoaded) return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.pointerDownPos = null;
      if (dist > 5) return;

      // User manual 3D key clicking is disabled in Hero (Hero runs autonomous demo only)
      if (this.currentDock !== 'sim') return;

      const rect = dom.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveKeyMeshes, false);
      if (hits.length > 0) {
        const ch = hits[0].object.userData.keyChar;
        if (ch) {
          window.dispatchEvent(new CustomEvent('enigma:3dkeypress', { detail: { char: ch } }));
        }
      }
    });
  }

  animate() {
    requestAnimationFrame(this.animate);
    if (document.hidden || !this.isVisible) {
      this.clock.getDelta();
      return;
    }
    const dt = Math.min(this.clock.getDelta(), 0.05);

    // Smooth camera preset glide
    if (this.camAnim) {
      this.controls.autoRotate = false;
      this.camAnim.progress = Math.min(1, this.camAnim.progress + dt * 2.3);
      const t = 1 - Math.pow(1 - this.camAnim.progress, 3);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, t);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, t);
      if (this.camAnim.progress >= 1) this.camAnim = null;
    } else if (this.isLoaded && this.currentDock === 'hero') {
      // Enable slow rightward turntable rotation when idle (2s after user releases drag)
      const shouldRotate = !this.userInteracting && performance.now() >= this.resumeAutoRotateAt;
      this.controls.autoRotate = shouldRotate;

      // Autonomous key press, rotor step & lamp illumination in Hero showcase
      this.heroDemoElapsed += dt;
      if (this.heroDemoElapsed >= 1.15) {
        this.heroDemoElapsed = 0;
        const pairs = [
          ['E', 'Q'], ['N', 'W'], ['I', 'R'], ['G', 'T'],
          ['M', 'Z'], ['A', 'U'], ['S', 'K'], ['H', 'O'],
        ];
        const [k, l] = pairs[this.heroDemoIdx % pairs.length];
        this.heroDemoIdx++;
        if (this.keys[k]) this.keyAnims.set(k, 1.0);
        this.rotorAnims[2] = 1.0;
        if (this.heroDemoIdx % 4 === 0) this.rotorAnims[1] = 1.0;
        this.lightLamp(l, 780);
      }
    } else {
      this.controls.autoRotate = false;
    }

    // Key press-and-release spring animation
    for (const [ch, val] of this.keyAnims.entries()) {
      const next = Math.max(0, val - dt * 5.5);
      const mesh = this.keys[ch];
      if (mesh) {
        const curve = Math.sin(next * Math.PI);
        mesh.position.z = mesh.userData.baseZ - curve * 0.0045;
      }
      if (next <= 0) this.keyAnims.delete(ch);
      else this.keyAnims.set(ch, next);
    }

    // Rotor wheel ratchet tooth step animation (local X shift simulates one gear tooth advance)
    for (let i = 0; i < 3; i++) {
      if (this.rotorAnims[i] > 0 && this.rotorWheels[i]) {
        this.rotorAnims[i] = Math.max(0, this.rotorAnims[i] - dt * 4.8);
        const w = this.rotorWheels[i];
        const pulse = Math.sin(this.rotorAnims[i] * Math.PI);
        w.position.x = w.userData.basePosX + pulse * 0.0022;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
