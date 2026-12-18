/**
 * Soft Botanical Letter — 3D Rotating 10-Species Botanical Bouquet
 * Sculpted Three.js 3D Roses, Peonies, Carnations, Lilies, Dahlias,
 * Tulips, Orchids, Hydrangeas, Cosmos, and Gerbera Daisies
 * wrapped in 360° boutique paper & satin bow, with choreographed bloom,
 * smooth 360° auto-rotation, full top-down drag, and interactive petal bursts.
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js";

// =========================================================
// 1. Procedural Watercolor & Botanical Canvas Textures
// =========================================================
function createGradientTexture(stops, opts = {}) {
  const { vertical = true, veins = false, freckles = null } = opts;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const grad = vertical
    ? ctx.createLinearGradient(0, 256, 0, 0) // v=0 (base) -> v=1 (tip)
    : ctx.createLinearGradient(0, 0, 256, 256);

  stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Delicate petal veining
  if (veins) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1.6;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 6, 256);
      ctx.quadraticCurveTo(128 + i * 24, 140, 128 + i * 30, 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Lily / Orchid throat freckles
  if (freckles) {
    ctx.save();
    ctx.fillStyle = freckles;
    for (let i = 0; i < 34; i++) {
      const fx = 68 + ((i * 37) % 120);
      const fy = 135 + ((i * 53) % 108);
      const fr = 1.8 + (i % 3) * 1.1;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(fx, fy, fr * 0.85, fr * 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Soft watercolor pigment bloom
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 12; i++) {
    const x = (i * 59) % 256;
    const y = (i * 97) % 256;
    const r = 30 + (i % 4) * 16;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, "#ffffff");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLeafTexture(baseHex, midHex, tipHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.55, midHex);
  grad.addColorStop(1, tipHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = "rgba(235, 245, 232, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 250);
  ctx.lineTo(64, 14);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLuxuryPaperTexture(stops, goldBorder = true) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle matte cotton-paper linen weave
  ctx.strokeStyle = "rgba(180, 145, 138, 0.06)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // Delicate champagne-gold foil double hairline along the top rim
  if (goldBorder) {
    ctx.fillStyle = "rgba(222, 186, 118, 0.85)";
    ctx.fillRect(0, 8, 256, 4);
    ctx.fillStyle = "rgba(245, 224, 174, 0.65)";
    ctx.fillRect(0, 15, 256, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMaterials() {
  const makePetalMat = (stops, roughness = 0.52, opts = {}) =>
    new THREE.MeshStandardMaterial({
      map: createGradientTexture(stops, { vertical: true, veins: true, ...opts }),
      roughness,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

  return {
    // Roses
    roseCrimson: makePetalMat([
      [0.0, "#68132b"],
      [0.35, "#ad2748"],
      [0.72, "#db5976"],
      [1.0, "#f9b4c4"],
    ]),
    rosePeach: makePetalMat([
      [0.0, "#c84d35"],
      [0.36, "#f0855f"],
      [0.74, "#f9c09c"],
      [1.0, "#fff4e8"],
    ]),

    // Peonies
    peonyBlush: makePetalMat(
      [
        [0.0, "#c85b7c"],
        [0.34, "#f099b3"],
        [0.72, "#fbd2df"],
        [1.0, "#fff6f9"],
      ],
      0.58
    ),
    peonyCoral: makePetalMat(
      [
        [0.0, "#c43f52"],
        [0.38, "#ef747d"],
        [0.74, "#f9b0b4"],
        [1.0, "#ffecec"],
      ],
      0.58
    ),

    // Carnations
    carnationPink: makePetalMat(
      [
        [0.0, "#b83662"],
        [0.42, "#e8789e"],
        [0.82, "#f9c2d4"],
        [1.0, "#fff7fa"],
      ],
      0.62
    ),
    carnationCream: makePetalMat(
      [
        [0.0, "#d49a86"],
        [0.38, "#f5d8cc"],
        [0.78, "#fdf0ea"],
        [1.0, "#ffffff"],
      ],
      0.62
    ),

    // Lilies (with realistic throat freckles!)
    lilyWhite: makePetalMat(
      [
        [0.0, "#d4d97c"],
        [0.18, "#f7f5e1"],
        [0.52, "#fffdf9"],
        [1.0, "#ffffff"],
      ],
      0.44,
      { freckles: "#a85a32" }
    ),
    lilyStargazer: makePetalMat(
      [
        [0.0, "#b8c76b"],
        [0.2, "#c43168"],
        [0.65, "#eb6f9b"],
        [0.9, "#fbd2e2"],
        [1.0, "#ffffff"],
      ],
      0.44,
      { freckles: "#6e1134" }
    ),

    // Dahlias
    dahliaBerry: makePetalMat(
      [
        [0.0, "#551238"],
        [0.38, "#942861"],
        [0.75, "#cc5e96"],
        [1.0, "#f5bad8"],
      ],
      0.48
    ),
    dahliaGold: makePetalMat(
      [
        [0.0, "#b84e14"],
        [0.35, "#e68524"],
        [0.72, "#f7bd4f"],
        [1.0, "#fff0a8"],
      ],
      0.48
    ),

    // Tulips
    tulipYellow: makePetalMat(
      [
        [0.0, "#cc7a12"],
        [0.35, "#f5bc38"],
        [0.76, "#fde27a"],
        [1.0, "#fffbe0"],
      ],
      0.42
    ),
    tulipRose: makePetalMat(
      [
        [0.0, "#a82e52"],
        [0.36, "#e36d8d"],
        [0.74, "#f8b4c6"],
        [1.0, "#fff1f5"],
      ],
      0.42
    ),

    // Orchids
    orchidPetal: makePetalMat(
      [
        [0.0, "#9c3b8e"],
        [0.32, "#cf82cc"],
        [0.7, "#ecd0f2"],
        [1.0, "#fffaff"],
      ],
      0.46
    ),
    orchidLip: makePetalMat(
      [
        [0.0, "#f2b824"],
        [0.42, "#c2246a"],
        [0.85, "#7d1249"],
        [1.0, "#5e0c36"],
      ],
      0.42,
      { freckles: "#ffdf6b" }
    ),

    // Hydrangeas
    hydrangeaBlue: makePetalMat(
      [
        [0.0, "#6d89c4"],
        [0.45, "#9bb7e8"],
        [0.82, "#cadbf7"],
        [1.0, "#f0f5ff"],
      ],
      0.6
    ),
    hydrangeaLilac: makePetalMat(
      [
        [0.0, "#8f6cb8"],
        [0.45, "#bca0e0"],
        [0.82, "#dfd0f5"],
        [1.0, "#f7f2ff"],
      ],
      0.6
    ),

    // Cosmos
    cosmosMagenta: makePetalMat(
      [
        [0.0, "#b3246b"],
        [0.38, "#e66ca8"],
        [0.78, "#f7b2d4"],
        [1.0, "#fde4f0"],
      ],
      0.54
    ),
    cosmosWhite: makePetalMat(
      [
        [0.0, "#f2d8a8"],
        [0.24, "#fff6f8"],
        [0.7, "#ffffff"],
        [1.0, "#ffffff"],
      ],
      0.54
    ),

    // Gerbera Daisies
    gerberaOrange: makePetalMat(
      [
        [0.0, "#c93b1a"],
        [0.36, "#f26b32"],
        [0.74, "#fa9f5a"],
        [1.0, "#ffd49e"],
      ],
      0.48
    ),
    gerberaPink: makePetalMat(
      [
        [0.0, "#b82358"],
        [0.38, "#eb5b8c"],
        [0.76, "#f797b8"],
        [1.0, "#ffd4e4"],
      ],
      0.48
    ),

    // Centers, stamens & anthers
    goldCenter: new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.55 }),
    darkDisc: new THREE.MeshStandardMaterial({ color: 0x4a2416, roughness: 0.78 }),
    antherRust: new THREE.MeshStandardMaterial({ color: 0xb84a1e, roughness: 0.6 }),
    filament: new THREE.MeshStandardMaterial({ color: 0xecf2c9, roughness: 0.5 }),
    pearlCenter: new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.45 }),

    // Stems & foliage
    stem: new THREE.MeshStandardMaterial({ color: 0x67896a, roughness: 0.72 }),
    calyx: new THREE.MeshStandardMaterial({ color: 0x5d7e60, roughness: 0.68, side: THREE.DoubleSide }),
    leafLight: new THREE.MeshStandardMaterial({
      map: createLeafTexture("#648267", "#89a78b", "#bbd2bc"),
      roughness: 0.66,
      side: THREE.DoubleSide,
    }),
    leafDeep: new THREE.MeshStandardMaterial({
      map: createLeafTexture("#4e6a51", "#6d8c70", "#9ab79c"),
      roughness: 0.66,
      side: THREE.DoubleSide,
    }),
    twig: new THREE.MeshStandardMaterial({ color: 0x829f84, roughness: 0.75 }),

    // Luxury Boutique Wrapping Paper, Organza Tissue & Satin Ribbon
    wrapCream: new THREE.MeshStandardMaterial({
      map: createLuxuryPaperTexture(
        [
          [0.0, "#dcc2c7"],
          [0.35, "#f3e3e0"],
          [0.72, "#fcf5f2"],
          [1.0, "#fffdfb"],
        ],
        true
      ),
      roughness: 0.72,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    wrapChampagne: new THREE.MeshStandardMaterial({
      map: createLuxuryPaperTexture(
        [
          [0.0, "#d4b2ba"],
          [0.42, "#ebd0d6"],
          [0.78, "#f8e8ec"],
          [1.0, "#fff8fa"],
        ],
        true
      ),
      roughness: 0.74,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
    wrapBlush: new THREE.MeshStandardMaterial({
      map: createLuxuryPaperTexture(
        [
          [0.0, "#de9eb0"],
          [0.45, "#f5c6d3"],
          [0.85, "#fde6ed"],
          [1.0, "#fff7fa"],
        ],
        false
      ),
      roughness: 0.56,
      metalness: 0.04,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    }),
    ribbon: new THREE.MeshStandardMaterial({
      map: createGradientTexture(
        [
          [0.0, "#9c3d59"],
          [0.28, "#cc6884"],
          [0.54, "#f0a9bc"],
          [0.78, "#d4738e"],
          [1.0, "#a84663"],
        ],
        { vertical: false }
      ),
      roughness: 0.24,
      metalness: 0.14,
      side: THREE.DoubleSide,
    }),
    goldAccent: new THREE.MeshStandardMaterial({
      color: 0xe8ca88,
      roughness: 0.25,
      metalness: 0.75,
    }),
  };
}

// =========================================================
// 2. General Parametric Botanical Petal Mesh Builder
// =========================================================
/**
 * Builds a properly oriented 3D petal standing from y=0 (base) to y=length (tip).
 * Convention:
 *   - Flower center is toward -Z; outside is +Z.
 *   - Positive `cup` pushes the petal belly toward +Z and wraps edges toward -Z
 *     (so the petal naturally cradles the flower center!).
 *   - Positive `tipCurl` bends the top tip OUTWARD (+Z, away from center, e.g. Rose/Lily).
 *   - Negative `tipCurl` bends the top tip INWARD (-Z, hugging center, e.g. Tulip/Peony bud).
 */
