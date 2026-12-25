// The 3D friend of the Kids corner: Noor, a golden crescent, and a little star that floats beside it.
// Built from plain shapes in three.js (no model files), lit with a soft studio environment so the gold shines.
// Loaded only on the Kids pages (see Mascot.jsx).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GOLD = 0xd99a1e;
const INK = 0x2a1c10;

function crescentShape() {
  // Big circle (radius 1) with a smaller circle cut out of it; the horns point right and end in a small round tip
  const R = 1; const c = 0.5; const r = 0.8;
  const x = (R * R - r * r + c * c) / (2 * c);
  const y = Math.sqrt(R * R - x * x);
  const outer = Math.atan2(y, x);
  const inner = Math.atan2(y, x - c);
  const cut = 0.1; // how far back from the sharp point each arc stops
  const oa = outer + cut; const ia = inner + cut * 1.25;
  const tipTop = new THREE.Vector2(x, y); const tipBottom = new THREE.Vector2(x, -y);
  const s = new THREE.Shape();
  s.absarc(0, 0, R, oa, Math.PI * 2 - oa, false);
  // round the lower tip: from the end of the outer arc to the start of the inner arc, bulging towards the sharp point
  s.quadraticCurveTo(tipBottom.x, tipBottom.y, c + r * Math.cos(Math.PI * 2 - ia), r * Math.sin(Math.PI * 2 - ia));
  s.absarc(c, 0, r, Math.PI * 2 - ia, ia, true);
  s.quadraticCurveTo(tipTop.x, tipTop.y, Math.cos(oa), Math.sin(oa));
  return s;
}

function starShape(points = 8, outer = 1, inner = 0.62) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const px = Math.cos(a) * rad; const py = Math.sin(a) * rad;
    if (i === 0) s.moveTo(px, py); else s.lineTo(px, py);
  }
  s.closePath();
  return s;
}

function solid(shape, depth, bevel, material) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 10, curveSegments: 96 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, material);
}

function face(scale, z) {
  const g = new THREE.Group();
  const dark = new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.25, clearcoat: 1 });
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pink = new THREE.MeshStandardMaterial({ color: 0xf08a7a, roughness: 0.8, transparent: true, opacity: 0.75 });
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 32, 24), dark);
    ball.scale.set(1, 1.2, 0.7);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.026 * scale, 16, 12), white);
    shine.position.set(0.026 * scale, 0.04 * scale, 0.05 * scale);
    eye.add(ball, shine);
    eye.position.set(sx * 0.2 * scale, 0, z + 0.025 * scale);
    g.add(eye); eyes.push(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 24, 16), pink);
    cheek.scale.set(1.25, 0.8, 0.3);
    cheek.position.set(sx * 0.31 * scale, -0.13 * scale, z - 0.005);
    g.add(cheek);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1 * scale, 0.017 * scale, 12, 40, Math.PI * 0.75), dark);
  smile.rotation.z = Math.PI + (Math.PI - Math.PI * 0.75) / 2;
  smile.position.set(0, -0.06 * scale, z);
  g.add(smile);
  return { group: g, eyes, smile };
}

