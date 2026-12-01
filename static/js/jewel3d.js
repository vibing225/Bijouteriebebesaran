/* ==========================================================
   Bébé Saran — Bijoux en 3D temps réel (Three.js)
   - Héros cinématique (bague solitaire, poussière d'or, parallaxe)
   - Visionneuse 360° sur la fiche produit
   - Pièce signature en rotation
   - Rendus 3D studio pour toutes les vignettes (cartes, catégories…)
   Si WebGL est indisponible, les illustrations SVG restent en place.
   ========================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V3(0, 1, 0);
const FRONT = V3(0, 0, 1);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);

/* ---------------- Matériaux ---------------- */
const METAL_HEX = { yellow: 0xf4c867, white: 0xe3e4e8, rose: 0xefb49c };
const metalCache = new Map();
function metalMaterial(metal = 'yellow', carat = 18) {
  const key = `${metal}|${carat}`;
  if (metalCache.has(key)) return metalCache.get(key);
  const color = new THREE.Color(METAL_HEX[metal] || METAL_HEX.yellow);
  // Plus le titre est élevé, plus l'or est chaud et saturé
  if (metal === 'yellow') color.lerp(new THREE.Color(0xf2a634), clamp((carat - 18) / 6, 0, 1) * 0.4);
  const mat = new THREE.MeshPhysicalMaterial({
    color, metalness: 1, roughness: 0.13,
    clearcoat: 0.6, clearcoatRoughness: 0.05, envMapIntensity: 1.35,
  });
  metalCache.set(key, mat);
  return mat;
}

let _diamond;
function diamondMaterial() {
  // Facettes nettes + lumière restituée par la pierre (émissif) + irisation pour le « feu ».
  // Pas de passe de transmission : bien plus léger sur mobile.
  return _diamond ||= new THREE.MeshPhysicalMaterial({
    color: 0xf4f7ff, metalness: 0, roughness: 0, ior: 2.42, specularIntensity: 1,
    emissive: 0xb9c3d6, emissiveIntensity: 0.3, envMapIntensity: 3,
    iridescence: 0.85, iridescenceIOR: 2.2, iridescenceThicknessRange: [150, 480],
    clearcoat: 1, clearcoatRoughness: 0,
    flatShading: true,
  });
}

/* ---------------- Géométries ---------------- */
let _brilliant;
function brilliantGeo() {
  // Profil d'une taille brillant : table 57 %, couronne, rondiste, pavillon 43 %
  if (_brilliant) return _brilliant;
  const prof = [[0.001, -0.86], [1, -0.03], [1, 0.03], [0.82, 0.2], [0.57, 0.34], [0.001, 0.34]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  _brilliant = new THREE.LatheGeometry(prof, 16);
  return _brilliant;
}
const sphereGeo = new THREE.SphereGeometry(1, 16, 12);

function gem(size, facing = UP) {
  const m = new THREE.Mesh(brilliantGeo(), diamondMaterial());
  m.scale.setScalar(size);
  m.quaternion.setFromUnitVectors(UP, facing.clone().normalize());
  m.userData.gem = true;
  return m;
}

// Plusieurs petits diamants (pavé) en une seule instance GPU
function pave(items) {
  const mesh = new THREE.InstancedMesh(brilliantGeo(), diamondMaterial(), items.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  items.forEach((it, i) => {
    q.setFromUnitVectors(UP, it.n.clone().normalize());
    s.setScalar(it.s);
    mesh.setMatrixAt(i, m.compose(it.p, q, s));
  });
  mesh.userData.gem = true;
  return mesh;
}

function rod(a, b, r, mat) {
  const d = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  return m;
}

function ball(p, r, mat) {
  const m = new THREE.Mesh(sphereGeo, mat);
  m.position.copy(p); m.scale.setScalar(r);
  return m;
}

// Anneau plat (comfort fit) : tore écrasé dans un sous-groupe pour ne pas déformer les pierres
function band(R, tube, width, mat) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 48, 240), mat);
  m.scale.z = width;
  return m;
}