function buildPetalGeometry({
  width = 0.6,
  length = 0.9,
  widthFn = (v) => Math.sin(Math.pow(v, 0.75) * Math.PI),
  cup = 0.16,
  tipCurl = 0.15,
  curlStart = 0.45,
  ruffleAmp = 0.0,
  ruffleFreq = 5,
  notchDepth = 0.0,
  notchCount = 0,
  midrib = 0.0,
  segU = 12,
  segV = 14,
} = {}) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const w = width * 0.5 * Math.max(0.02, widthFn(v));

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2; // -1..1

      const x = s * w;

      // Optional scalloped / serrated / notched tip edge (Carnations, Cosmos)
      let tipOffset = 0;
      if (notchCount > 0 && v > 0.78) {
        const edgeFactor = Math.pow((v - 0.78) / 0.22, 1.5);
        tipOffset = Math.sin(u * Math.PI * notchCount) * notchDepth * edgeFactor;
      }

      const y = v * length + tipOffset;

      // Concave cradling cup: belly pushes +Z, edges curve toward -Z (flower center)
      const cupZ = (1 - s * s) * cup * Math.sin(v * Math.PI * 0.94);

      // Tip curl (+Z = curls gracefully outward; -Z = cups inward)
      let curlZ = 0;
      if (v > curlStart) {
        const t = (v - curlStart) / (1 - curlStart);
        curlZ = Math.pow(t, 2.0) * tipCurl;
      }

      // Optional ruffled rim wave (Peony, Carnation)
      const ruffleZ =
        ruffleAmp !== 0 ? Math.sin(s * Math.PI * ruffleFreq) * ruffleAmp * Math.pow(v, 1.6) : 0;

      // Optional central midrib crease (Lily)
      const ribZ = midrib !== 0 ? -Math.exp(-s * s * 10) * midrib * Math.sin(v * Math.PI) : 0;

      const z = cupZ + curlZ + ruffleZ + ribZ;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createArchingLeafGeometry(length = 2.9, width = 0.44, arch = 1.0) {
  return buildPetalGeometry({
    width,
    length,
    widthFn: (v) => Math.sin(Math.pow(v, 0.65) * Math.PI),
    cup: -0.06,
    tipCurl: arch,
    curlStart: 0.12,
    segU: 6,
    segV: 14,
  });
}

function createEucalyptusLeafGeometry(rx = 0.24, ry = 0.3) {
  const geom = new THREE.CircleGeometry(1, 14);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * rx;
    const y = (pos.getY(i) + 1) * ry * 0.5;
    const dist = Math.hypot(x / rx, (y - ry * 0.5) / (ry * 0.5));
    const z = (1 - Math.min(1, dist)) * 0.04;
    pos.setXYZ(i, x, y, z);
  }
  geom.computeVertexNormals();
  return geom;
}

// Helper to add a ring of petals with bloom animation metadata
function addPetalRing(parent, animatedPetals, { count, geom, mat, radius, yOff, tilt, closedTilt, offset = 0, jitter = 0.04 }) {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + offset;
    const pivot = new THREE.Group();
    pivot.rotation.y = ang;
    pivot.position.set(Math.sin(ang) * radius, yOff, Math.cos(ang) * radius);

    const mesh = new THREE.Mesh(geom, mat);
    const targetTilt = tilt + ((i % 2) * jitter - jitter * 0.5);
    mesh.rotation.x = targetTilt;
    mesh.userData.targetTilt = targetTilt;
    mesh.userData.closedTilt = closedTilt;
    pivot.add(mesh);
    parent.add(pivot);
    animatedPetals.push(mesh);
  }
}

// =========================================================
// 3. The 10 Botanically Distinct 3D Flower Species
// =========================================================

// 1. ROSE — High-centered spiraled bud + outward-curling velvety petals
function createRose3D(mat, calyxMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  const roseWidth = (v) => Math.sin(Math.pow(v, 0.68) * Math.PI) * (0.78 + 0.38 * v);

  const gBud = buildPetalGeometry({ width: 0.42, length: 0.62, widthFn: roseWidth, cup: 0.16, tipCurl: -0.06, curlStart: 0.55 });
  const gIn = buildPetalGeometry({ width: 0.58, length: 0.74, widthFn: roseWidth, cup: 0.18, tipCurl: 0.14, curlStart: 0.55 });
  const gMid = buildPetalGeometry({ width: 0.74, length: 0.84, widthFn: roseWidth, cup: 0.18, tipCurl: 0.24, curlStart: 0.5 });
  const gOut = buildPetalGeometry({ width: 0.86, length: 0.90, widthFn: roseWidth, cup: 0.15, tipCurl: 0.34, curlStart: 0.45 });

  addPetalRing(g, animatedPetals, { count: 4, geom: gBud, mat, radius: 0.05, yOff: 0.10, tilt: 0.14, closedTilt: 0.05, offset: 0.0 });
  addPetalRing(g, animatedPetals, { count: 5, geom: gIn, mat, radius: 0.13, yOff: 0.06, tilt: 0.36, closedTilt: 0.10, offset: 0.62 });
  addPetalRing(g, animatedPetals, { count: 6, geom: gMid, mat, radius: 0.22, yOff: 0.02, tilt: 0.68, closedTilt: 0.16, offset: 0.28 });
  addPetalRing(g, animatedPetals, { count: 7, geom: gOut, mat, radius: 0.30, yOff: -0.03, tilt: 1.02, closedTilt: 0.24, offset: 0.75 });

  const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), calyxMat);
  calyx.scale.set(1, 0.75, 1);
  calyx.position.y = -0.14;
  g.add(calyx);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 2. PEONY — Pillowy, densely ruffled silk ball with warm golden center
