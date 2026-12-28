import * as THREE from "three";
import { glyphs } from "./data/glyphs";

// Builds a vesicle model. Molecules are authored in nanometres and scaled to the vesicle's typical
// diameter, so membrane thickness and protein sizes are true to scale whenever they would stay visible.

// Seeded RNG so every vesicle always draws the same way.
function rng(seed) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, ...o });
const mesh = (g, m) => new THREE.Mesh(g, m);
const tube = (pts, rad, m, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(8, pts.length * 3), rad, 5, closed), m);

export const BILAYER_NM = 5;
const R = 10;
const MIN_MU = 0.09; // smallest units-per-nm at which a 5 nm protein is still visible

// Molecular-surface-like blob: a sphere displaced by low-frequency noise.
function lumpGeo(rx, ry, rz, r) {
  const g = new THREE.SphereGeometry(1, 12, 9);
  const p = g.attributes.position;
  const a = r() * 6.28, b = r() * 6.28, c = r() * 6.28;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.13 * Math.sin(3.1 * x + a) * Math.cos(2.7 * y + b) + 0.1 * Math.sin(4.3 * z + c) + 0.07 * Math.sin(5.2 * y + a + c);
    p.setXYZ(i, x * k * rx, y * k * ry, z * k * rz);
  }
  g.computeVertexNormals();
  return g;
}