// Diamond central entouré d'un halo de petites pierres, face caméra
function halo(mm, center, r) {
  const g = new THREE.Group();
  g.position.copy(center);
  g.add(gem(r, FRONT));
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, r * 0.07, 12, 64), mm);
  g.add(bezel);
  const n = 14, items = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    items.push({ p: V3(Math.cos(a) * r * 1.36, Math.sin(a) * r * 1.36, -0.01), n: FRONT, s: r * 0.24 });
  }
  g.add(pave(items));
  const outer = new THREE.Mesh(new THREE.TorusGeometry(r * 1.66, r * 0.06, 12, 80), mm);
  g.add(outer);
  return g;
}

/* ---------------- Bijoux ---------------- */
function buildRing(mm) {
  const g = new THREE.Group();
  g.add(band(1, 0.075, 1.7, mm));

  // Épaulements pavés
  const items = [];
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const a = Math.PI / 2 + side * (0.34 + i * 0.105);
    const n = V3(Math.cos(a), Math.sin(a), 0);
    items.push({ p: n.clone().multiplyScalar(1.066), n, s: 0.046 - i * 0.002 });
  }
  g.add(pave(items));

  // Tête solitaire : panier + 6 griffes
  const top = 1.07, girdle = top + 0.36, R = 0.3;
  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 16, 48), mm);
  seat.rotation.x = Math.PI / 2; seat.position.y = top + 0.1;
  g.add(seat);
  const stone = gem(R); stone.position.y = girdle;
  g.add(stone);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const c = Math.cos(a), s = Math.sin(a);
    const A = V3(c * 0.11, top - 0.01, s * 0.11), B = V3(c * 0.305, girdle + 0.075, s * 0.305);
    g.add(rod(A, B, 0.019, mm), ball(B, 0.027, mm));
  }
  return g;
}

function buildBands(mm, metal) {
  const other = metalMaterial(metal === 'white' ? 'yellow' : 'white', 18);
  const g = new THREE.Group();
  // Les deux plans contiennent l'axe X : les alliances sont entrelacées
  const a = new THREE.Group();
  a.position.x = -0.42; a.rotation.x = -0.3;
  a.add(band(0.85, 0.07, 1.6, mm));
  const b = new THREE.Group();
  b.position.x = 0.38; b.rotation.x = 1.15;
  b.add(band(0.75, 0.058, 1.5, other));
  const items = [];
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) * Math.PI * 2;
    const n = V3(Math.cos(t), Math.sin(t), 0);
    items.push({ p: n.clone().multiplyScalar(0.8), n, s: 0.045 });
  }
  b.add(pave(items));
  g.add(a, b);
  return g;
}

function chain(mm, curve, step = 0.052) {
  const len = curve.getLength(), n = Math.floor(len / step);
  const links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.03, 0.009, 8, 20), mm, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), twist = new THREE.Quaternion();
  const X = V3(1, 0, 0), scale = V3(1.5, 1, 1);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    q.setFromUnitVectors(X, curve.getTangentAt(t));
    twist.setFromAxisAngle(X, (i % 2) * Math.PI / 2);
    q.multiply(twist);
    links.setMatrixAt(i, m.compose(curve.getPointAt(t), q, scale));
  }
  return links;
}

function buildNecklace(mm) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    V3(-1.25, 1.5, -0.5), V3(-1.15, 0.6, -0.1), V3(-0.72, -0.22, 0.15),
    V3(0, -0.6, 0.25),
    V3(0.72, -0.22, 0.15), V3(1.15, 0.6, -0.1), V3(1.25, 1.5, -0.5),
  ]);
  g.add(chain(mm, curve));
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 12, 32), mm);
  bail.position.set(0, -0.66, 0.25); bail.rotation.y = Math.PI / 2;
  g.add(bail);
  g.add(halo(mm, V3(0, -0.98, 0.27), 0.19));
  return g;
}

function buildEarring(mm) {
  const g = new THREE.Group();
  const stud = gem(0.09, FRONT); g.add(stud);
  const bez = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.012, 10, 40), mm); g.add(bez);
  g.add(rod(V3(0, -0.09, 0), V3(0, -0.5, 0), 0.011, mm));
  g.add(ball(V3(0, -0.3, 0), 0.03, mm));
  g.add(halo(mm, V3(0, -0.76, 0), 0.15));
  return g;
}