function createPeony3D(mat, calyxMat, goldMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  const peonyWidth = (v) => Math.sin(Math.pow(v, 0.62) * Math.PI) * (0.85 + 0.32 * v);

  // Inner golden stamen cluster peeking out
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), goldMat);
    st.position.set(Math.cos(a) * 0.11, 0.32, Math.sin(a) * 0.11);
    g.add(st);
  }

  const gRuffleIn = buildPetalGeometry({
    width: 0.52, length: 0.70, widthFn: peonyWidth, cup: 0.20, tipCurl: -0.10,
    ruffleAmp: 0.065, ruffleFreq: 4, notchCount: 6, notchDepth: 0.03,
  });
  const gRuffleMid = buildPetalGeometry({
    width: 0.70, length: 0.84, widthFn: peonyWidth, cup: 0.22, tipCurl: 0.04,
    ruffleAmp: 0.07, ruffleFreq: 5, notchCount: 6, notchDepth: 0.035,
  });
  const gBowlOut = buildPetalGeometry({
    width: 0.86, length: 0.92, widthFn: peonyWidth, cup: 0.22, tipCurl: 0.14,
    ruffleAmp: 0.055, ruffleFreq: 4, notchCount: 4, notchDepth: 0.025,
  });

  addPetalRing(g, animatedPetals, { count: 8, geom: gRuffleIn, mat, radius: 0.12, yOff: 0.08, tilt: 0.28, closedTilt: 0.08, offset: 0.1 });
  addPetalRing(g, animatedPetals, { count: 9, geom: gRuffleMid, mat, radius: 0.22, yOff: 0.04, tilt: 0.58, closedTilt: 0.14, offset: 0.45 });
  addPetalRing(g, animatedPetals, { count: 9, geom: gRuffleMid, mat, radius: 0.30, yOff: 0.0, tilt: 0.86, closedTilt: 0.20, offset: 0.82 });
  addPetalRing(g, animatedPetals, { count: 8, geom: gBowlOut, mat, radius: 0.36, yOff: -0.05, tilt: 1.15, closedTilt: 0.28, offset: 0.25 });

  const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), calyxMat);
  calyx.scale.set(1, 0.65, 1);
  calyx.position.y = -0.14;
  g.add(calyx);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 3. CARNATION — Unmistakable serrated/frilled ("pinked") dense ruffled crown
function createCarnation3D(mat, calyxMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  // Narrow base flaring into a wide jagged frilled fan
  const carnWidth = (v) => 0.16 + Math.pow(v, 0.72) * 0.95;

  const gIn = buildPetalGeometry({
    width: 0.54, length: 0.74, widthFn: carnWidth, cup: 0.08, tipCurl: 0.06,
    ruffleAmp: 0.085, ruffleFreq: 7, notchCount: 11, notchDepth: 0.065, segU: 16,
  });
  const gMid = buildPetalGeometry({
    width: 0.68, length: 0.84, widthFn: carnWidth, cup: 0.08, tipCurl: 0.12,
    ruffleAmp: 0.095, ruffleFreq: 8, notchCount: 13, notchDepth: 0.07, segU: 16,
  });
  const gOut = buildPetalGeometry({
    width: 0.76, length: 0.88, widthFn: carnWidth, cup: 0.07, tipCurl: 0.18,
    ruffleAmp: 0.09, ruffleFreq: 8, notchCount: 13, notchDepth: 0.07, segU: 16,
  });

  addPetalRing(g, animatedPetals, { count: 7, geom: gIn, mat, radius: 0.06, yOff: 0.12, tilt: 0.24, closedTilt: 0.06, offset: 0.2 });
  addPetalRing(g, animatedPetals, { count: 9, geom: gMid, mat, radius: 0.12, yOff: 0.08, tilt: 0.56, closedTilt: 0.12, offset: 0.55 });
  addPetalRing(g, animatedPetals, { count: 10, geom: gOut, mat, radius: 0.17, yOff: 0.04, tilt: 0.90, closedTilt: 0.18, offset: 0.15 });
  addPetalRing(g, animatedPetals, { count: 8, geom: gOut, mat, radius: 0.20, yOff: 0.0, tilt: 1.18, closedTilt: 0.24, offset: 0.75 });

  // Signature tall cylindrical carnation calyx tube
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.11, 0.48, 12), calyxMat);
  tube.position.y = -0.22;
  g.add(tube);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 4. LILY — Dramatic 6-petal star trumpet with recurved tips & prominent stamens
function createLily3D(mat, filamentMat, antherMat, calyxMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  // Pointed lance-shaped lily tepal with midrib and graceful recurved tip
  const lilyWidth = (v) => Math.sin(Math.pow(v, 0.78) * Math.PI) * (1.0 - 0.12 * v);

  const gInner = buildPetalGeometry({
    width: 0.62, length: 1.55, widthFn: lilyWidth, cup: 0.14, tipCurl: 0.48,
    curlStart: 0.35, midrib: 0.055, ruffleAmp: 0.025, ruffleFreq: 3, segV: 18,
  });
  const gOuter = buildPetalGeometry({
    width: 0.54, length: 1.50, widthFn: lilyWidth, cup: 0.12, tipCurl: 0.56,
    curlStart: 0.32, midrib: 0.05, segV: 18,
  });

  // 3 inner tepals + 3 outer tepals (6-point star)
  addPetalRing(g, animatedPetals, { count: 3, geom: gInner, mat, radius: 0.06, yOff: 0.02, tilt: 0.76, closedTilt: 0.12, offset: 0.0, jitter: 0 });
  addPetalRing(g, animatedPetals, { count: 3, geom: gOuter, mat, radius: 0.08, yOff: 0.0, tilt: 0.90, closedTilt: 0.15, offset: Math.PI / 3, jitter: 0 });

  // 6 long arching stamens with prominent rust-amber anthers
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const stPivot = new THREE.Group();
    stPivot.rotation.y = a;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.05, 0.03),
      new THREE.Vector3(0, 0.48, 0.16),
      new THREE.Vector3(0, 0.92, 0.34),
    ]);
    const fil = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.014, 5, false), filamentMat);
    stPivot.add(fil);

    const anther = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.11, 4, 6), antherMat);
    anther.position.set(0, 0.94, 0.36);
    anther.rotation.z = Math.PI * 0.42;
    stPivot.add(anther);

    g.add(stPivot);
  }

  // Central green pistil
  const pistil = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.05, 6), calyxMat);
  pistil.position.y = 0.52;
  g.add(pistil);
  const stigma = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), calyxMat);
  stigma.position.y = 1.05;
  g.add(stigma);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 5. DAHLIA — Geometric multi-ring sphere of 50+ rolled pointed petals
function createDahlia3D(mat, calyxMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  // Quilled/rolled spoon-like pointed dahlia petal
  const dahliaWidth = (v) => Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.95 - 0.18 * v);

  const rings = [
    { count: 6, w: 0.22, l: 0.40, r: 0.04, y: 0.22, tilt: 0.18, closed: 0.05, off: 0.0 },
    { count: 10, w: 0.28, l: 0.54, r: 0.10, y: 0.18, tilt: 0.46, closed: 0.10, off: 0.31 },
    { count: 13, w: 0.32, l: 0.68, r: 0.16, y: 0.12, tilt: 0.78, closed: 0.16, off: 0.12 },
    { count: 16, w: 0.35, l: 0.78, r: 0.22, y: 0.06, tilt: 1.10, closed: 0.22, off: 0.44 },
    { count: 16, w: 0.36, l: 0.82, r: 0.26, y: 0.0, tilt: 1.40, closed: 0.28, off: 0.22 },
  ];

  rings.forEach((rg) => {
    const geom = buildPetalGeometry({
      width: rg.w, length: rg.l, widthFn: dahliaWidth,
      cup: 0.12, tipCurl: 0.06, curlStart: 0.6, segU: 8, segV: 10,
    });
    addPetalRing(g, animatedPetals, {
      count: rg.count, geom, mat, radius: rg.r, yOff: rg.y,
      tilt: rg.tilt, closedTilt: rg.closed, offset: rg.off, jitter: 0.02,
    });
  });

  const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), calyxMat);
  calyx.scale.set(1, 0.55, 1);
  calyx.position.y = -0.1;
  g.add(calyx);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 6. TULIP — Classic smooth overlapping cupped goblet/chalice