// One molecule, in nm. Surface molecules: y = 0 is the outer membrane surface, +y points out,
// transmembrane parts reach down to y = -5. Lumen molecules are centred on the origin.
function makeGlyph(def, r) {
  const g = new THREE.Group();
  const m = mat(def.color);
  const dark = mat(new THREE.Color(def.color).multiplyScalar(0.72));
  const add = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), g.add(o), o);
  const L = (rx, ry, rz, x = 0, y = 0, z = 0, mm = m) => add(mesh(lumpGeo(rx, ry, rz, r), mm), x, y, z);
  const helix = (x = 0, z = 0, tilt = 0) => {
    const o = add(mesh(new THREE.CylinderGeometry(0.55, 0.55, BILAYER_NM + 0.6, 7), dark), x, -BILAYER_NM / 2, z);
    o.rotation.z = tilt;
    return o;
  };
  const wavy = (len, rad, mm = m, amp = 0.9, base = V(0, 0, 0), dir = UP) => {
    const pts = [], n = Math.max(4, Math.round(len / 2.5));
    const side = V(1, 0, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir));
    const side2 = side.clone().cross(dir);
    const ph = r() * 6.28;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push(base.clone().addScaledVector(dir, t * len).addScaledVector(side, Math.sin(t * 5 + ph) * amp * t).addScaledVector(side2, Math.cos(t * 4 + ph) * amp * t));
    }
    return g.add(tube(pts, rad, mm));
  };
  const h = def.nm;
  switch (def.shape) {
    case "tetra": // four transmembrane helices and the large extracellular loop
      for (let i = 0; i < 4; i++) helix(Math.cos(i * 1.57 + 0.7) * 0.85, Math.sin(i * 1.57 + 0.7) * 0.85);
      L(1.7, 1.5, 1.4, 0.3, 1.9, 0);
      L(0.9, 0.8, 0.9, -1.1, 0.9, 0.4);
      break;
    case "dimer": // integrin heterodimer: two legs and a ligand-binding headpiece
      for (const s of [-1, 1]) {
        helix(s * 0.9, 0);
        L(1.2, 1.9, 1.2, s * 1.0, 2.2, 0, dark);
        L(1.2, 2.0, 1.2, s * 1.3, 6, 0.4);
        L(1.3, 2.0, 1.2, s * 1.2, 10, 0.2, dark);
      }
      L(3.1, 2.4, 2.9, -1.9, 14.6, 0);
      L(2.5, 2.3, 2.4, 2.4, 14.8, 0.3, dark);
      L(1.6, 1.5, 1.6, 3.4, 17.6, -0.4);
      break;
    case "ychain": // MHC-like: membrane-proximal Ig domains under a peptide-binding platform
      helix(-0.8, 0);
      if (def.place === "surface") helix(0.9, 0.2);
      L(1.5, 1.7, 1.4, -1.3, 2, 0, dark);
      L(1.4, 1.6, 1.4, 1.4, 2.1, 0.2, dark);
      L(2.9, 1.5, 1.9, 0, 5.2, 0);
      L(1.0, 0.45, 0.45, 0, 6.6, 0, mat("#ffffff"));
      break;
    case "patch": { // a raft of flipped phosphatidylserine headgroups
      const pm = mat(def.color, { emissive: def.color, emissiveIntensity: 0.45 });
      const geo = new THREE.SphereGeometry(0.5, 8, 6);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, d = 0.42 * Math.sqrt(i);
        add(mesh(geo, pm), Math.cos(a) * d, 0.22, Math.sin(a) * d);
      }
      break;
    }
    case "brush": // proteoglycan core protein carrying long heparan sulfate chains
      helix();
      L(1.3, 2.2, 1.3, 0, 2.4, 0, dark);
      L(1.2, 2.0, 1.2, 0.4, 6, 0.2, dark);
      for (let i = 0; i < 3; i++) wavy(h - 8, 0.38, m, 3.4, V(0.3, 4 + i * 1.6, 0), V(Math.cos(i * 2.1) * 0.55, 1, Math.sin(i * 2.1) * 0.55).normalize());
      break;
    case "rod": { // fibronectin-like string of modules lying along the surface
      for (let i = 0; i < 9; i++) {
        const t = (i - 4) / 4;
        L(1.7, 1.4, 1.5, t * 13, 1.6 + (1 - t * t) * 2.2, Math.sin(i * 1.3) * 1.2, i % 2 ? dark : m);
      }
      break;
    }
    case "stalk": { // chain of Ig-like domains on a transmembrane anchor
      helix();
      if (h <= 6) for (let i = 0; i < 4; i++) helix(Math.cos(i * 1.57) * 1.1, Math.sin(i * 1.57) * 1.1);
      const n = Math.max(1, Math.round(h / 4));
      for (let i = 0; i < n; i++) L(1.35, 2.05, 1.3, Math.sin(i * 1.1) * 0.9, 2 + i * 3.9, Math.cos(i * 1.7) * 0.6, i % 2 ? dark : m);
      break;
    }
    case "cone": // trimeric class-I-like fusogen
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094, c = Math.cos(a), s = Math.sin(a);
        helix(c * 0.9, s * 0.9);
        L(1.3, 2.6, 1.3, c * 1.1, 2.6, s * 1.1, dark);
        L(1.6, 2.4, 1.6, c * 1.7, 6.6, s * 1.7);
        L(1.8, 1.9, 1.8, c * 2.1, 10, s * 2.1);
      }
      break;
    case "ring": // hexameric hemichannel spanning the bilayer
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        L(1.25, 4, 1.25, Math.cos(a) * 2.5, -1.6, Math.sin(a) * 2.5, i % 2 ? dark : m);
      }
      break;
    case "bristle": // short glycan or O-antigen chains
      for (let i = 0; i < 4; i++) {
        const b = V(Math.cos(i * 1.6) * 1.2, 0, Math.sin(i * 1.6) * 1.2);
        wavy(h * (0.7 + r() * 0.3), 0.32, m, 1.1, b, V(b.x * 0.15, 1, b.z * 0.15).normalize());
        add(mesh(new THREE.SphereGeometry(0.6, 6, 5), dark), b.x, 0.2, b.z);
      }
      break;
    case "blob": { // peripheral protein sitting on the surface
      const k = h / 4;
      L(1.9 * k, 1.6 * k, 1.7 * k, 0, 1.7 * k, 0);
      L(1.3 * k, 1.2 * k, 1.2 * k, 1.6 * k, 1.3 * k, 0.5 * k, dark);
      break;
    }
    case "rna": // ~22 nt small RNA
      wavy(h, 0.5, m, 1.5, V(0, -h / 2, 0));
      break;
    case "mrna": { // long RNA folded into a loose coil
      const pts = [];
      let p = V(0, 0, 0);
      for (let i = 0; i < 34; i++) {
        p = p.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(h * 0.42));
        if (p.length() > h / 2) p.multiplyScalar((h / 2) / p.length() * 0.8);
        pts.push(p);
      }
      g.add(tube(pts, 0.55, m));
      break;
    }
    case "dna": { // B-form duplex, 2 nm wide, 3.4 nm per turn
      for (const ph of [0, Math.PI * 0.8]) {
        const pts = [];
        for (let i = 0; i <= 70; i++) {
          const y = (i / 70 - 0.5) * h, a = (y / 3.4) * 6.283 + ph;
          pts.push(V(Math.cos(a) * 0.9, y, Math.sin(a) * 0.9));
        }
        g.add(tube(pts, 0.35, ph ? dark : m));
      }
      break;
    }
    case "circle": { // compacted circular mtDNA nucleoid
      const pts = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283, rad = h * (0.32 + 0.12 * Math.sin(a * 5));
        pts.push(V(Math.cos(a) * rad, Math.sin(a * 3) * h * 0.12, Math.sin(a) * rad));
      }
      g.add(tube(pts, h * 0.035, m, true));
      for (let i = 0; i < 5; i++) L(h * 0.07, h * 0.07, h * 0.07, pts[i * 8].x, pts[i * 8].y, pts[i * 8].z, dark);
      break;
    }
    case "globule": {
      const k = h / 5;
      L(2.4 * k, 2.1 * k, 2.2 * k);
      if (h > 6) L(1.7 * k, 1.5 * k, 1.6 * k, 2 * k, 1 * k, 0.6 * k, dark);
      break;
    }
    case "enzyme": // tetramer
      for (let i = 0; i < 4; i++) L(2.3, 2.2, 2.2, i < 2 ? (i ? 2 : -2) : 0, i < 2 ? -1.4 : 1.4, i < 2 ? 0 : i === 2 ? 2 : -2, i % 2 ? dark : m);
      break;
    case "fibril": // twisted pair of amyloid protofilaments, ~10 nm wide
      for (const ph of [0, Math.PI]) {
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const y = (i / 24 - 0.5) * h, a = (y / 22) * 6.283 + ph;
          pts.push(V(Math.cos(a) * 2.4, y, Math.sin(a) * 2.4));
        }
        g.add(tube(pts, 2.5, ph ? dark : m));
      }
      break;
    case "mito": { // outer membrane with folded cristae inside
      const o = add(mesh(new THREE.CapsuleGeometry(h * 0.25, h * 0.5, 8, 18), mat(def.color, { transparent: true, opacity: 0.5, depthWrite: false })));
      o.rotation.z = 1.5708;
      const pts = [];
      for (let i = 0; i < 16; i++) pts.push(V((i - 7.5) * h * 0.052, (i % 2 ? 1 : -1) * h * 0.15, Math.sin(i) * h * 0.05));
      g.add(tube(pts, h * 0.035, mat("#ffd9b8")));
      break;
    }
    case "chromatin": { // nucleosomes (11 nm discs) on linker DNA
      const pts = [], geo = new THREE.CylinderGeometry(5.5, 5.5, 5.5, 12);
      for (let i = 0; i < 5; i++) {
        const p = V((i - 2) * 11.5, Math.sin(i * 2) * 5, Math.cos(i * 2.4) * 5);
        pts.push(p);
        add(mesh(geo, i % 2 ? dark : m), p.x, p.y, p.z).rotation.set(r() * 3, r() * 3, 0);
      }
      g.add(tube(pts, 1, mat("#d7e6ff")));
      break;
    }
    case "ilv": // intraluminal vesicle with its own bilayer
      g.add(mesh(new THREE.SphereGeometry(h / 2, 20, 14), mat(def.color, { transparent: true, opacity: 0.45, depthWrite: false })));
      for (let i = 0; i < 4; i++) L(h * 0.07, h * 0.07, h * 0.07, (r() - 0.5) * h * 0.5, (r() - 0.5) * h * 0.5, (r() - 0.5) * h * 0.5, mat("#ffe066"));
      break;
    case "capsid":
      g.add(mesh(new THREE.IcosahedronGeometry(h / 2, 1), mat(def.color, { flatShading: true })));
      break;
    case "crystal": { // needle-like mineral crystallites
      const geo = new THREE.OctahedronGeometry(1, 0);
      for (let i = 0; i < 6; i++) {
        const o = add(mesh(geo, mat(def.color, { flatShading: true, roughness: 0.3 })), (r() - 0.5) * 8, (r() - 0.5) * 8, (r() - 0.5) * 8);
        o.scale.set(2.2, h * (0.3 + r() * 0.2), 2.2);
        o.rotation.set(r() * 3, r() * 3, r() * 3);
      }
      break;
    }
    case "organelle": // stacked cisternae
      for (let i = 0; i < 4; i++) L(h * (0.5 - i * 0.05), h * 0.07, h * 0.3, 0, (i - 1.5) * h * 0.2, 0, i % 2 ? dark : m);
      break;
    case "drug": // small molecule, drawn as a ring system
      g.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.35, 6), mat(def.color, { emissive: def.color, emissiveIntensity: 0.5 })));
      break;
    case "lipid":
      g.add(mesh(new THREE.SphereGeometry(h / 2, 24, 16), mat(def.color, { roughness: 0.2 })));
      break;
    case "filament": { // two-start helix of actin-like subunits
      const geo = lumpGeo(2.8, 2.8, 2.8, r), n = Math.round(h / 2.75);
      for (let i = 0; i < n; i++) add(mesh(geo, i % 2 ? dark : m), Math.cos(i * 2.9) * 1.6, (i - n / 2) * 2.75, Math.sin(i * 2.9) * 1.6);
      break;
    }
    default:
      L(2.4, 2.2, 2.2);
  }
  return g;
}