function buildEarrings(mm) {
  const g = new THREE.Group();
  const l = buildEarring(mm); l.position.x = -0.5; l.rotation.y = 0.35;
  const r = buildEarring(mm); r.position.set(0.5, -0.08, 0); r.rotation.y = -0.35;
  g.add(l, r);
  return g;
}

function buildBracelet(mm) {
  const g = new THREE.Group();
  g.add(band(1, 0.06, 2.3, mm));
  const items = [];
  for (const z of [-0.055, 0.055]) for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2 + (z > 0 ? Math.PI / 44 : 0);
    const n = V3(Math.cos(a), Math.sin(a), 0);
    items.push({ p: V3(n.x * 1.05, n.y * 1.05, z), n, s: 0.034 });
  }
  g.add(pave(items));
  g.rotation.x = -1.05;
  return g;
}

function buildSet(mm) {
  const g = new THREE.Group();
  g.add(buildNecklace(mm));
  for (const s of [-1, 1]) {
    const e = buildEarring(mm);
    e.scale.setScalar(0.75); e.position.set(s * 1.75, 0.55, -0.2); e.rotation.y = -s * 0.4;
    g.add(e);
  }
  return g;
}

const BUILDERS = {
  ring: buildRing, bands: buildBands, necklace: buildNecklace,
  earrings: buildEarrings, bracelet: buildBracelet, set: buildSet,
};
// Orientation « 3/4 » flatteuse pour chaque type de pièce
const POSES = {
  ring: [0.14, -0.55], bands: [0.15, 0.35], necklace: [0.12, 0],
  earrings: [0.05, 0.2], bracelet: [0.1, 0.25], set: [0.08, 0],
};

function buildJewel(art, metal, carat) {
  const mm = metalMaterial(metal, +carat || 18);
  const inner = (BUILDERS[art] || buildRing)(mm, metal);
  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  inner.position.sub(center);
  const norm = new THREE.Group();
  norm.add(inner);
  norm.scale.setScalar(2.2 / Math.max(size.x, size.y, size.z));
  const root = new THREE.Group();
  root.add(norm);
  root.userData.pose = POSES[art] || [0.1, 0];
  root.updateMatrixWorld(true);
  root.userData.glintPoints = glintPoints(root);
  return root;
}

// Positions des tables de diamants (repère du bijou) pour placer les éclats
function glintPoints(root) {
  const pts = [], tip = V3(0, 0.36, 0), m = new THREE.Matrix4();
  root.traverse(o => {
    if (!o.userData.gem) return;
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i += 3) {
        o.getMatrixAt(i, m);
        pts.push(tip.clone().applyMatrix4(m).applyMatrix4(o.matrixWorld));
      }
    } else {
      pts.unshift(o.localToWorld(tip.clone()));
    }
  });
  return pts;
}

