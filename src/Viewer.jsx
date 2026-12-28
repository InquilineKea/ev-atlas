import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RotateCcw, Pause, Play, Scissors, Tag } from "lucide-react";
import { glyphs } from "./data/glyphs";

// Seeded RNG so every vesicle always draws the same way.
function rng(seed) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...o });
const mesh = (g, m) => new THREE.Mesh(g, m);
function tube(points, r, m, closed = false) {
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), points.length * 4, r, 6, closed), m);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Schematic glyph, roughly unit sized, +Y pointing away from the membrane.
function makeGlyph(shape, color, r) {
  const g = new THREE.Group();
  const m = mat(color);
  const add = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), g.add(o), o);
  const cyl = (rad, h) => new THREE.CylinderGeometry(rad, rad, h, 8);
  switch (shape) {
    case "tetra":
      for (let i = 0; i < 4; i++) add(mesh(cyl(0.16, 1.1), m), Math.cos(i * 1.57) * 0.2, 0, Math.sin(i * 1.57) * 0.2);
      add(mesh(new THREE.SphereGeometry(0.34, 10, 8), m), 0, 0.6, 0);
      break;
    case "dimer":
      for (const s of [-1, 1]) {
        add(mesh(cyl(0.11, 1.5), m), s * 0.2, 0.4, 0).rotation.z = -s * 0.15;
        add(mesh(new THREE.SphereGeometry(0.3, 10, 8), m), s * 0.3, 1.25, 0);
      }
      break;
    case "ychain":
      add(mesh(cyl(0.12, 1), m), 0, 0.2, 0);
      for (const s of [-1, 1]) add(mesh(new THREE.CapsuleGeometry(0.14, 0.6, 3, 8), m), s * 0.3, 1, 0).rotation.z = -s * 0.6;
      add(mesh(new THREE.SphereGeometry(0.13, 8, 6), mat("#ffffff")), 0, 1.15, 0);
      break;
    case "patch":
      add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 14), mat(color, { emissive: color, emissiveIntensity: 0.35 })), 0, 0.05, 0);
      break;
    case "brush":
      add(mesh(cyl(0.12, 0.9), m), 0, 0.2, 0);
      for (let i = 0; i < 5; i++) add(mesh(cyl(0.035, 1.3), m), Math.cos(i * 1.26) * 0.3, 1.1, Math.sin(i * 1.26) * 0.3).rotation.set(Math.sin(i * 1.26) * 0.4, 0, -Math.cos(i * 1.26) * 0.4);
      break;
    case "bristle":
      for (let i = 0; i < 6; i++) {
        add(mesh(cyl(0.035, 1.1), m), Math.cos(i) * 0.28, 0.5, Math.sin(i * 1.7) * 0.28);
        add(mesh(new THREE.SphereGeometry(0.09, 6, 5), m), Math.cos(i) * 0.28, 1.08, Math.sin(i * 1.7) * 0.28);
      }
      break;
    case "rod":
      add(mesh(new THREE.CapsuleGeometry(0.13, 1.9, 3, 8), m), 0, 0.3, 0).rotation.z = 1.35;
      break;
    case "stalk":
      add(mesh(cyl(0.11, 1.2), m), 0, 0.3, 0);
      add(mesh(new THREE.SphereGeometry(0.33, 10, 8), m), 0, 1.05, 0);
      break;
    case "cone":
      add(mesh(new THREE.ConeGeometry(0.36, 1.3, 10), m), 0, 0.65, 0);
      break;
    case "ring":
      add(mesh(new THREE.TorusGeometry(0.4, 0.15, 8, 14), m), 0, 0.1, 0).rotation.x = 1.57;
      break;
    case "blob":
      add(mesh(new THREE.SphereGeometry(0.42, 10, 8), m), 0, 0.42, 0).scale.set(1.2, 0.8, 1);
      break;
    case "rna":
    case "mrna": {
      const n = shape === "rna" ? 5 : 12, pts = [];
      for (let i = 0; i < n; i++) pts.push(V((i - n / 2) * 0.32, Math.sin(i * 1.6 + r() * 6) * 0.3, Math.cos(i * 1.3) * 0.3));
      g.add(tube(pts, shape === "rna" ? 0.07 : 0.06, m));
      break;
    }
    case "dna": {
      for (const ph of [0, Math.PI]) {
        const pts = [];
        for (let i = 0; i < 16; i++) pts.push(V((i - 8) * 0.17, Math.sin(i * 0.8 + ph) * 0.28, Math.cos(i * 0.8 + ph) * 0.28));
        g.add(tube(pts, 0.06, m));
      }
      break;
    }
    case "circle":
      g.add(mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 24), m));
      g.add(mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 24), m));
      break;
    case "enzyme":
      add(mesh(new THREE.SphereGeometry(0.42, 10, 8), m), -0.25, 0, 0);
      add(mesh(new THREE.SphereGeometry(0.34, 10, 8), m), 0.3, 0.1, 0);
      break;
    case "fibril":
      for (let k = 0; k < 4; k++) {
        const pts = [];
        for (let i = 0; i < 10; i++) pts.push(V((i - 5) * 0.34, Math.sin(i * 0.9 + k * 1.57) * 0.16, Math.cos(i * 0.9 + k * 1.57) * 0.16));
        g.add(tube(pts, 0.085, m));
      }
      break;
    case "mito": {
      add(mesh(new THREE.CapsuleGeometry(0.5, 1.1, 6, 14), mat(color, { transparent: true, opacity: 0.55 }))).rotation.z = 1.57;
      const pts = [];
      for (let i = 0; i < 12; i++) pts.push(V((i - 5.5) * 0.15, i % 2 ? 0.28 : -0.28, 0));
      g.add(tube(pts, 0.06, mat("#ffd9b8")));
      break;
    }
    case "chromatin": {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const p = V((i - 2.5) * 0.36, Math.sin(i * 2) * 0.22, Math.cos(i * 2.4) * 0.22);
        pts.push(p);
        add(mesh(new THREE.SphereGeometry(0.17, 8, 6), m), p.x, p.y, p.z);
      }
      g.add(tube(pts, 0.04, mat("#d7e6ff")));
      break;
    }
    case "ilv":
      g.add(mesh(new THREE.SphereGeometry(0.6, 14, 10), mat(color, { transparent: true, opacity: 0.45 })));
      g.add(mesh(new THREE.SphereGeometry(0.2, 8, 6), mat("#ffe066")));
      break;
    case "capsid":
      g.add(mesh(new THREE.IcosahedronGeometry(0.6, 0), mat(color, { flatShading: true })));
      break;
    case "crystal":
      g.add(mesh(new THREE.OctahedronGeometry(0.55, 0), mat(color, { flatShading: true, metalness: 0.3 })));
      break;
    case "organelle":
      for (let i = 0; i < 3; i++) add(mesh(new THREE.CapsuleGeometry(0.12, 1.1 - i * 0.2, 3, 8), m), 0, (i - 1) * 0.3, 0).rotation.z = 1.57;
      break;
    case "drug":
      g.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 6), mat(color, { emissive: color, emissiveIntensity: 0.4 })));
      break;
    case "lipid":
      g.add(mesh(new THREE.SphereGeometry(0.55, 14, 10), mat(color, { roughness: 0.15 })));
      break;
    case "filament":
      add(mesh(new THREE.CapsuleGeometry(0.07, 2.2, 3, 6), m)).rotation.z = 1.57;
      break;
    default:
      g.add(mesh(new THREE.IcosahedronGeometry(0.4, 1), mat(color, { flatShading: true })));
  }
  return g;
}

