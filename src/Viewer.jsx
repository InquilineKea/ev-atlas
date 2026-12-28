import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RotateCcw, Pause, Play, Scissors, Tag, Users } from "lucide-react";
import { glyphs } from "./data/glyphs";
import { buildVesicle, scaleOf } from "./vesicle3d";

export { buildVesicle };

function nm(n) {
  return n >= 1000 ? `${+(n / 1000).toFixed(1)} µm` : `${+n.toFixed(1)} nm`;
}

const HOME = new THREE.Vector3(21, 11, 25);

export default function Viewer({ vesicle, highlight, onHighlight, compare }) {
  const mount = useRef(null);
  const state = useRef({});
  const labelsRef = useRef(null);
  const [cut, setCut] = useState(true);
  const [spin, setSpin] = useState(true);
  const [labels, setLabels] = useState(true);
  const [crowd, setCrowd] = useState(true);
  const barRef = useRef(null);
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
    camera.position.copy(HOME);
    scene.add(new THREE.HemisphereLight("#ffffff", "#223", 1.5));
    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(20, 30, 25);
    camera.add(key);
    scene.add(camera);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotateSpeed = 0.8;
    controls.minDistance = 6;
    controls.maxDistance = 160;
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
      const bar = barRef.current;
      if (bar && st.nmPerUnit) {
        // Pixels per scene unit at the vesicle centre, then the largest round length under 110 px.
        const px = el.clientHeight / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(controls.target));
        const max = (110 / px) * st.nmPerUnit;
        const pow = 10 ** Math.floor(Math.log10(max));
        const len = [5, 2, 1].map((m) => m * pow).find((x) => x <= max);
        bar.firstChild.style.width = `${(len / st.nmPerUnit) * px}px`;
        const text = nm(len);
        if (bar.lastChild.textContent !== text) bar.lastChild.textContent = text;
      }
      const box = labelsRef.current;
      if (box && st.root) {
        const w = el.clientWidth, h = el.clientHeight;
        [...box.children].forEach((node) => {
          const s = st.items[+node.dataset.i];
          const o = s?.objects.find((x) => x.visible);
          if (!o || st.root.scale.x < 0.35) return (node.style.display = "none");
          o.getWorldPosition(tmp);
          const toward = tmp.distanceTo(camera.position);
          tmp.project(camera);
          const hidden = tmp.z > 1 || toward > camera.position.distanceTo(st.root.position) + 3 * st.root.scale.x;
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
    const built = buildVesicle(vesicle, { cut, crowd });
    st.root = built.root;
    st.items = built.items;
    st.dimmable = built.dimmable;
    st.scene.add(st.root);
    if (st.other) {
      st.scene.remove(st.other);
      st.other.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      st.other = null;
    }
    // With a second vesicle, both are drawn at one nm scale: the larger keeps the full radius.
    let k = 1, mid = 0, extent = built.extent;
    if (compare) {
      const b2 = buildVesicle(compare, { cut, crowd });
      const ratio = b2.scale.typical / built.scale.typical;
      k = 1 / Math.max(1, ratio);
      const r1 = built.R * k, r2 = built.R * ratio * k, gap = 2.5 + (built.extent - built.R) * k + (b2.extent - b2.R) * ratio * k;
      st.root.scale.setScalar(k);
      b2.root.scale.setScalar(ratio * k);
      b2.root.position.x = r1 + gap + r2;
      if (b2.planes[0]) b2.planes[0].constant = b2.root.position.x;
      mid = (b2.root.position.x + r2 - r1) / 2;
      extent = (b2.root.position.x + r2 + r1) / 2 + 2;
      st.other = b2.root;
      st.scene.add(b2.root);
    } else st.root.scale.setScalar(1);
    st.nmPerUnit = built.scale.nmPerUnit / k;
    const key = `${vesicle.id}|${compare?.id || ""}`;
    if (st.framed !== key) {
      st.framed = key;
      st.mid = mid;
      st.home = HOME.clone().multiplyScalar(Math.min(extent, 30) / 11);
      st.home.x += mid;
      st.camera.position.copy(st.home);
      st.controls.target.set(mid, 0, 0);
    }
    setTip(null);
  }, [vesicle, cut, crowd, compare]);

  useEffect(() => { state.current.spin = spin; }, [spin]);

  useEffect(() => {
    const st = state.current;
    if (!st.items) return;
    st.items.forEach((s) => {
      const dim = highlight != null && highlight !== s.item.label;
      s.objects.forEach((o) => o.traverse((c) => {
        if (!c.material) return;
        if (c.material.userData.op === undefined) { c.material.userData.op = c.material.opacity; c.material.userData.wasT = c.material.transparent; c.material.userData.dw = c.material.depthWrite; }
        c.material.transparent = dim || c.material.userData.wasT;
        c.material.opacity = dim ? 0.07 : c.material.userData.op;
        c.material.depthWrite = !dim && c.material.userData.dw;
        c.material.needsUpdate = true;
      }));
    });
    st.dimmable?.forEach((m) => (m.opacity = highlight != null ? 0.06 : 0.3));
  }, [highlight, vesicle, cut, crowd]);

  const reset = () => {
    const { camera, controls } = state.current;
    if (!camera) return;
    camera.position.copy(state.current.home || HOME);
    controls.target.set(state.current.mid || 0, 0, 0);
  };
  const sc = scaleOf(vesicle);
  const big = sc.enlarge > 1;
  const note = sc.kind === "none"
    ? `Molecules to scale for a ${nm(Math.round(sc.typical))} particle with no membrane. Copy numbers are illustrative.`
    : big
      ? `Vesicle at ${nm(Math.round(sc.typical))}; membrane and molecules enlarged ×${Math.round(sc.enlarge)} to stay visible. Copy numbers are illustrative.`
      : `Membrane (~5 nm) and molecules to scale for a ${nm(Math.round(sc.typical))} vesicle. Copy numbers are illustrative.`;
  const s2 = compare && scaleOf(compare);
  const fullNote = compare
    ? `${vesicle.short} (${nm(Math.round(sc.typical))}) beside ${compare.short} (${nm(Math.round(s2.typical))}) at one scale.${Math.round(sc.enlarge) > 1 || Math.round(s2.enlarge) > 1 ? ` Molecules enlarged ×${Math.round(sc.enlarge)} and ×${Math.round(s2.enlarge)}.` : " Membranes and molecules to scale."}`
    : note;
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
          <strong>{vesicle.short}{compare ? ` vs ${compare.short}` : ""}</strong>
          <span>{nm(vesicle.size.lo)} – {nm(vesicle.size.hi)} · {vesicle.size.status.toLowerCase()}</span>
        </div>
        <div className="viewer-scale" ref={barRef} title={big ? "Scale of the vesicle; molecules are enlarged" : "Scale of the vesicle and its molecules"}><i /><span /></div>
        <div className="viewer-note">{fullNote}</div>
      </div>
      <div className="viewer-controls">
        <button className={cut ? "on" : ""} onClick={() => setCut(!cut)} aria-pressed={cut}><Scissors size={14} /> Cutaway</button>
        <button className={labels ? "on" : ""} onClick={() => setLabels(!labels)} aria-pressed={labels}><Tag size={14} /> Labels</button>
        <button className={crowd ? "on" : ""} onClick={() => setCrowd(!crowd)} aria-pressed={crowd} title="Unlisted bulk protein that fills a real vesicle"><Users size={14} /> Crowding</button>
        <button onClick={() => setSpin(!spin)}>{spin ? <Pause size={14} /> : <Play size={14} />} {spin ? "Pause" : "Rotate"}</button>
        <button onClick={reset}><RotateCcw size={14} /> Reset view</button>
        <span className="muted">Drag to rotate · scroll to zoom · hover cargo to identify</span>
      </div>
    </div>
  );
}