function createTulip3D(mat, calyxMat, goldMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  const tulipWidth = (v) => Math.sin(Math.pow(v, 0.78) * Math.PI) * (0.95 + 0.12 * v);

  const gIn = buildPetalGeometry({
    width: 0.68, length: 1.26, widthFn: tulipWidth, cup: 0.26, tipCurl: -0.22, curlStart: 0.42, segV: 16,
  });
  const gOut = buildPetalGeometry({
    width: 0.74, length: 1.22, widthFn: tulipWidth, cup: 0.28, tipCurl: -0.18, curlStart: 0.45, segV: 16,
  });

  // Closely overlapping goblet (low tilt so petals hug into a true tulip chalice!)
  addPetalRing(g, animatedPetals, { count: 3, geom: gIn, mat, radius: 0.11, yOff: 0.02, tilt: 0.10, closedTilt: 0.02, offset: 0.0, jitter: 0 });
  addPetalRing(g, animatedPetals, { count: 3, geom: gOut, mat, radius: 0.16, yOff: 0.0, tilt: 0.18, closedTilt: 0.04, offset: Math.PI / 3, jitter: 0 });

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.26, 4, 6), goldMat);
    st.position.set(Math.cos(a) * 0.08, 0.36, Math.sin(a) * 0.08);
    g.add(st);
  }

  const cup = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 10), calyxMat);
  cup.rotation.x = Math.PI;
  cup.position.y = -0.06;
  g.add(cup);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 7. ORCHID — Anatomically sculpted Phalaenopsis moth orchid (3 sepals, 2 broad wings, 3-lobed lip)
function createOrchid3D(petalMat, lipMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  // Orient orchid face upward/outward cleanly
  const face = new THREE.Group();
  face.rotation.x = 0.05;
  g.add(face);

  const sepalGeom = buildPetalGeometry({
    width: 0.52, length: 0.96,
    widthFn: (v) => Math.sin(Math.pow(v, 0.72) * Math.PI),
    cup: 0.06, tipCurl: 0.12, curlStart: 0.55,
  });
  const wingGeom = buildPetalGeometry({
    width: 0.92, length: 0.98,
    widthFn: (v) => Math.sin(Math.pow(v, 0.58) * Math.PI) * (0.9 + 0.22 * v),
    cup: 0.08, tipCurl: 0.10, curlStart: 0.6,
  });
  const lipGeom = buildPetalGeometry({
    width: 0.44, length: 0.58,
    widthFn: (v) => (v < 0.55 ? 0.5 + v * 1.1 : 1.1 - (v - 0.55) * 1.6),
    cup: 0.18, tipCurl: 0.18, curlStart: 0.5,
  });

  // Helper to place radial orchid segments around face
  const addPart = (geom, mat, ang, tilt, yOff = 0) => {
    const p = new THREE.Group();
    p.rotation.y = ang;
    p.position.y = yOff;
    const m = new THREE.Mesh(geom, mat);
    m.rotation.x = tilt;
    m.userData.targetTilt = tilt;
    m.userData.closedTilt = 0.18;
    p.add(m);
    face.add(p);
    animatedPetals.push(m);
  };

  // 3 back sepals (top dorsal + 2 lower lateral)
  addPart(sepalGeom, petalMat, Math.PI, 1.38, -0.02);
  addPart(sepalGeom, petalMat, Math.PI / 3.4, 1.40, -0.02);
  addPart(sepalGeom, petalMat, -Math.PI / 3.4, 1.40, -0.02);

  // 2 iconic broad moth-wing lateral petals
  addPart(wingGeom, petalMat, Math.PI * 0.58, 1.24, 0.02);
  addPart(wingGeom, petalMat, -Math.PI * 0.58, 1.24, 0.02);

  // Signature sculpted contrasting lip (labellum) in front
  addPart(lipGeom, lipMat, 0, 1.05, 0.06);

  // Small central column
  const col = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), lipMat);
  col.position.set(0, 0.12, 0.06);
  face.add(col);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 8. HYDRANGEA — Cloud-like hemisphere of 24 miniature 4-petal florets
function createHydrangea3D(mat, pearlMat, scale = 1.0) {
  const g = new THREE.Group();
  const floretPetalGeom = buildPetalGeometry({
    width: 0.24, length: 0.28,
    widthFn: (v) => Math.sin(Math.pow(v, 0.65) * Math.PI),
    cup: 0.04, tipCurl: 0.02, segU: 6, segV: 6,
  });
  const pearlGeom = new THREE.SphereGeometry(0.036, 6, 6);

  const count = 26;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const domeR = 0.72;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const phi = Math.acos(1 - t * 0.72); // upper hemisphere dome
    const theta = i * goldenAngle;

    const fx = Math.sin(phi) * Math.cos(theta) * domeR;
    const fy = Math.cos(phi) * domeR * 0.78 - 0.12;
    const fz = Math.sin(phi) * Math.sin(theta) * domeR;

    const floret = new THREE.Group();
    floret.position.set(fx, fy, fz);
    // Point floret outward from dome center
    const normal = new THREE.Vector3(fx, fy + 0.18, fz).normalize();
    floret.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    floret.rotateY(i * 0.8);

    // 4 soft rounded sepals per hydrangea floret
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Group();
      p.rotation.y = (k / 4) * Math.PI * 2;
      const m = new THREE.Mesh(floretPetalGeom, mat);
      m.rotation.x = 1.28;
      p.add(m);
      floret.add(p);
    }

    const ctr = new THREE.Mesh(pearlGeom, pearlMat);
    ctr.position.y = 0.04;
    floret.add(ctr);

    g.add(floret);
  }

  g.scale.setScalar(scale);
  g.userData.animatedPetals = [];
  return g;
}

// 9. COSMOS — Airy 8-petal meadow flower with notched tips & sunny button disc
function createCosmos3D(mat, goldMat, calyxMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  // Broad fan petal with 3 delicate notches at the outer tip
  const cosmosWidth = (v) => 0.20 + Math.sin(Math.pow(v, 0.65) * Math.PI * 0.85) * 0.85;
  const pGeom = buildPetalGeometry({
    width: 0.56, length: 1.06, widthFn: cosmosWidth,
    cup: 0.04, tipCurl: 0.06, curlStart: 0.6,
    notchCount: 5, notchDepth: 0.055, segU: 12, segV: 12,
  });

  addPetalRing(g, animatedPetals, { count: 8, geom: pGeom, mat, radius: 0.16, yOff: 0.02, tilt: 1.38, closedTilt: 0.25, offset: 0.1, jitter: 0.05 });

  // Bright golden button center
  const disc = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), goldMat);
  disc.scale.set(1, 0.52, 1);
  disc.position.y = 0.06;
  g.add(disc);

  const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 8), calyxMat);
  calyx.rotation.x = Math.PI;
  calyx.position.y = -0.08;
  g.add(calyx);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// 10. GERBERA DAISY — Bold radiant double-ring of 32+ crisp ray petals & textured disc
function createGerbera3D(mat, darkDiscMat, goldMat, calyxMat, scale = 1.0) {
  const g = new THREE.Group();
  const animatedPetals = [];

  // Slender pointed ray petal
  const rayWidth = (v) => Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.95 - 0.1 * v);
  const outerRay = buildPetalGeometry({
    width: 0.24, length: 1.08, widthFn: rayWidth,
    cup: 0.04, tipCurl: 0.08, curlStart: 0.55, segU: 6, segV: 10,
  });
  const innerRay = buildPetalGeometry({
    width: 0.18, length: 0.76, widthFn: rayWidth,
    cup: 0.05, tipCurl: 0.04, curlStart: 0.6, segU: 6, segV: 8,
  });

  addPetalRing(g, animatedPetals, { count: 22, geom: outerRay, mat, radius: 0.24, yOff: 0.0, tilt: 1.46, closedTilt: 0.25, offset: 0.0, jitter: 0.03 });
  addPetalRing(g, animatedPetals, { count: 16, geom: innerRay, mat, radius: 0.20, yOff: 0.04, tilt: 1.24, closedTilt: 0.2, offset: 0.18, jitter: 0.03 });

  // Textured dark center surrounded by a golden pollen ring
  const disc = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10), darkDiscMat);
  disc.scale.set(1, 0.44, 1);
  disc.position.y = 0.06;
  g.add(disc);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 8, 22), goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.10;
  g.add(ring);

  const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.12, 0.18, 12), calyxMat);
  calyx.position.y = -0.08;
  g.add(calyx);

  g.scale.setScalar(scale);
  g.userData.animatedPetals = animatedPetals;
  return g;
}