function fibonacci(n, off = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, rad = Math.sqrt(1 - y * y), t = i * 2.39996 + off;
    pts.push(V(Math.cos(t) * rad, y, Math.sin(t) * rad));
  }
  return pts;
}

// The cutaway removes the wedge x>0 && z>0 from membranes.
const inCut = (p) => p.x > 0.02 && p.z > 0.02;

// Scale facts for a vesicle: nm per scene unit, molecular enlargement and drawn bilayer thickness.
export function scaleOf(v) {
  const kind = v.viz?.membrane || "bilayer";
  const typical = Math.sqrt(v.size.lo * v.size.hi);
  const nmPerUnit = typical / (2 * R);
  const mu = Math.max(1 / nmPerUnit, MIN_MU);
  const enlarge = mu * nmPerUnit;
  return { kind, typical, nmPerUnit, mu, enlarge: enlarge > 1.05 ? enlarge : 1, thickness: (kind === "monolayer" ? BILAYER_NM / 2 : BILAYER_NM) * mu };
}

export function buildVesicle(v, { cut, crowd = true } = {}) {
  const root = new THREE.Group();
  const r = rng(v.id);
  const sc = scaleOf(v);
  const { kind, mu, nmPerUnit, thickness: t } = sc;
  const doCut = cut && kind !== "none";
  // Clipping the intersection of the two half-spaces removes the x>0, z>0 wedge.
  const planes = doCut ? [new THREE.Plane(V(-1, 0, 0), 0), new THREE.Plane(V(0, 0, -1), 0)] : [];
  const psExposed = v.viz?.ps ?? (v.surface.some((x) => x.glyph === "ps") ? 0.2 : 0);
  const dimmable = [];

  const shell = (rad, color) => {
    const o = mesh(new THREE.SphereGeometry(rad, 64, 48), new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide, clippingPlanes: planes, clipIntersection: true }));
    o.userData.membrane = true;
    root.add(o);
  };
  // Lipid headgroups as instanced beads. Real spacing is ~0.8 nm; capped so large vesicles stay drawable.
  const leaflet = (rad, base, mix, cap = 16000) => {
    const spacing = Math.max(0.8 * mu, Math.sqrt((4 * Math.PI * rad * rad) / cap));
    // Beads far larger than a lipid would misrepresent the membrane: draw a smooth sheet instead.
    if (spacing > 0.8 * mu * 2.7) {
      shell(rad, base);
      return 0;
    }
    const n = Math.round((4 * Math.PI * rad * rad) / (spacing * spacing));
    const pts = fibonacci(n, r() * 6.28).filter((p) => !doCut || !inCut(p));
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(spacing * 0.56, n > 6000 ? 0 : 1), new THREE.MeshStandardMaterial({ roughness: 0.65 }), pts.length);
    const d = new THREE.Object3D(), col = new THREE.Color();
    pts.forEach((p, i) => {
      d.position.copy(p).multiplyScalar(rad + (r() - 0.5) * spacing * 0.25);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
      const x = r();
      let acc = 0, c = base;
      for (const [frac, color] of mix) if (x < (acc += frac)) { c = color; break; }
      im.setColorAt(i, col.set(c).offsetHSL(0, 0, (r() - 0.5) * 0.07));
    });
    im.raycast = () => {};
    im.userData.membrane = true;
    root.add(im);
    return spacing;
  };
  // Solid cross-section on the two cut faces.
  const cutFace = (rOut, rIn, color) => {
    if (!doCut) return;
    for (const rot of [0, -Math.PI / 2]) {
      const o = mesh(new THREE.RingGeometry(rIn, rOut, 64, 1, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide }));
      o.rotation.y = rot;
      o.userData.membrane = true;
      root.add(o);
    }
  };
  const PS = "#ff86d0";
  const bilayer = (rad, outer, tail, cap) => {
    const sp = leaflet(rad, outer, rad === R && psExposed ? [[psExposed * 0.5, PS], [0.2, "#b9c6d8"]] : [[0.2, "#b9c6d8"]], cap);
    // Inner leaflet carries most phosphatidylserine and phosphatidylethanolamine.
    leaflet(rad - t, "#7d8fa8", [[0.3, "#c77fae"], [0.25, "#9db0c8"]], cap);
    if (sp) {
      shell(rad - sp * 0.3, tail);
      shell(rad - t + sp * 0.3, tail);
    }
    cutFace(rad - sp * 0.3, rad - t + sp * 0.3, tail);
  };

  let inner = R * 0.92;
  const bumps = [];
  if (kind === "monolayer") {
    // Lipoprotein: one phospholipid leaflet around a neutral-lipid core.
    leaflet(R, "#c9b678", [[0.25, "#e9dca6"]]);
    const core = mesh(new THREE.SphereGeometry(R - t * 0.5, 48, 32), mat("#f0d27c", { roughness: 0.3 }));
    core.userData.core = true;
    root.add(core);
  } else if (kind !== "none") {
    const outer = kind === "bacterial" ? "#d2bf5e" : "#93a6c0";
    bilayer(R, outer, "#e3d3a2", 16000);
    inner = R - t;
    if (kind === "double") {
      bilayer(R * 0.74, "#c48a5c", "#ecd2b4", 9000);
      inner = R * 0.74 - t;
    }
    const shape = v.viz?.shape;
    if (shape === "blebby" || shape === "beads") {
      const n = shape === "beads" ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const d = shape === "beads" ? V(-1, 0.15 * i, -0.3) : V(r() - 1, r() - 0.5, r() - 1);
        const br = R * (shape === "beads" ? 0.42 - i * 0.07 : 0.22 + r() * 0.2);
        const b = mesh(new THREE.SphereGeometry(br, 28, 20), mat(outer, { roughness: 0.85 }));
        b.position.copy(d.normalize().multiplyScalar(shape === "beads" ? R * (1.25 + i * 0.72) : R * 0.95));
        b.userData.membrane = true;
        bumps.push(b);
        root.add(b);
      }
    }
    if (shape === "tether") {
      const tt = mesh(new THREE.CylinderGeometry(0.35, 0.35, R * 2.4, 10), mat(outer));
      tt.position.set(-R * 1.9, -R * 0.6, 0);
      tt.rotation.z = -1.15;
      root.add(tt);
    }
  }
  inner = Math.max(inner, R * 0.3);

  const entry = (item, where) => ({ item, def: glyphs[item.glyph], where, objects: [], count: 1, scale: mu });
  const surf = v.surface.map((s) => entry(s, "surface"));
  const lum = v.lumen.map((s) => entry(s, "lumen"));
  if (v.viz?.ps && !v.surface.some((x) => x.glyph === "ps")) surf.push({ ...entry({ label: "Phosphatidylserine on the outer leaflet", glyph: "ps", n: Math.max(1, Math.round(v.viz.ps * 8)) }, "surface"), implicit: true });

  // Surface copies: proportional to emphasis, limited by the membrane area the footprints can cover.
  const area = 4 * Math.PI * R * R * (kind === "none" ? 0.25 : 0.4);
  let used = 0;
  for (const s of surf) {
    if (s.def.shape === "patch") s.scale = Math.max(mu, 0.5);
    s.foot = Math.max(s.def.w * s.scale, 0.45);
    s.want = Math.max(1, s.item.n * 5);
    used += s.want * s.foot * s.foot;
  }
  let k = Math.min(1, area / (used || 1));
  k = Math.min(k, 300 / (surf.reduce((a, s) => a + s.want * k, 0) || 1) * k);
  surf.forEach((s) => (s.count = Math.max(1, Math.round(s.want * k))));
  const pts = fibonacci(Math.max(surf.reduce((a, s) => a + s.count, 0), 1), r() * 6.28);
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  let pi = 0, reach = 0;
  for (const s of surf) {
    const variants = [0, 1].map(() => makeGlyph(s.def, r));
    const rad = kind === "none" ? R * 0.6 : R;
    reach = Math.max(reach, s.def.shape === "patch" ? 0 : s.def.nm * s.scale);
    for (let i = 0; i < s.count; i++) {
      const n = pts[pi++];
      const o = variants[i % 2].clone();
      o.position.copy(n).multiplyScalar(rad);
      o.quaternion.setFromUnitVectors(UP, n);
      o.rotateY(r() * 6.28);
      o.scale.setScalar(s.scale);
      o.userData.cuttable = kind !== "none";
      s.objects.push(o);
      root.add(o);
    }
  }

  // Lumen cargo: organelle-scale bodies at vesicle scale, molecules at molecular scale, both capped to fit.
  const volume = (4 / 3) * Math.PI * inner ** 3 * 0.3;
  used = 0;
  for (const s of lum) {
    let size = s.def.body ? Math.max(s.def.nm / nmPerUnit, 1.2) : s.def.nm * mu;
    size = Math.min(size, inner * 1.15);
    s.size = size;
    s.scale = size / s.def.nm;
    s.want = Math.max(1, s.item.n * (s.def.body ? 1 : 6));
    used += s.want * size ** 3 * 0.3;
  }
  k = Math.min(1, volume / (used || 1));
  k = Math.min(k, 280 / (lum.reduce((a, s) => a + s.want * k, 0) || 1) * k);
  lum.forEach((s) => (s.count = Math.max(1, Math.round(s.want * k))));
  const placed = [];
  const spot = (size) => {
    const lim = Math.max(inner - size * 0.5, 0);
    let best = V(0, 0, 0), bestGap = -Infinity;
    for (let tries = 0; tries < 24; tries++) {
      let p;
      do p = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
      while (p.length() > 1);
      p.multiplyScalar(lim);
      let gap = Infinity;
      for (const q of placed) gap = Math.min(gap, p.distanceTo(q.p) - (q.s + size) * 0.38);
      if (gap > bestGap) { bestGap = gap; best = p; }
      if (gap > 0) break;
    }
    placed.push({ p: best, s: size });
    return best;
  };
  // Place the largest things first so small cargo fills the gaps between them.
  for (const s of [...lum].sort((a, b) => b.size - a.size)) {
    const variants = [0, 1, 2].map(() => makeGlyph(s.def, r));
    for (let i = 0; i < s.count; i++) {
      const o = variants[i % 3].clone();
      if (kind === "monolayer" && s.def.body) {
        // The neutral-lipid core is the cargo: draw it once, filling the particle under the monolayer.
        if (i) continue;
        o.scale.setScalar((2 * (R - t * 0.45)) / s.def.nm);
        s.objects.push(o);
        root.add(o);
        continue;
      }
      if (kind === "monolayer") {
        // Apolipoproteins wrap the particle surface rather than sitting in the lipid core.
        const n = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
        o.position.copy(n).multiplyScalar(R + s.size * 0.3);
        o.quaternion.setFromUnitVectors(UP, n);
      } else {
        o.position.copy(spot(s.size));
        o.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28);
      }
      o.scale.setScalar(s.scale);
      s.objects.push(o);
      root.add(o);
    }
  }

  // Background crowding: the unlisted bulk of cytosolic protein, ~5 nm each.
  if (crowd && kind !== "monolayer" && kind !== "none") {
    const pr = 2.6 * mu;
    const n = Math.min(650, Math.round((volume / 0.3) * 0.07 / ((4 / 3) * Math.PI * pr ** 3)));
    if (n > 0) {
      const m = new THREE.MeshStandardMaterial({ color: "#6f7f96", roughness: 0.9, transparent: true, opacity: 0.3, depthWrite: false });
      const im = new THREE.InstancedMesh(lumpGeo(pr, pr * 0.85, pr * 0.9, r), m, n);
      const d = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        do d.position.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
        while (d.position.length() > 1);
        d.position.multiplyScalar(inner - pr);
        d.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      im.raycast = () => {};
      im.userData.crowd = true;
      dimmable.push(m);
      root.add(im);
    }
  }

  const items = [...surf, ...lum];
  items.forEach((s, idx) => s.objects.forEach((o) => o.traverse((c) => (c.userData.item = idx))));
  if (doCut) root.traverse((o) => { if (o.userData.cuttable && inCut(o.position)) o.visible = false; });
  if (doCut) bumps.forEach((b) => (b.visible = !inCut(b.position)));
  // Keep at least one copy of every surface marker visible in cutaway mode.
  if (doCut) surf.forEach((s) => { if (!s.objects.some((o) => o.visible)) s.objects[0].visible = true; });
  const shapeReach = v.viz?.shape === "beads" ? R * 0.9 : v.viz?.shape === "tether" ? R * 1.6 : 0;
  return { root, items, R, dimmable, planes, scale: sc, extent: Math.max(R + reach, R + shapeReach, R * 1.05) };
}