/* ---------------- Textures procédurales ---------------- */
function canvasTex(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let _glintTex, _dustTex, _shadowTex;
const glintTex = () => _glintTex ||= canvasTex(128, (g, s) => {
  const h = s / 2;
  const rad = g.createRadialGradient(h, h, 0, h, h, h);
  rad.addColorStop(0, 'rgba(255,255,255,1)');
  rad.addColorStop(0.12, 'rgba(255,248,230,.85)');
  rad.addColorStop(0.35, 'rgba(255,230,190,.12)');
  rad.addColorStop(1, 'rgba(255,230,190,0)');
  g.fillStyle = rad; g.fillRect(0, 0, s, s);
  g.globalCompositeOperation = 'lighter';
  const ray = (horiz) => {
    const lg = horiz ? g.createLinearGradient(0, 0, s, 0) : g.createLinearGradient(0, 0, 0, s);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg;
    horiz ? g.fillRect(0, h - 1.5, s, 3) : g.fillRect(h - 1.5, 0, 3, s);
  };
  ray(true); ray(false);
});
const dustTex = () => _dustTex ||= canvasTex(64, (g, s) => {
  const rad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  rad.addColorStop(0, 'rgba(255,240,200,1)'); rad.addColorStop(0.4, 'rgba(240,200,120,.35)'); rad.addColorStop(1, 'rgba(240,200,120,0)');
  g.fillStyle = rad; g.fillRect(0, 0, s, s);
});
const shadowTex = () => _shadowTex ||= canvasTex(256, (g, s) => {
  const rad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  rad.addColorStop(0, 'rgba(20,26,77,.36)'); rad.addColorStop(0.5, 'rgba(20,26,77,.12)'); rad.addColorStop(1, 'rgba(20,26,77,0)');
  g.fillStyle = rad; g.fillRect(0, 0, s, s);
});

/* ---------------- Studio photo (environnement HDR) ---------------- */
// Boîtes à lumière et bandes lumineuses : reflets contrastés typiques de la photo joaillerie
const envCache = new WeakMap();
function studioEnv(renderer) {
  if (envCache.has(renderer)) return envCache.get(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x0c1035);
  const quad = new THREE.PlaneGeometry(1, 1);
  const light = (k, hex, pos, scale) => {
    const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.scale.set(...scale, 1); m.lookAt(0, 0, 0);
    s.add(m);
  };
  light(7, 0xffffff, [0, 6, 0.5], [6, 5]);      // plafond
  light(5, 0xfff0d8, [-5, 1.5, 2], [1.1, 8]);    // bande gauche
  light(5, 0xffffff, [5, 0.8, 1.5], [1.1, 8]);   // bande droite
  light(2.4, 0xffe0aa, [0, 1, 6], [7, 1.6]);     // face chaude
  light(1.8, 0xffffff, [0, -1, -6], [9, 2.4]);   // contre-jour
  light(0.7, 0x8a6a3e, [0, -5, 0], [12, 12]);    // rebond du sol
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  envCache.set(renderer, tex);
  return tex;
}

function makeRenderer(opts = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', ...opts });
  r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

function addShadow(scene, y = -1.2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.scale.y = 0.42;
  scene.add(m);
}

function addGlints(jewel, count, size) {
  const pts = jewel.userData.glintPoints.slice(0, 2)
    .concat(jewel.userData.glintPoints.slice(2).sort(() => Math.random() - 0.5)).slice(0, count);
  return pts.map((p, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glintTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0,
    }));
    sp.position.copy(p); sp.scale.setScalar(size);
    sp.userData = { phase: Math.random() * 10, speed: 0.6 + Math.random() * 0.9, size: size * (i < 2 ? 1.3 : 0.8 + Math.random() * 0.4) };
    jewel.add(sp);
    return sp;
  });
}

const _gp = new THREE.Vector3(), _jc = new THREE.Vector3();
function animateGlints(glints, t, camera, jewel) {
  const ref = jewel.getWorldPosition(_jc).distanceTo(camera.position) + 0.12;
  for (const g of glints) {
    const { phase, speed, size } = g.userData;
    // Pas d'éclat sur les pierres situées à l'arrière du bijou
    const behind = g.getWorldPosition(_gp).distanceTo(camera.position) > ref;
    const k = behind ? 0 : Math.pow(Math.max(0, Math.sin(t * speed + phase)), 14);
    g.material.opacity = k;
    g.material.rotation = t * 0.4 + phase;
    g.scale.setScalar(size * (0.5 + k * 0.7));
  }
}

/* ---------------- Scènes vivantes ---------------- */
const stages = new Set();
const pointer = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