function fibonacci(n, r) {
  const pts = [];
  const off = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, rad = Math.sqrt(1 - y * y), t = i * 2.39996 + off;
    pts.push(V(Math.cos(t) * rad, y, Math.sin(t) * rad));
  }
  return pts;
}

const UP = V(0, 1, 0);
// The cut removes the wedge x>0 && z>0 from membranes.
const inCut = (p) => p.x > 0.02 && p.z > 0.02;

export function buildVesicle(v, { cut }) {
  const root = new THREE.Group();
  const r = rng(v.id);
  const R = 10;
  const kind = v.viz?.membrane || "bilayer";
  const big = v.size.hi >= 1000;
  // Clipping the intersection of the two half-spaces removes the x>0, z>0 wedge.
  const planes = cut ? [new THREE.Plane(V(-1, 0, 0), 0), new THREE.Plane(V(0, 0, -1), 0)] : [];
  const shell = (rad, color, opacity) => {
    const o = mesh(new THREE.SphereGeometry(rad, 64, 48), new THREE.MeshStandardMaterial({ color, roughness: 0.6, transparent: opacity < 1, opacity, side: THREE.DoubleSide, clippingPlanes: planes, clipIntersection: true }));
    o.userData.membrane = true;
    root.add(o);
  };
  const bumps = [];
  if (kind === "none") {
    // Non-membranous nanoparticle: a clump of protein with no bilayer.
    for (let i = 0; i < 26; i++) {
      const p = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(R * 0.45 * r());
      const o = mesh(new THREE.IcosahedronGeometry(R * (0.16 + r() * 0.1), 1), mat("#55657a", { flatShading: true, transparent: true, opacity: 0.35 }));
      o.position.copy(p);
      root.add(o);
    }
  } else if (kind === "monolayer") {
    shell(R, "#d9c27a", 0.9);
    const core = mesh(new THREE.SphereGeometry(R * 0.86, 32, 24), mat("#f3d98c", { roughness: 0.25 }));
    core.userData.core = true;
    root.add(core);
  } else {
    const head = kind === "bacterial" ? "#c9b458" : "#7f93ad";
    shell(R, head, 0.93);
    shell(R * 0.93, "#e6d6a8", 1);
    shell(R * 0.86, head, 0.93);
    if (kind === "double") {
      shell(R * 0.66, "#b8794a", 0.95);
      shell(R * 0.6, "#e6c9a8", 0.95);
    }
    if (v.viz?.shape === "blebby" || v.viz?.shape === "beads") {
      const n = v.viz.shape === "beads" ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const d = v.viz.shape === "beads" ? V(-1, 0.15 * i, -0.3) : V(r() - 1, r() - 0.5, r() - 1).normalize();
        const br = R * (v.viz.shape === "beads" ? 0.42 - i * 0.07 : 0.22 + r() * 0.2);
        const dist = v.viz.shape === "beads" ? R * (1.25 + i * 0.72) : R * 0.95;
        const b = mesh(new THREE.SphereGeometry(br, 24, 18), mat(head, { transparent: true, opacity: 0.9 }));
        b.position.copy(d.normalize().multiplyScalar(dist));
        b.userData.membrane = true;
        bumps.push(b);
        root.add(b);
      }
    }
    if (v.viz?.shape === "tether") {
      const t = mesh(new THREE.CylinderGeometry(0.35, 0.35, R * 2.4, 8), mat(head));
      t.position.set(-R * 1.9, -R * 0.6, 0);
      t.rotation.z = -1.15;
      root.add(t);
    }
  }
  const items = [];
  const place = (item, where) => {
    const def = glyphs[item.glyph];
    const count = Math.max(1, Math.round(item.n * (where === "surface" ? 2.2 : 1.6)));
    return { item, def, count, where, objects: [] };
  };
  const surf = v.surface.map((s) => place(s, "surface"));
  const lum = v.lumen.map((s) => place(s, "lumen"));
  // Exposed phosphatidylserine patches.
  if (v.viz?.ps && !v.surface.some((x) => x.glyph === 'ps')) surf.push({ item: { label: `Phosphatidylserine on outer leaflet (~${Math.round(v.viz.ps * 100)}% of drawn patches)`, glyph: "ps" }, def: glyphs.ps, count: Math.round(v.viz.ps * 36), where: "surface", objects: [], implicit: true });
  const total = surf.reduce((a, s) => a + s.count, 0);
  const pts = fibonacci(Math.max(total, 1), r);
  // Shuffle so each marker type is spread over the sphere.
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  let k = 0;
  const sScale = kind === "none" ? 1.5 : 1.15;
  for (const s of surf) {
    for (let i = 0; i < s.count; i++) {
      const n = pts[k++];
      const o = makeGlyph(s.def.shape, s.def.color, r);
      const rad = kind === "none" ? R * 0.5 : R * (s.def.shape === "tetra" || s.def.shape === "ring" ? 0.93 : 1);
      o.position.copy(n).multiplyScalar(rad);
      o.quaternion.setFromUnitVectors(UP, n);
      o.rotateY(r() * 6.28);
      o.scale.setScalar(sScale);
      o.userData.cuttable = kind !== "none";
      s.objects.push(o);
      root.add(o);
    }
    items.push(s);
  }
  const inner = kind === "none" ? R * 0.42 : kind === "double" ? R * 0.52 : kind === "monolayer" ? 0 : R * 0.76;
  for (const s of lum) {
    const large = ["mito", "organelle", "ilv", "chromatin", "lipid"].includes(s.def.shape);
    const sc = (big && large ? 2.6 : large ? 1.7 : 1.25) * (kind === "none" ? 0.9 : 1);
    for (let i = 0; i < s.count; i++) {
      const o = makeGlyph(s.def.shape, s.def.color, r);
      let p;
      if (kind === "monolayer") p = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(R * 1.02);
      else {
        do p = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
        while (p.length() > 1);
        p.multiplyScalar(Math.max(inner - sc * 0.9, R * 0.15));
      }
      o.position.copy(p);
      o.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28);
      o.scale.setScalar(sc);
      s.objects.push(o);
      root.add(o);
    }
    items.push(s);
  }
  items.forEach((s, idx) => s.objects.forEach((o) => o.traverse((c) => (c.userData.item = idx))));
  if (cut) root.traverse((o) => { if (o.userData.cuttable && inCut(o.position)) o.visible = false; });
  if (cut) bumps.forEach((b) => (b.visible = !inCut(b.position)));
  return { root, items, R };
}