// Foliage & Boutique Wrapper (kept intact!)
function createEucalyptusSprig3D(mats, length = 3.25, leafPairs = 5) {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, length * 0.38, 0.08),
    new THREE.Vector3(0.08, length * 0.72, -0.06),
    new THREE.Vector3(0.24, length, 0.12),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.024, 6, false), mats.twig));

  const leafGeom = createEucalyptusLeafGeometry(0.24, 0.30);
  for (let i = 1; i <= leafPairs; i++) {
    const t = i / (leafPairs + 0.45);
    const pt = curve.getPoint(t);
    const s = 1.08 - t * 0.34;
    const matA = i % 2 === 0 ? mats.leafLight : mats.leafDeep;
    const matB = i % 2 === 0 ? mats.leafDeep : mats.leafLight;

    const l1 = new THREE.Mesh(leafGeom, matA);
    l1.position.copy(pt);
    l1.scale.setScalar(s);
    l1.rotation.set(0.35, -0.45, 0.92 + i * 0.04);
    group.add(l1);

    const l2 = new THREE.Mesh(leafGeom, matB);
    l2.position.copy(pt);
    l2.scale.setScalar(s);
    l2.rotation.set(-0.35, 0.45, -0.92 - i * 0.04);
    group.add(l2);
  }

  const tip = new THREE.Mesh(leafGeom, mats.leafLight);
  tip.position.copy(curve.getPoint(1));
  tip.scale.setScalar(0.75);
  tip.rotation.x = 0.25;
  group.add(tip);

  return group;
}

// Helper: build a flat 3D satin ribbon strip along a 3D curve (with optional dovetail notch!)
function createRibbonStripGeometry(curve, width = 0.28, segs = 28, dovetail = false) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const upRef = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    let side = new THREE.Vector3().crossVectors(tangent, upRef);
    if (side.lengthSq() < 0.001) side = new THREE.Vector3(1, 0, 0);
    side.normalize();

    // Gently taper ribbon slightly at knot (t=0) and flare slightly toward tail
    const w = width * (0.68 + 0.36 * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5));
    const pL = pt.clone().addScaledVector(side, -w * 0.5);
    const pM = pt.clone();
    const pR = pt.clone().addScaledVector(side, w * 0.5);

    // Classic V-notched dovetail at the very end of the ribbon tail
    if (dovetail && i === segs) {
      pM.addScaledVector(tangent, -width * 0.65);
    }

    positions.push(pL.x, pL.y, pL.z, pM.x, pM.y, pM.z, pR.x, pR.y, pR.z);
    uvs.push(0, t, 0.5, t, 1, t);
  }

  for (let i = 0; i < segs; i++) {
    const row = i * 3;
    const next = (i + 1) * 3;
    indices.push(row, row + 1, next + 1, row, next + 1, next);
    indices.push(row + 1, row + 2, next + 2, row + 1, next + 2, next + 1);
  }

  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createBoutiqueWrap3D(mats) {
  const wrapGroup = new THREE.Group();

  // 1. Pleated lower bouquet skirt (flares gracefully below the ribbon waist)
  const skirtGeom = new THREE.CylinderGeometry(0.84, 1.38, 2.25, 42, 10, true);
  const sPos = skirtGeom.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i); // +1.125 (waist) -> -1.125 (hem)
    const z = sPos.getZ(i);
    const ang = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const downT = (1.125 - y) / 2.25; // 0 at waist, 1 at bottom hem
    // Crisp soft florist pleats deepening toward the bottom edge
    const pleat = Math.sin(ang * 9) * 0.095 * Math.pow(downT, 1.15);
    const waveHem = Math.cos(ang * 5) * 0.08 * downT;
    const newR = r + pleat;
    sPos.setXYZ(i, Math.cos(ang) * newR, y + waveHem, Math.sin(ang) * newR);
  }
  skirtGeom.computeVertexNormals();
  const skirt = new THREE.Mesh(skirtGeom, mats.wrapCream);
  skirt.position.y = -2.86;
  wrapGroup.add(skirt);

  // Subtle bundled cut green stems peeking neatly inside the lower skirt
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.18;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 1.7, 7), mats.stem);
    st.position.set(Math.cos(a) * r, -2.95, Math.sin(a) * r);
    wrapGroup.add(st);
  }

  // 2. Sculpted Korean/Parisian Origami-Folded Paper Panels (with pointed diamond peaks & gold foil rim!)
  const makeOrigamiPanel = (height, topW, botW, flareOut, peakHeight = 0.42, ruffle = 0.05) => {
    const g = new THREE.PlaneGeometry(1, height, 14, 14);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i); // -0.5..0.5
      const yNorm = (pos.getY(i) + height * 0.5) / height; // 0..1
      const w = botW + (topW - botW) * Math.pow(yNorm, 0.85);
      const x = u * w;
      // Soft diagonal diamond/origami peak at top center
      const peak = (1 - Math.abs(u * 2)) * peakHeight * Math.pow(yNorm, 1.4);
      const y = yNorm * height + peak;
      // Curves smoothly around the bouquet + graceful editorial outward flare
      const wrapArc = -Math.pow(u * 2, 2) * (0.34 + 0.42 * yNorm);
      const flare = Math.pow(yNorm, 1.65) * flareOut;
      // Crisp central paper fold crease + delicate edge ruffle
      const crease = Math.abs(u * 2) * 0.08 * yNorm;
      const wave = Math.sin(u * Math.PI * 4) * ruffle * Math.pow(yNorm, 1.5);
      pos.setXYZ(i, x, y, wrapArc + flare + crease + wave);
    }
    g.computeVertexNormals();
    return g;
  };

  // Outer architectural cream & champagne-blush folded sheets (8 alternating layered wings around 360°)
  const outerTallGeom = makeOrigamiPanel(3.45, 2.95, 0.92, 1.15, 0.52, 0.04);
  const outerMidGeom = makeOrigamiPanel(3.05, 2.65, 0.90, 0.98, 0.36, 0.05);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.12;
    const isTall = i % 2 === 0;
    const pivot = new THREE.Group();
    pivot.rotation.y = ang;
    const sheet = new THREE.Mesh(
      isTall ? outerTallGeom : outerMidGeom,
      isTall ? mats.wrapCream : mats.wrapChampagne
    );
    sheet.position.set(0, -1.86, isTall ? 0.82 : 0.75);
    sheet.rotation.x = isTall ? 0.28 : 0.34;
    pivot.add(sheet);
    wrapGroup.add(pivot);
  }

  // 3. Soft Pleated Translucent Blush Organza/Tissue Collar tucked inside (10 delicate ruffled petals)
  const tissueGeom = makeOrigamiPanel(2.85, 2.15, 0.80, 0.72, 0.22, 0.11);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + 0.31;
    const pivot = new THREE.Group();
    pivot.rotation.y = ang;
    const sheet = new THREE.Mesh(tissueGeom, mats.wrapBlush);
    sheet.position.set(0, -1.68, 0.68 + (i % 2) * 0.04);
    sheet.rotation.x = 0.22 + (i % 2) * 0.04;
    pivot.add(sheet);
    wrapGroup.add(pivot);
  }

  // 4. Wide Double-Wrapped Satin Waist Band
  const bandGeom = new THREE.CylinderGeometry(0.92, 0.94, 0.36, 40, 1, true);
  const band = new THREE.Mesh(bandGeom, mats.ribbon);
  band.position.y = -1.78;
  wrapGroup.add(band);

  // Subtle rolled satin edges top & bottom of waist band
  [-1.61, -1.95].forEach((yy) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.925, 0.035, 10, 40), mats.ribbon);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = yy;
    wrapGroup.add(rim);
  });

  // 5. Sculpted Flat-Ribbon 3D Double Satin Bow on the front (+Z)
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, -1.78, 0.96);

  // Outer big satin loops + inner accent loops
  const addBowLoop = (sign, rx, ry, rz, width) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0.02),
      new THREE.Vector3(sign * rx * 0.58, ry * 1.15, rz + 0.24),
      new THREE.Vector3(sign * rx, ry * 0.15, rz + 0.12),
      new THREE.Vector3(sign * rx * 0.62, -ry * 0.78, rz + 0.04),
      new THREE.Vector3(0, -0.04, 0.02),
    ]);
    const mesh = new THREE.Mesh(createRibbonStripGeometry(curve, width, 26, false), mats.ribbon);
    bowGroup.add(mesh);
  };

  // Main wide loops
  addBowLoop(-1, 1.08, 0.42, 0.06, 0.34);
  addBowLoop(1, 1.08, 0.42, 0.06, 0.34);
  // Smaller layered inner loops for plush couture volume
  addBowLoop(-1, 0.68, 0.26, 0.18, 0.24);
  addBowLoop(1, 0.68, 0.26, 0.18, 0.24);

  // Pinched satin center knot + delicate pearl & gold pin charm
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.24), mats.ribbon);
  knot.scale.set(1.0, 0.96, 0.85);
  knot.position.z = 0.08;
  bowGroup.add(knot);

  const goldSetting = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 20), mats.goldAccent);
  goldSetting.position.set(0, 0, 0.20);
  bowGroup.add(goldSetting);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), mats.pearlCenter);
  pearl.position.set(0, 0, 0.21);
  bowGroup.add(pearl);

  // Gracefully fluttering flat satin tails with V-notched dovetail ends
  const addTail = (sign, len, sway) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.06, -0.06, 0.06),
      new THREE.Vector3(sign * (0.34 + sway), -0.68, 0.28),
      new THREE.Vector3(sign * (0.58 + sway * 1.4), -1.35, 0.14),
      new THREE.Vector3(sign * (0.76 + sway * 1.8), -len, 0.26),
    ]);
    const tail = new THREE.Mesh(createRibbonStripGeometry(curve, 0.28, 22, true), mats.ribbon);
    bowGroup.add(tail);
  };

  addTail(-1, 2.08, 0.04);
  addTail(1, 2.24, 0.08);

  wrapGroup.add(bowGroup);

  return wrapGroup;
}

