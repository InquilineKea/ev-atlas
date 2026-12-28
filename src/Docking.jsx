import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Pause, Play } from "lucide-react";
import { buildVesicle, scaleOf } from "./vesicle3d";
import { uptake, uptakeGroups } from "./data/uptake";
import { vesicles } from "./data/vesicles";
import { Sources, Status, nm } from "./common";

// What the recipient cell does with the vesicle, read from the route wording.
export function modeOf(u) {
  const r = u.route;
  if (/block/i.test(r)) return "block";
  if (/endosom|endocyt|phago|pinocyt|after uptake|after acid/i.test(r)) return "engulf";
  if (/fusion|fusogen/i.test(r)) return "fuse";
  if (/surface|signal|binding|paracrine|contact|docking|competition/i.test(r)) return "signal";
  return "engulf";
}
const stages = {
  engulf: [[0, "Approach"], [0.28, "Ligand meets receptor"], [0.4, "Membrane wraps the vesicle"], [0.68, "Pinched off inside an endosome"], [0.85, "Endosome acidifies: most cargo is degraded"]],
  fuse: [[0, "Approach"], [0.28, "Ligand meets receptor"], [0.45, "Membranes merge"], [0.62, "Vesicle membrane joins the cell surface"], [0.75, "Cargo released into the cytosol"]],
  signal: [[0, "Approach"], [0.28, "Ligand meets receptor"], [0.4, "Receptor signals into the cell; vesicle stays outside"], [0.82, "Vesicle detaches or is taken up later"]],
  block: [[0, "Approach"], [0.3, "Inhibitory receptor engaged"], [0.45, "Engulfment is suppressed; vesicle is released"]],
};
const ease = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const R = 10, RP = R + 1.6, SIZE = 110, SEG = 110;