function nm(n) {
  return n >= 1000 ? `${+(n / 1000).toFixed(1)} µm` : `${n} nm`;
}

export default function Viewer({ vesicle, highlight, onHighlight }) {
  const mount = useRef(null);
  const state = useRef({});
  const labelsRef = useRef(null);
  const [cut, setCut] = useState(true);
  const [spin, setSpin] = useState(true);
  const [labels, setLabels] = useState(true);
  const [tip, setTip] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = mount.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.localClippingEnabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor("#0b1118");
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 500);
    camera.position.set(21, 11, 25);
    scene.add(new THREE.HemisphereLight("#ffffff", "#223", 1.5));
    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(20, 30, 25);
    camera.add(key);
    scene.add(camera);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotateSpeed = 0.8;
    controls.minDistance = 16;
    controls.maxDistance = 110;
    const st = (state.current = { renderer, scene, camera, controls, spin: true, items: [], root: null });
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.fov = w < h * 1.1 ? Math.min(75, 38 * (h * 1.1) / w) : 38;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const ray = new THREE.Raycaster();
    const onMove = (e) => {
      if (!st.root) return;
      const b = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
      const hit = ray.intersectObject(st.root, true).find((h) => h.object.visible && h.object.parent?.visible !== false && h.object.userData.item !== undefined);
      setTip(hit ? { x: e.clientX - b.left, y: e.clientY - b.top, text: st.items[hit.object.userData.item].item.label, place: st.items[hit.object.userData.item].where } : null);
    };
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", () => setTip(null));
    let raf;
    const tmp = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      controls.autoRotate = st.spin;
      controls.update();
      renderer.render(scene, camera);
      const box = labelsRef.current;
      if (box && st.root) {
        const w = el.clientWidth, h = el.clientHeight;
        [...box.children].forEach((node) => {
          const s = st.items[+node.dataset.i];
          const o = s?.objects.find((x) => x.visible);
          if (!o) return (node.style.display = "none");
          o.getWorldPosition(tmp);
          const toward = tmp.clone().sub(camera.position).length();
          tmp.project(camera);
          const hidden = tmp.z > 1 || toward > camera.position.length() + 3;
          node.style.display = hidden ? "none" : "";
          const x = Math.max(0, Math.min(((tmp.x + 1) / 2) * w, w - node.offsetWidth - 12));
          node.style.transform = `translate(${x}px, ${Math.max(14, Math.min(((1 - tmp.y) / 2) * h, h - 14))}px)`;
        });
      }
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    const st = state.current;
    if (!st.scene) return;
    if (st.root) {
      st.scene.remove(st.root);
      st.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    }
    const built = buildVesicle(vesicle, { cut });
    st.root = built.root;
    st.items = built.items;
    st.scene.add(st.root);
    setTip(null);
  }, [vesicle, cut]);

  useEffect(() => { state.current.spin = spin; }, [spin]);

  useEffect(() => {
    const st = state.current;
    if (!st.items) return;
    st.items.forEach((s) => {
      const dim = highlight != null && highlight !== s.item.label;
      s.objects.forEach((o) => o.traverse((c) => {
        if (!c.material) return;
        if (c.material.userData.op === undefined) { c.material.userData.op = c.material.opacity; c.material.userData.wasT = c.material.transparent; }
        c.material.transparent = dim || c.material.userData.wasT;
        c.material.opacity = dim ? 0.07 : c.material.userData.op;
        c.material.depthWrite = !dim;
        c.material.needsUpdate = true;
      }));
    });
  }, [highlight, vesicle, cut]);

  const reset = () => {
    const { camera, controls } = state.current;
    if (!camera) return;
    camera.position.set(21, 11, 25);
    controls.target.set(0, 0, 0);
  };
  const built = [...vesicle.surface.map((s) => ({ ...s, where: "surface" })), ...vesicle.lumen.map((s) => ({ ...s, where: "lumen" }))];
  const psOffset = vesicle.viz?.ps && !vesicle.surface.some((x) => x.glyph === "ps") ? 1 : 0;
  const labelIndex = (i) => (i < vesicle.surface.length ? i : i + psOffset);
  return (
    <div className="viewer">
      <div className="viewer-canvas" ref={mount} aria-label={`Schematic 3-D model of ${vesicle.name} showing packaged cargo`} role="img">
        {failed && <p className="viewer-fallback">3-D view needs WebGL. Cargo is listed in the legend.</p>}
        {labels && (
          <div className="viewer-labels" ref={labelsRef}>
            {built.map((s, i) => (
              <span key={s.label} data-i={labelIndex(i)} className={highlight && highlight !== s.label ? "dim" : ""}>
                <i style={{ background: glyphs[s.glyph].color }} />
                {s.label.length > 34 ? s.label.slice(0, 32) + "…" : s.label}
              </span>
            ))}
          </div>
        )}
        {tip && (
          <div className="viewer-tip" style={{ left: tip.x + 12, top: tip.y + 12 }}>
            <small>{tip.place === "surface" ? "ON THE SURFACE" : "PACKAGED INSIDE"}</small>
            {tip.text}
          </div>
        )}
        <div className="viewer-tag">
          <strong>{vesicle.short}</strong>
          <span>{nm(vesicle.size.lo)} – {nm(vesicle.size.hi)} · {vesicle.size.status.toLowerCase()}</span>
        </div>
        <div className="viewer-note">Schematic: cargo types and relative emphasis, not copy numbers or true molecular scale.</div>
      </div>
      <div className="viewer-controls">
        <button className={cut ? "on" : ""} onClick={() => setCut(!cut)} aria-pressed={cut}><Scissors size={14} /> Cutaway</button>
        <button className={labels ? "on" : ""} onClick={() => setLabels(!labels)} aria-pressed={labels}><Tag size={14} /> Labels</button>
        <button onClick={() => setSpin(!spin)}>{spin ? <Pause size={14} /> : <Play size={14} />} {spin ? "Pause" : "Rotate"}</button>
        <button onClick={reset}><RotateCcw size={14} /> Reset view</button>
        <span className="muted">Drag to rotate · scroll to zoom · hover cargo to identify</span>
      </div>
    </div>
  );
}