// =========================================================
// 4. Complete 3D Rotating Bouquet Scene Controller
// =========================================================
class Bouquet3DScene {
  constructor(canvas, onFlowerTap) {
    this.canvas = canvas;
    this.onFlowerTap = onFlowerTap;
    this.autoRotate = true;
    this.isDragging = false;
    this.pointerMoved = false;
    this.dragStart = { x: 0, y: 0 };
    this.prevPointer = { x: 0, y: 0 };

    // Elevated default view angle with smooth damping
    this.rotY = 0;
    this.targetRotY = 0;
    this.rotX = 0.24;
    this.targetRotX = 0.24;
    this.spinVelocity = 0;

    this.animating = false;
    this.bloomElapsed = 0;
    this.hasRevealed = false;
    this.livingActive = false;

    this.flowerItems = [];
    this.stemItems = [];
    this.foliageItems = [];
    this.interactiveMeshes = [];

    this._initRenderer();
    this._initLighting();
    this.mats = createMaterials();

    this.bouquetPivot = new THREE.Group();
    this.scene.add(this.bouquetPivot);

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();

    this._buildBouquet();
    this._bindEvents();
    this._handleResize();

    this.clock = new THREE.Clock();
    this._animate();
  }

  _initRenderer() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    this.camera.position.set(0, 4.1, 15.6);
    this.camera.lookAt(0, 0.45, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initLighting() {
    this.scene.add(new THREE.HemisphereLight(0xfffaf7, 0xf0cad6, 1.42));

    const key = new THREE.DirectionalLight(0xfff6ee, 1.45);
    key.position.set(5.5, 10.5, 7.5);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xffe0ec, 0.92);
    rim.position.set(-6.5, 6.0, -6.5);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight(0xfff0f4, 0.55);
    fill.position.set(0, -3.5, 6.5);
    this.scene.add(fill);
  }