export default function Docking({ routeId, setRouteId }) {
  const u = uptake.find((x) => x.id === routeId) || uptake[0];
  const users = vesicles.filter((v) => v.uptake.includes(u.id) && (v.viz?.membrane || "bilayer") !== "none");
  const [evId, setEvId] = useState(null);
  const v = users.find((x) => x.id === evId) || users[0] || vesicles[0];
  const mode = modeOf(u);
  const mount = useRef(null), st = useRef({}), slider = useRef(null), cap = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = mount.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { setFailed(true); return; }
    renderer.localClippingEnabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor("#0b1118");
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600);
    camera.position.set(0, 9, 96);
    scene.add(new THREE.HemisphereLight("#ffffff", "#223", 1.5));
    const key = new THREE.DirectionalLight("#ffffff", 2.0);
    key.position.set(20, 30, 25);
    camera.add(key);
    scene.add(camera);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, -4, 0);
    controls.minDistance = 30; controls.maxDistance = 220;
    // Recipient plasma membrane: a sheet that is reshaped every frame.
    // Only the half behind the vesicle is drawn, so the wrapping is seen in cross-section.
    const geo = new THREE.PlaneGeometry(SIZE, SIZE / 2, SEG, SEG / 2);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -SIZE / 4);
    const pm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#7f93ad", roughness: 0.75, side: THREE.DoubleSide, transparent: true, opacity: 0.93 }));
    scene.add(pm);
    const cyto = new THREE.Mesh(new THREE.BoxGeometry(SIZE, 46, SIZE / 2), new THREE.MeshBasicMaterial({ color: "#1c2a3a", transparent: true, opacity: 0.55, depthWrite: false }));
    cyto.position.set(0, -23.2, -SIZE / 4 - 0.3);
    scene.add(cyto);
    const endo = new THREE.Mesh(new THREE.SphereGeometry(RP, 48, 32), new THREE.MeshStandardMaterial({ color: "#7f93ad", roughness: 0.7, transparent: true, opacity: 0.4, depthWrite: false }));
    scene.add(endo);
    const recMat = new THREE.MeshStandardMaterial({ color: "#35c9a5", roughness: 0.5, emissive: "#35c9a5", emissiveIntensity: 0 });
    const recs = [];
    const rg = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996, d = i < 7 ? 1.2 + i * 1.1 : 14 + (i - 7) * 5.5;
      const g = new THREE.Group();
      const stalk = new THREE.Mesh(rg, recMat); stalk.scale.set(0.45, 1.1, 0.45); stalk.position.y = 1;
      const head = new THREE.Mesh(rg, recMat); head.scale.set(0.8, 0.6, 0.7); head.position.y = 2.2;
      g.add(stalk, head);
      g.userData = { x: Math.cos(a) * d, z: -Math.abs(Math.sin(a) * d), d };
      recs.push(g); scene.add(g);
    }
    const rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.18, 8, 48), new THREE.MeshBasicMaterial({ color: "#35c9a5", transparent: true }));
      m.rotation.x = Math.PI / 2; scene.add(m); return m;
    });
    const s = (st.current = { renderer, scene, camera, controls, pm, endo, recs, rings, recMat, t: 0, playing: true, mode: "engulf" });
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h); camera.aspect = w / h;
      camera.fov = w < h * 1.2 ? Math.min(75, 36 * (h * 1.2) / w) : 36;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();

    const pos = geo.attributes.position;
    const frame = (t) => {
      const m = s.mode;
      let cy = 34 - (34 - RP - 2.4) * ease(0, 0.28, t), wrap = 0, dome = 0, closed = 0;
      if (m === "engulf") { cy -= (RP + 2.4 + RP + 3) * ease(0.36, 0.68, t) + 9 * ease(0.68, 1, t); wrap = 1; closed = ease(0.66, 0.72, t); }
      if (m === "fuse") { cy -= 2.4 * ease(0.3, 0.45, t) + RP * ease(0.45, 0.62, t); dome = 1 - ease(0.62, 0.8, t); }
      if (m === "signal") cy += 26 * ease(0.84, 1, t);
      if (m === "block") cy += 30 * ease(0.45, 0.9, t);
      // Membrane height at distance d from the axis.
      const hAt = (d) => {
        if (wrap && !closed) {
          if (d < RP * 1.5) {
            const cup = d < RP ? cy - Math.sqrt(RP * RP - d * d) : cy;
            const lip = ease(RP * 0.85, RP * 1.5, d);
            return Math.min(0, cup * (1 - lip));
          }
        } else if (wrap && closed < 1 && d < RP) return Math.min(0, -(1 - closed) * 4 * (1 - d / RP));
        if (m === "fuse" && t > 0.45 && d < RP) return Math.max(0, cy + Math.sqrt(RP * RP - d * d)) * dome;
        return 0;
      };
      for (let i = 0; i < pos.count; i++) pos.setY(i, hAt(Math.hypot(pos.getX(i), pos.getZ(i))));
      pos.needsUpdate = true; geo.computeVertexNormals();
      s.recs.forEach((g) => { const { x, z, d } = g.userData; g.position.set(x, hAt(d), z); g.visible = !(wrap && d < RP && t > 0.36) && !(m === "fuse" && d < RP && t > 0.45); });
      const bound = t > 0.28 && (m !== "block" || t < 0.5) && (m !== "signal" || t < 0.84);
      s.recMat.emissiveIntensity = bound ? 0.5 + 0.4 * Math.sin(t * 60) : 0;
      s.recMat.color.set(m === "block" ? "#e0566b" : "#35c9a5"); s.recMat.emissive.set(m === "block" ? "#e0566b" : "#35c9a5");
      s.rings.forEach((r, k) => {
        const on = m === "signal" && t > 0.4 && t < 0.84;
        const ph = ((t - 0.4) * 9 + k / 3) % 1;
        r.visible = on; r.position.y = -2 - ph * 22; r.scale.setScalar(2 + ph * 10); r.material.opacity = 0.8 * (1 - ph);
      });
      s.endo.visible = m === "engulf" && closed > 0;
      s.endo.position.y = cy;
      s.endo.material.opacity = 0.4 * closed;
      s.endo.material.color.set("#7f93ad").lerp(new THREE.Color("#d9822b"), ease(0.82, 1, t));
      if (s.root) {
        s.root.position.y = m === "fuse" && t > 0.45 ? Math.max(cy, 0) : cy;
        const fusing = m === "fuse" && t > 0.45;
        s.shell.forEach((o) => (o.visible = !fusing));
        s.surf.forEach((o) => { o.visible = !fusing || (o.userData.up && dome > 0.05); });
        s.surfGroup.scale.y = fusing ? Math.max(0.05, (Math.max(0, cy + RP) / (2 * RP)) * dome + 0.02) : 1;
        s.surfGroup.position.y = fusing ? -Math.max(cy, 0) : 0;
        const out = m === "fuse" ? ease(0.62, 1, t) : 0;
        s.cargo.position.y = fusing ? cy - Math.max(cy, 0) - 14 * out : 0;
        s.cargo.scale.setScalar(1 + 0.7 * out);
        const fade = m === "engulf" ? 1 - 0.75 * ease(0.85, 1, t) : 1;
        s.cargo.scale.multiplyScalar(fade);
      }
      const lab = [...stages[m]].reverse().find(([a]) => t >= a)[1];
      if (cap.current && cap.current.textContent !== lab) cap.current.textContent = lab;
    };
    let raf, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      if (s.playing) { s.t = (s.t + dt / 11) % 1; if (slider.current) slider.current.value = s.t; }
      frame(s.t);
      controls.update(); renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); el.removeChild(renderer.domElement); };
  }, []);

  useEffect(() => {
    const s = st.current;
    if (!s.scene) return;
    if (s.root) { s.scene.remove(s.root); s.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
    const built = buildVesicle(v, { cut: false, crowd: false });
    const root = built.root;
    // Split the vesicle so its membrane, surface molecules and cargo can move separately during fusion.
    const cargo = new THREE.Group(), surfGroup = new THREE.Group();
    const shell = [], surf = [];
    [...root.children].forEach((o) => {
      if (o.userData.membrane || o.userData.core) return shell.push(o);
      const item = built.items.find((it) => it.objects.includes(o));
      if (item && item.item.where !== "surface" && o.position.length() < R * 0.97) cargo.add(o);
      else { o.userData.up = o.position.y > 1; surf.push(o); surfGroup.add(o); }
    });
    root.add(cargo, surfGroup);
    Object.assign(s, { root, cargo, surfGroup, shell, surf, mode, t: 0 });
    s.scene.add(root);
  }, [v, mode]);
  useEffect(() => { st.current.playing = playing; }, [playing]);

  const sc = scaleOf(v);
  return (
    <div className="docking">
      <div className="dock-pick">
        <label>Route
          <select value={u.id} onChange={(e) => { setRouteId(e.target.value); setEvId(null); }}>
            {uptakeGroups.map((g) => <optgroup key={g} label={g}>{uptake.filter((x) => x.group === g).map((x) => <option key={x.id} value={x.id}>{x.ligand} → {x.receptor}</option>)}</optgroup>)}
          </select>
        </label>
        <label>Vesicle
          <select value={v.id} onChange={(e) => setEvId(e.target.value)} disabled={users.length < 2}>
            {(users.length ? users : [v]).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
      </div>
      <div className="viewer">
        <div className="viewer-canvas dock-canvas" ref={mount} role="img" aria-label={`Animation of ${v.name} meeting a recipient cell: ${u.route}`}>
          {failed && <p className="viewer-fallback">3-D view needs WebGL. The route is described in the table below.</p>}
          <div className="viewer-tag"><strong ref={cap}>Approach</strong><span>{v.short} · {u.cell}</span></div>
          <div className="dock-side"><span>outside the cell</span><span>cytosol</span></div>
          <div className="viewer-note">{v.short} drawn as a {nm(Math.round(sc.typical))} particle{Math.round(sc.enlarge) > 1 ? `, molecules enlarged ×${Math.round(sc.enlarge)}` : ""}. Receptors (green) and timing are schematic; real uptake takes minutes.</div>
        </div>
        <div className="viewer-controls">
          <button onClick={() => setPlaying(!playing)}>{playing ? <Pause size={14} /> : <Play size={14} />} {playing ? "Pause" : "Play"}</button>
          <input ref={slider} className="dock-slider" type="range" min="0" max="0.999" step="0.001" defaultValue="0" aria-label="Animation position" onInput={(e) => { st.current.t = +e.target.value; setPlaying(false); }} />
          <span className="muted">Drag to rotate · scroll to zoom</span>
        </div>
      </div>
      <p className="dock-text"><strong>{u.ligand}</strong> → <strong>{u.receptor}</strong> · {u.route}. {u.outcome} <Status s={u.status} /> <Sources ids={u.src} /></p>
    </div>
  );
}