class Stage {
  constructor(el) {
    const { jewel3d: mode, art = 'ring', metal = 'yellow', carat = 18 } = el.dataset;
    this.el = el; this.mode = mode;
    this.renderer = makeRenderer();
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, mode === 'hero' ? 1.75 : 2));
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'stage-canvas';
    el.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.scene.environment = studioEnv(this.renderer);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

    this.jewel = buildJewel(art, metal, carat);
    this.pose = this.jewel.userData.pose;
    this.scene.add(this.jewel);
    this.glints = addGlints(this.jewel, mode === 'hero' ? 9 : 7, mode === 'hero' ? 0.42 : 0.32);

    this.mouse = { x: 0, y: 0 };
    this.spin = 0;
    this.dist = 6;
    this.t0 = performance.now() / 1000;

    if (mode === 'hero') this.initHero();
    if (mode === 'viewer') this.initViewer();
    if (mode !== 'hero') addShadow(this.scene);
    if (mode === 'live') {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        this.local = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
      });
      el.addEventListener('pointerleave', () => { this.local = null; });
    }

    new ResizeObserver(() => this.resize()).observe(el);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '120px' }).observe(el);
    this.resize();
    this.frame(this.t0, 0);
    stages.add(this);
    requestAnimationFrame(() => el.classList.add('is-3d'));
  }

  initHero() {
    this.anchor = this.el.parentElement.querySelector('.hero-art');
    const N = 220, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = -5 + Math.random() * 6.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(geo, new THREE.PointsMaterial({
      map: dustTex(), size: 0.07, transparent: true, opacity: 0.75, depthWrite: false,
      blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false,
    }));
    this.scene.add(this.dust);
  }

  initViewer() {
    const c = this.controls = new OrbitControls(this.camera, this.canvas);
    Object.assign(c, {
      enableDamping: true, dampingFactor: 0.08, enablePan: false, enableZoom: false,
      autoRotate: !REDUCE, autoRotateSpeed: 1.4, rotateSpeed: 0.8,
    });
    this.canvas.style.touchAction = 'pan-y'; // le défilement vertical reste possible sur mobile
    let idle;
    c.addEventListener('start', () => { c.autoRotate = false; clearTimeout(idle); this.tween = null; this.el.classList.add('touched'); });
    c.addEventListener('end', () => { idle = setTimeout(() => { c.autoRotate = !REDUCE; }, 4000); });
    const btns = [...(this.el.closest('.gallery')?.querySelectorAll('[data-view]') || [])];
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.toggle('active', x === b));
      this.goTo(b.dataset.view);
      c.autoRotate = false; clearTimeout(idle);
      idle = setTimeout(() => { c.autoRotate = !REDUCE; }, 5000);
    }));
  }

  goTo(view) {
    const dirs = { front: V3(0, 0.12, 1), side: V3(1, 0.12, 0.08), top: V3(0.001, 1, 0.08) };
    this.tween = { from: this.camera.position.clone().normalize(), to: (dirs[view] || dirs.front).clone().normalize(), t: 0 };
  }

  distanceFor(aspect, fill = 0.72) {
    const vis = Math.max(2.2 / fill, 2.2 / (fill * aspect));
    return vis / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
  }

  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    if (this.mode === 'hero') {
      // Place la bague exactement dans la colonne « .hero-art » de la mise en page
      const er = this.el.getBoundingClientRect();
      const r = this.anchor ? this.anchor.getBoundingClientRect() : er;
      const narrow = w < 900;
      const cx = r.left - er.left + r.width / 2, cy = r.top - er.top + r.height * (narrow ? 0.5 : 0.44);
      const vis = Math.max(2.3 * h / (r.height * (narrow ? 0.88 : 0.64)), 2.3 * h / (r.width * (narrow ? 0.7 : 0.8)));
      this.dist = vis / (2 * Math.tan(THREE.MathUtils.degToRad(15)));
      this.camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h);
    } else {
      this.dist = this.distanceFor(w / h, this.mode === 'viewer' ? 0.66 : 0.7);
      if (this.mode === 'viewer') {
        this.camera.position.setLength(this.dist || 1);
        if (this.camera.position.length() < 0.01) this.camera.position.set(0, 0.12, 1).setLength(this.dist);
        this.controls.minDistance = this.controls.maxDistance = this.dist;
      }
    }
    this.camera.updateProjectionMatrix();
    if (REDUCE || !this.visible) this.frame(performance.now() / 1000, 0);
  }

  frame(t, dt) {
    const { jewel, camera, mode, mouse } = this;
    const [px, py] = this.pose;
    const intro = ease(clamp((t - this.t0) / 1.8, 0, 1));
    if (!REDUCE) this.spin += dt * (mode === 'hero' ? 0.32 : 0.45);

    if (mode === 'hero') {
      mouse.x += (pointer.x - mouse.x) * 0.05;
      mouse.y += (pointer.y - mouse.y) * 0.05;
      const p = clamp(scrollY / (this.el.offsetHeight || 1), 0, 1);
      jewel.rotation.set(px + mouse.y * 0.22 + p * 0.7, py + this.spin + mouse.x * 0.55 + p * 1.8, mouse.x * -0.05);
      jewel.position.y = REDUCE ? 0 : Math.sin(t * 0.9) * 0.05;
      jewel.scale.setScalar(0.8 + 0.2 * intro);
      camera.position.set(mouse.x * -0.25, 0.25 - mouse.y * 0.15, this.dist * (1 + p * 0.35));
      camera.lookAt(0, 0, 0);
      if (this.dust && !REDUCE) {
        const a = this.dust.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) {
          let y = a.getY(i) + dt * (0.08 + (i % 7) * 0.018);
          if (y > 4.5) y = -4.5;
          a.setY(i, y);
        }
        a.needsUpdate = true;
        this.dust.rotation.y = mouse.x * 0.08;
      }
    } else if (mode === 'live') {
      const target = this.local || { x: 0, y: 0 };
      mouse.x += (target.x - mouse.x) * 0.06;
      mouse.y += (target.y - mouse.y) * 0.06;
      jewel.rotation.set(px + mouse.y * 0.3, py + this.spin + mouse.x * 0.8, 0);
      jewel.position.y = REDUCE ? 0 : Math.sin(t * 0.8) * 0.04;
      camera.position.set(0, 0.3, this.dist);
      camera.lookAt(0, 0, 0);
    } else if (mode === 'viewer') {
      jewel.rotation.set(px, py, 0);
      if (this.tween) {
        const tw = this.tween;
        tw.t = Math.min(1, tw.t + dt / 0.9);
        const dir = tw.from.clone().lerp(tw.to, ease(tw.t)).normalize();
        camera.position.copy(dir.multiplyScalar(this.dist));
        if (tw.t >= 1) this.tween = null;
      }
      this.controls.update(dt);
    }
    animateGlints(this.glints, t, camera, jewel);
    this.renderer.render(this.scene, camera);
  }
}