export function createMascot(canvas, { reduceMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.1, 6.2);

  const key = new THREE.DirectionalLight(0xfff1d6, 2.2); key.position.set(2.5, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd0ff, 1.1); rim.position.set(-3, 1, -2); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb59a6a, 0.6));

  const gold = new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 0.85, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 0.85 });

  // Noor the crescent. The geometry is turned so the horns point up and the thick part is the "face".
  const noor = new THREE.Group();
  const body = solid(crescentShape(), 0.36, 0.07, gold);
  body.rotation.z = Math.PI / 2;
  noor.add(body);
  const f = face(1.15, 0.36 / 2 + 0.07 + 0.004);
  f.group.position.set(0, -0.56, 0);
  noor.add(f.group);
  noor.position.set(-0.3, -0.05, 0);
  noor.rotation.z = 0.12;

  // The star friend
  const friend = new THREE.Group();
  friend.add(solid(starShape(), 0.2, 0.06, gold));
  const f2 = face(0.62, 0.2 / 2 + 0.06 + 0.004);
  f2.group.position.set(0, -0.02, 0);
  friend.add(f2.group);
  friend.scale.setScalar(0.46);
  friend.position.set(1.12, 0.72, 0.3);

  const world = new THREE.Group();
  world.add(noor, friend);
  scene.add(world);

  // a soft round shadow on the ground, cheaper than real shadow maps
  const sh = document.createElement('canvas'); sh.width = sh.height = 64;
  const sc = sh.getContext('2d');
  const grad = sc.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0,0,0,.42)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  sc.fillStyle = grad; sc.fillRect(0, 0, 64, 64);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -1.45, 0);
  scene.add(shadow);

  // ---- motion
  const state = { look: { x: 0, y: 0 }, anim: null, blinkAt: 2, blink: 0 };
  let raf = 0; let last = performance.now(); let t0 = last; let running = false; let disposed = false;

  function pose(time, dt) {
    const t = (time - t0) / 1000;
    const idle = reduceMotion ? 0 : 1;
    let jump = 0; let spin = 0; let wobble = 0; let happy = 0;
    if (state.anim) {
      const a = state.anim; a.t += dt;
      const p = Math.min(1, a.t / a.dur);
      if (a.kind === 'cheer') { jump = Math.sin(p * Math.PI) * 0.55; spin = (1 - Math.pow(1 - p, 3)) * Math.PI * 2; happy = Math.sin(p * Math.PI); }
      else { wobble = Math.sin(p * Math.PI * 5) * (1 - p) * 0.22; }
      if (p >= 1) state.anim = null;
    }
    const bob = Math.sin(t * 1.8) * 0.06 * idle;
    noor.position.y = -0.05 + bob + jump;
    noor.rotation.y = spin + state.look.x * 0.45;
    noor.rotation.x = -state.look.y * 0.25;
    noor.rotation.z = 0.12 + wobble + Math.sin(t * 1.2) * 0.03 * idle;
    friend.position.y = 0.75 + Math.sin(t * 2.2 + 1) * 0.09 * idle + jump * 0.6;
    friend.rotation.y = Math.sin(t * 0.9) * 0.5 * idle + spin * 0.5;
    friend.rotation.z = Math.sin(t * 1.4) * 0.12 * idle;
    shadow.scale.setScalar(1 - (bob + jump) * 0.5);
    shadow.material.opacity = 1 - jump * 0.6;

    // blinking, and happy eyes (squeezed) while cheering
    state.blinkAt -= dt;
    if (state.blinkAt <= 0 && !reduceMotion) { state.blink = 0.12; state.blinkAt = 2.5 + Math.random() * 3; }
    state.blink = Math.max(0, state.blink - dt);
    const lid = state.blink > 0 ? 0.1 : 1 - happy * 0.65;
    for (const e of [...f.eyes, ...f2.eyes]) e.scale.y = lid;
  }

  function frame(now) {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pose(now, dt);
    renderer.render(scene, camera);
    if (running && (!reduceMotion || state.anim)) raf = requestAnimationFrame(frame); else raf = 0;
  }
  const kick = () => { if (!raf && !disposed) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 1 ? 6.2 / Math.max(0.7, w / h) : 6.2;
      camera.updateProjectionMatrix();
      kick();
    },
    play(kind) { state.anim = { kind, t: 0, dur: kind === 'cheer' ? 0.95 : 0.7 }; kick(); },
    look(x, y) { state.look.x = x; state.look.y = y; if (reduceMotion) kick(); },
    start() { running = true; kick(); },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    dispose() {
      disposed = true; running = false; if (raf) cancelAnimationFrame(raf);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const m = o.material; if (m) { (Array.isArray(m) ? m : [m]).forEach((x) => { x.map?.dispose(); x.dispose(); }); }
      });
      envTex.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