  _buildBouquet() {
    while (this.bouquetPivot.children.length > 0) {
      this.bouquetPivot.remove(this.bouquetPivot.children[0]);
    }
    this.flowerItems = [];
    this.stemItems = [];
    this.foliageItems = [];
    this.interactiveMeshes = [];

    const root = new THREE.Group();
    root.position.y = 0.05;
    this.bouquetPivot.add(root);
    this.root = root;

    // 1. Boutique Wrap & Satin Bow (kept intact!)
    this.wrapGroup = createBoutiqueWrap3D(this.mats);
    this.wrapGroup.position.y = -0.35;
    root.add(this.wrapGroup);

    const waistY = -2.05;

    const addStem = (endVec, delay, radius = 0.056) => {
      const mid = new THREE.Vector3(
        endVec.x * 0.45,
        waistY + (endVec.y - waistY) * 0.52,
        endVec.z * 0.45
      );
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(endVec.x * 0.08, waistY - 0.5, endVec.z * 0.08),
        mid,
        endVec.clone(),
      ]);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, radius, 8, false),
        this.mats.stem
      );
      root.add(mesh);
      this.stemItems.push({ mesh, delay });
    };

    const orientHeadOutward = (headGroup, pos, tiltBoost = 0.35) => {
      const dir = new THREE.Vector3(pos.x, pos.y + 2.3, pos.z).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      headGroup.quaternion.copy(quat);
      const outwardAxis = new THREE.Vector3(pos.z, 0, -pos.x);
      if (outwardAxis.lengthSq() > 0.001) {
        outwardAxis.normalize();
        headGroup.rotateOnWorldAxis(outwardAxis, -tiltBoost * 0.42);
      }
    };

    const m = this.mats;

    // 2. All 10 Iconic Flower Species arranged in a lush, big 360° dome (20 blooms total!)
    const arrangement = [
      // --- Crown Center & Top Tier ---
      { name: "Blush Peony", build: () => createPeony3D(m.peonyBlush, m.calyx, m.goldCenter, 1.56), pos: [0.0, 2.55, 0.05], tilt: 0.05, delay: 0.86 },
      { name: "White Lily", build: () => createLily3D(m.lilyWhite, m.filament, m.antherRust, m.calyx, 1.24), pos: [0.95, 2.65, 0.65], tilt: 0.32, delay: 0.94 },
      { name: "Stargazer Lily", build: () => createLily3D(m.lilyStargazer, m.filament, m.antherRust, m.calyx, 1.22), pos: [-1.02, 2.58, -0.58], tilt: 0.34, delay: 1.00 },
      { name: "Golden Tulip", build: () => createTulip3D(m.tulipYellow, m.calyx, m.goldCenter, 1.46), pos: [-0.82, 2.92, 0.72], tilt: 0.22, delay: 1.06 },
      { name: "Rose Tulip", build: () => createTulip3D(m.tulipRose, m.calyx, m.goldCenter, 1.46), pos: [0.68, 2.95, -0.82], tilt: 0.22, delay: 1.12 },

      // --- Upper-Middle 360° Ring ---
      { name: "Crimson Rose", build: () => createRose3D(m.roseCrimson, m.calyx, 1.55), pos: [0.12, 1.86, 1.46], tilt: 0.56, delay: 1.16 },
      { name: "Peach Rose", build: () => createRose3D(m.rosePeach, m.calyx, 1.52), pos: [-1.42, 1.98, 0.88], tilt: 0.52, delay: 1.20 },
      { name: "Berry Dahlia", build: () => createDahlia3D(m.dahliaBerry, m.calyx, 1.52), pos: [1.46, 1.96, -0.68], tilt: 0.54, delay: 1.24 },
      { name: "Golden Dahlia", build: () => createDahlia3D(m.dahliaGold, m.calyx, 1.48), pos: [-0.22, 1.92, -1.48], tilt: 0.56, delay: 1.28 },
      { name: "Blue Hydrangea", build: () => createHydrangea3D(m.hydrangeaBlue, m.pearlCenter, 1.48), pos: [1.56, 1.72, 0.74], tilt: 0.58, delay: 1.32 },
      { name: "Lilac Hydrangea", build: () => createHydrangea3D(m.hydrangeaLilac, m.pearlCenter, 1.48), pos: [-1.52, 1.76, -0.82], tilt: 0.58, delay: 1.36 },

      // --- Lower-Outer 360° Ring (right above the boutique wrapper!) ---
      { name: "Gerbera Daisy", build: () => createGerbera3D(m.gerberaOrange, m.darkDisc, m.goldCenter, m.calyx, 1.36), pos: [-1.05, 1.22, 1.62], tilt: 0.78, delay: 1.40 },
      { name: "Pink Gerbera", build: () => createGerbera3D(m.gerberaPink, m.darkDisc, m.goldCenter, m.calyx, 1.36), pos: [1.08, 1.24, -1.58], tilt: 0.78, delay: 1.44 },
      { name: "Pink Carnation", build: () => createCarnation3D(m.carnationPink, m.calyx, 1.46), pos: [1.05, 1.14, 1.56], tilt: 0.76, delay: 1.48 },
      { name: "Cream Carnation", build: () => createCarnation3D(m.carnationCream, m.calyx, 1.46), pos: [-1.12, 1.18, -1.52], tilt: 0.76, delay: 1.52 },
      { name: "Coral Peony", build: () => createPeony3D(m.peonyCoral, m.calyx, m.goldCenter, 1.46), pos: [1.96, 1.28, -0.05], tilt: 0.72, delay: 1.56 },
      { name: "Moth Orchid", build: () => createOrchid3D(m.orchidPetal, m.orchidLip, 1.32), pos: [-1.98, 1.34, 0.14], tilt: 0.74, delay: 1.60 },
      { name: "Moth Orchid", build: () => createOrchid3D(m.orchidPetal, m.orchidLip, 1.28), pos: [0.06, 1.02, 1.98], tilt: 0.88, delay: 1.64 },
      { name: "Magenta Cosmos", build: () => createCosmos3D(m.cosmosMagenta, m.goldCenter, m.calyx, 1.28), pos: [1.92, 2.26, 0.18], tilt: 0.46, delay: 1.68 },
      { name: "White Cosmos", build: () => createCosmos3D(m.cosmosWhite, m.goldCenter, m.calyx, 1.28), pos: [-1.90, 2.28, -0.14], tilt: 0.46, delay: 1.72 },
    ];

    arrangement.forEach((spec, idx) => {
      const posVec = new THREE.Vector3(...spec.pos);
      addStem(posVec.clone().add(new THREE.Vector3(0, -0.14, 0)), 0.22 + idx * 0.032, 0.056);

      const flower = spec.build();
      const baseScale = flower.scale.x;
      flower.position.copy(posVec);
      orientHeadOutward(flower, posVec, spec.tilt);
      root.add(flower);

      const item = {
        name: spec.name,
        group: flower,
        baseScale,
        delay: spec.delay,
        swayPhase: idx * 0.75,
        tapTimer: 0,
      };
      this.flowerItems.push(item);

      // Generous invisible hit sphere so tapping any flower always registers reliably
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 0.45;
      hitMesh.userData.flowerItem = item;
      flower.add(hitMesh);
      this.interactiveMeshes.push(hitMesh);

      flower.traverse((child) => {
        if (child.isMesh && child !== hitMesh) {
          child.userData.flowerItem = item;
          this.interactiveMeshes.push(child);
        }
      });
    });

    // 3. 3D Eucalyptus Sprigs & Arching Leaves around the wrapper collar
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.25;
      const sprig = createEucalyptusSprig3D(this.mats, 3.25, 5);
      sprig.position.set(Math.sin(ang) * 0.48, -1.35, Math.cos(ang) * 0.48);
      sprig.rotation.y = ang;
      sprig.rotation.x = 0.68 + (i % 2) * 0.08;
      root.add(sprig);
      this.foliageItems.push({ group: sprig, delay: 0.62 + i * 0.06 });
    }

    const archLeafGeom = createArchingLeafGeometry(2.95, 0.44, 1.05);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.1;
      const leaf = new THREE.Mesh(
        archLeafGeom,
        i % 2 === 0 ? this.mats.leafDeep : this.mats.leafLight
      );
      leaf.position.set(Math.sin(ang) * 0.46, -1.5, Math.cos(ang) * 0.46);
      leaf.rotation.y = ang;
      leaf.rotation.x = 0.56 + (i % 2) * 0.08;
      root.add(leaf);
      this.foliageItems.push({ group: leaf, delay: 0.68 + i * 0.05 });
    }

    this._resetBloomState();
  }

  _resetBloomState() {
    this.bloomElapsed = 0;
    this.animating = false;
    this.livingActive = false;

    this.wrapGroup.scale.set(0.82, 0.75, 0.82);
    this.wrapGroup.position.y = -1.1;
    this.wrapGroup.visible = false;

    this.stemItems.forEach(({ mesh }) => {
      mesh.scale.set(1, 0.001, 1);
      mesh.visible = false;
    });

    this.foliageItems.forEach(({ group }) => {
      group.scale.setScalar(0.001);
      group.visible = false;
    });

    this.flowerItems.forEach((item) => {
      item.group.scale.setScalar(0.001);
      item.group.visible = false;
      item.tapTimer = 0;
    });
  }

  startBloom() {
    this._resetBloomState();
    this.targetRotX = 0.24;
    this.animating = true;
    this.hasRevealed = true;
    this.bloomElapsed = 0;
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  _bindEvents() {
    window.addEventListener("resize", () => this._handleResize());

    let activePointerId = null;

    // Prevent mobile browser scroll/pull-to-refresh from stealing touch drags
    window.addEventListener(
      "touchmove",
      (e) => {
        if (this.hasRevealed) e.preventDefault();
      },
      { passive: false }
    );

    const startDrag = (clientX, clientY, pointerId = null) => {
      if (!this.hasRevealed) return;
      activePointerId = pointerId;
      this.isDragging = true;
      this.pointerMoved = false;
      this.spinVelocity = 0;
      this.dragStart = { x: clientX, y: clientY };
      this.prevPointer = { x: clientX, y: clientY };
    };

    const moveDrag = (clientX, clientY, pointerId = null) => {
      if (!this.isDragging) return;
      if (activePointerId !== null && pointerId !== null && pointerId !== activePointerId) return;
      const dx = clientX - this.prevPointer.x;
      const dy = clientY - this.prevPointer.y;
      this.prevPointer = { x: clientX, y: clientY };

      if (Math.hypot(clientX - this.dragStart.x, clientY - this.dragStart.y) > 8) {
        this.pointerMoved = true;
      }

      // Immediate 0px response — rotates smoothly from the very first pixel of drag
      this.targetRotY += dx * 0.013;
      this.targetRotX = Math.max(-0.58, Math.min(1.48, this.targetRotX + dy * 0.011));
      this.spinVelocity = dx * 0.013;
    };

    const finishDrag = (clientX, clientY, pointerId = null) => {
      if (!this.isDragging) return;
      if (activePointerId !== null && pointerId !== null && pointerId !== activePointerId) return;
      this.isDragging = false;
      activePointerId = null;
      if (!this.pointerMoved) {
        this._handleTap(clientX, clientY);
      }
    };

    window.addEventListener("pointerdown", (e) => {
      if (!this.hasRevealed) return;
      if (e.target && e.target.closest && (e.target.closest("#topControls") || e.target.closest("#envelopeOverlay"))) {
        return;
      }
      startDrag(e.clientX, e.clientY, e.pointerId);
    });

    window.addEventListener("pointermove", (e) => {
      moveDrag(e.clientX, e.clientY, e.pointerId);
    });

    window.addEventListener("pointerup", (e) => {
      finishDrag(e.clientX, e.clientY, e.pointerId);
    });

    window.addEventListener("pointercancel", () => {
      this.isDragging = false;
      activePointerId = null;
    });
  }

  _handleTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.bouquetPivot.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);

    if (hits.length > 0) {
      const item = hits[0].object.userData.flowerItem;
      if (item) {
        item.tapTimer = 1.0;
        if (this.onFlowerTap) this.onFlowerTap(clientX, clientY, item.name);
        return;
      }
    }

    // Gentle petal sparkle even if tapping the wrapper/background near the bouquet
    if (this.onFlowerTap) this.onFlowerTap(clientX, clientY, null);
  }

  _handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const width = Math.max(1, parent.clientWidth);
    const height = Math.max(1, parent.clientHeight);
    this.camera.aspect = width / height;

    const isNarrow = width < 520;
    this.camera.position.set(0, isNarrow ? 4.5 : 4.1, isNarrow ? 17.6 : 15.6);
    this.camera.lookAt(0, 0.45, 0);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  _easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  _easeOutBack(t) {
    const c1 = 1.5;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  _updateBloom(dt) {
    if (!this.animating) return;
    this.bloomElapsed += dt;
    const t = this.bloomElapsed;

    const wrapP = Math.max(0, Math.min(1, t / 0.95));
    if (wrapP > 0) {
      this.wrapGroup.visible = true;
      const e = this._easeOutCubic(wrapP);
      this.wrapGroup.scale.set(0.84 + 0.16 * e, 0.78 + 0.22 * e, 0.84 + 0.16 * e);
      this.wrapGroup.position.y = -0.35 - 0.75 * (1 - e);
    }

    this.stemItems.forEach(({ mesh, delay }) => {
      const p = Math.max(0, Math.min(1, (t - delay) / 0.9));
      if (p > 0) {
        mesh.visible = true;
        mesh.scale.set(1, Math.max(0.001, this._easeOutCubic(p)), 1);
      }
    });

    this.foliageItems.forEach(({ group, delay }) => {
      const p = Math.max(0, Math.min(1, (t - delay) / 0.85));
      if (p > 0) {
        group.visible = true;
        group.scale.setScalar(Math.max(0.001, this._easeOutBack(p)));
      }
    });

    let allDone = true;
    this.flowerItems.forEach((item) => {
      const p = Math.max(0, Math.min(1, (t - item.delay) / 0.95));
      if (p < 1) allDone = false;
      if (p > 0) {
        item.group.visible = true;
        const sc = Math.max(0.001, this._easeOutBack(p)) * item.baseScale;
        item.group.scale.setScalar(sc);

        const openEase = this._easeOutCubic(p);
        const petals = item.group.userData.animatedPetals || [];
        petals.forEach((mesh) => {
          const closed = mesh.userData.closedTilt;
          const open = mesh.userData.targetTilt;
          mesh.rotation.x = closed + (open - closed) * openEase;
        });
      }
    });

    if (allDone && t > 2.8) {
      this.animating = false;
      this.livingActive = true;
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this._updateBloom(dt);

    if (this.hasRevealed && !this.isDragging) {
      if (this.autoRotate) {
        this.targetRotY += dt * 0.36;
      }
      this.targetRotY += this.spinVelocity;
      this.spinVelocity *= 0.92;
    }

    this.rotY += (this.targetRotY - this.rotY) * Math.min(1, dt * 11.5);
    this.rotX += (this.targetRotX - this.rotX) * Math.min(1, dt * 11.5);

    this.bouquetPivot.rotation.y = this.rotY;
    this.bouquetPivot.rotation.x = this.rotX;

    if (this.hasRevealed) {
      this.bouquetPivot.position.y = Math.sin(elapsed * 1.15) * 0.09;
    }

    this.flowerItems.forEach((item) => {
      if (item.tapTimer > 0) {
        item.tapTimer = Math.max(0, item.tapTimer - dt * 1.5);
        const bounce = 1 + Math.sin(item.tapTimer * Math.PI * 2.5) * 0.28 * item.tapTimer;
        item.group.scale.setScalar(item.baseScale * bounce);
      } else if (this.livingActive) {
        const pulse = 1 + Math.sin(elapsed * 1.7 + item.swayPhase) * 0.014;
        item.group.scale.setScalar(item.baseScale * pulse);
      }
    });

    this.renderer.render(this.scene, this.camera);
  }
}

// =========================================================
// 5. Ambient & Interactive Falling Petals Canvas
// =========================================================
class PetalCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.petals = [];
    this.stars = [];
    this.ambientActive = false;
    this.colors = ["#FADADD", "#F5B8C6", "#F6B48F", "#FCE08B", "#D7B7EC", "#BDD3F7", "#FFF7EE", "#F0949E"];
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this._loop();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._initStars();
  }

  _initStars() {
    // Full-screen twinkling & gently drifting white dots
    const area = this.w * this.h;
    const targetCount = Math.max(120, Math.min(280, Math.floor(area / 5500)));
    this.stars = [];
    for (let i = 0; i < targetCount; i++) {
      this.stars.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.06 - Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.025,
        baseAlpha: 0.35 + Math.random() * 0.6,
      });
    }
  }

  _drawStars() {
    const ctx = this.ctx;
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.phase += s.speed;
      s.x += s.vx;
      s.y += s.vy;

      // Wrap seamlessly around full viewport
      if (s.y < -6) {
        s.y = this.h + 6;
        s.x = Math.random() * this.w;
      }
      if (s.x < -6) s.x = this.w + 6;
      if (s.x > this.w + 6) s.x = -6;

      const twinkle = 0.55 + 0.45 * Math.sin(s.phase);
      const alpha = s.baseAlpha * twinkle;

      // Soft outer glow
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.18).toFixed(3)})`;
      ctx.fill();

      // Crisp bright white dot core
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
  }

  startAmbient() {
    this.ambientActive = true;
  }

  burst(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 1.2 + Math.random() * 2.6;
      this.petals.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 5.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.09,
        alpha: 0.94,
        life: 0,
        maxLife: 95 + Math.random() * 55,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        isBurst: true,
      });
    }
  }

  _spawnAmbient() {
    this.petals.push({
      x: Math.random() * this.w,
      y: -20,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.45 + Math.random() * 0.55,
      size: 5.5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.3,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      isBurst: false,
    });
  }

  _drawPetal(p) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;

    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.65, s * 0.9, s * 0.55, 0, s);
    ctx.bezierCurveTo(-s * 0.9, s * 0.55, -s * 0.85, -s * 0.65, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  _loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // Full-screen twinkling white dots
    this._drawStars();

    if (this.ambientActive && this.petals.length < 24 && Math.random() < 0.035) {
      this._spawnAmbient();
    }

    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      if (p.isBurst) {
        p.life += 1;
        p.vx *= 0.985;
        p.vy += 0.035;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        p.alpha = Math.max(0, 0.94 * (1 - p.life / p.maxLife));
        if (p.life >= p.maxLife) {
          this.petals.splice(i, 1);
          continue;
        }
      } else {
        p.swayPhase += 0.02;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > this.h + 30) {
          this.petals.splice(i, 1);
          continue;
        }
      }
      this._drawPetal(p);
    }

    requestAnimationFrame(() => this._loop());
  }
}

// =========================================================
// 6. Main App Controller
// =========================================================
const canvas3d = document.getElementById("bouquet3dCanvas");
const openTrigger = document.getElementById("openTrigger");
const caption = document.getElementById("bouquetCaption");
const dragHint = document.getElementById("dragHint");
const topControls = document.getElementById("topControls");
const rotateToggle = document.getElementById("rotateToggle");
const audioToggle = document.getElementById("audioToggle");
const replayBtn = document.getElementById("replayBtn");

const petalCanvas = new PetalCanvas(document.getElementById("petalCanvas"));
const audio = new window.SoftBotanicalAudio();
function showFlowerToast(x, y, label) {
  const toast = document.createElement("div");
  toast.className = "flower-toast";
  toast.textContent = label;
  toast.style.left = `${x}px`;
  toast.style.top = `${y}px`;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 1400);
}

const bouquet3D = new Bouquet3DScene(canvas3d, (x, y, flowerName) => {
  petalCanvas.burst(x, y, flowerName ? 28 : 12);
  if (flowerName) {
    audio.playChime();
    showFlowerToast(x, y, flowerName);
  }
});

let hasOpened = false;
let timers = [];

function clearTimers() {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
}

function schedule(fn, ms) {
  timers.push(window.setTimeout(fn, ms));
}

function runBloomSequence(initialDelay = 420) {
  clearTimers();
  caption.classList.remove("is-visible");
  dragHint.classList.remove("is-visible");

  schedule(() => {
    bouquet3D.startBloom();
  }, initialDelay);

  schedule(() => {
    caption.classList.add("is-visible");
    dragHint.classList.add("is-visible");
    petalCanvas.startAmbient();
  }, initialDelay + 2100);
}

function openBouquet() {
  if (hasOpened) return;
  hasOpened = true;

  audio.start();

  const sealRect = openTrigger.getBoundingClientRect();
  petalCanvas.burst(sealRect.left + sealRect.width / 2, sealRect.top + sealRect.height * 0.44, 18);

  document.body.classList.remove("state-sealed");
  document.body.classList.add("state-opening");

  runBloomSequence(380);

  // Use a dedicated timer so runBloomSequence()'s clearTimers() can never cancel it
  window.setTimeout(() => {
    document.body.classList.remove("state-opening");
    document.body.classList.add("state-opened");
    topControls.setAttribute("aria-hidden", "false");
  }, 950);
}

openTrigger.addEventListener("click", openBouquet);

rotateToggle.addEventListener("click", () => {
  const isSpinning = bouquet3D.toggleAutoRotate();
  rotateToggle.classList.toggle("is-paused", !isSpinning);
});

audioToggle.addEventListener("click", () => {
  const muted = audio.toggleMute();
  audioToggle.classList.toggle("is-muted", muted);
});

replayBtn.addEventListener("click", () => {
  runBloomSequence(80);
});