let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (document.hidden) return;
  for (const s of stages) if (s.visible) s.frame(now / 1000, dt);
}

/* ---------------- Vignettes : rendus studio en image ---------------- */
let studio;
const thumbCache = new Map();
function getStudio() {
  if (studio) return studio;
  const renderer = makeRenderer({ preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(640, 800, false);
  const camera = new THREE.PerspectiveCamera(30, 640 / 800, 0.1, 100);
  const vis = Math.max(2.2 / 0.68, 2.2 / (0.68 * 0.8));
  camera.position.set(0, 0.35, vis / (2 * Math.tan(THREE.MathUtils.degToRad(15))));
  camera.lookAt(0, -0.05, 0);
  return studio = { renderer, camera, env: studioEnv(renderer) };
}

function renderThumb(art, metal, carat) {
  const key = `${art}|${metal}|${carat}`;
  if (!thumbCache.has(key)) {
    thumbCache.set(key, new Promise(resolve => {
      const { renderer, camera, env } = getStudio();
      const scene = new THREE.Scene();
      scene.environment = env;
      const jewel = buildJewel(art, metal, carat);
      jewel.rotation.set(...jewel.userData.pose, 0);
      scene.add(jewel);
      addShadow(scene);
      renderer.render(scene, camera);
      scene.traverse(o => { if (o.geometry && o.geometry !== _brilliant && o.geometry !== sphereGeo) o.geometry.dispose(); });
      renderer.domElement.toBlob(b => resolve(b ? URL.createObjectURL(b) : null), 'image/webp', 0.92);
    }));
  }
  return thumbCache.get(key);
}

function initThumbs() {
  const imgs = [...document.querySelectorAll('img[data-render]')];
  if (!imgs.length) return;
  const queue = [];
  let busy = false;
  const pump = () => {
    if (busy || !queue.length) return;
    busy = true;
    const img = queue.shift();
    renderThumb(img.dataset.render, img.dataset.metal || 'yellow', +img.dataset.carat || 18).then(url => {
      if (url) {
        const swap = () => { img.classList.add('is-3d'); img.removeEventListener('load', swap); };
        img.addEventListener('load', swap);
        img.src = url;
      }
      busy = false;
      requestAnimationFrame(pump);
    });
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    queue.push(e.target);
    pump();
  }), { rootMargin: '400px' });
  imgs.forEach(i => io.observe(i));
}

/* ---------------- Démarrage ---------------- */
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

if (webglOK()) {
  document.documentElement.classList.add('webgl');
  document.querySelectorAll('[data-jewel3d]').forEach(el => {
    try { new Stage(el); } catch (err) { console.warn('3D indisponible :', err); }
  });
  try { initThumbs(); } catch (err) { console.warn(err); }
  requestAnimationFrame(loop);
}
