import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/** Subtle monochrome silver mist & architectural filament ribbons driven by scroll velocity. */
export default function ScrollAtmosphere({ className = '' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0a, 0.045);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, {
      width: '100%',
      height: '100%',
      display: 'block',
    });

    const dustCount = 200;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSpeed = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      dustSpeed[i] = 0.2 + Math.random() * 0.55;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: new THREE.Color('#ffffff'),
      size: 0.032,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const ribbons = [];
    for (let r = 0; r < 4; r++) {
      const pts = [];
      const offset = (r - 1.5) * 1.25;
      for (let i = 0; i < 36; i++) {
        const t = i / 35;
        pts.push(
          new THREE.Vector3(
            (t - 0.5) * 12,
            Math.sin(t * Math.PI * 2 + r) * 1.3 + offset * 0.35,
            Math.cos(t * Math.PI + r * 0.4) * 1.2 - 1
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.TubeGeometry(curve, 56, 0.009, 6, false);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#e5e5e2'),
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(tube, mat);
      mesh.userData.phase = r * 0.7;
      scene.add(mesh);
      ribbons.push({ mesh, mat, tube });
    }

    let scrollY = window.scrollY;
    let targetScroll = scrollY;
    let lastScroll = scrollY;
    let velocity = 0;
    let raf = 0;
    let t = 0;

    const onScroll = () => {
      targetScroll = window.scrollY;
    };
    const onResize = () => {
      const nw = mount.clientWidth || window.innerWidth;
      const nh = mount.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const tick = () => {
      t += 0.0045;
      scrollY += (targetScroll - scrollY) * 0.08;
      velocity += (targetScroll - lastScroll - velocity) * 0.08;
      lastScroll = targetScroll;
      const scrollNorm = scrollY * 0.001;
      const energy = Math.min(1.5, Math.abs(velocity) * 0.035);

      const dPos = dustGeo.attributes.position.array;
      for (let i = 0; i < dustCount; i++) {
        const ix = i * 3;
        dPos[ix + 1] += Math.sin(t * dustSpeed[i] + i) * (0.0028 + energy * 0.009);
        dPos[ix] += Math.cos(t * 0.35 + i * 0.05) * 0.0012;
        if (dPos[ix + 1] > 4.5) dPos[ix + 1] = -4.5;
        if (dPos[ix + 1] < -4.5) dPos[ix + 1] = 4.5;
      }
      dustGeo.attributes.position.needsUpdate = true;

      dust.rotation.y = scrollNorm * 0.4 + t * 0.03;
      camera.position.y = scrollNorm * -0.5;
      dustMat.opacity = 0.25 + Math.min(0.35, 0.14 + energy * 0.2);

      ribbons.forEach(({ mesh, mat }, i) => {
        mesh.rotation.z = Math.sin(t * 0.25 + mesh.userData.phase) * 0.07;
        mesh.position.y = Math.sin(t * 0.2 + i) * 0.14 + scrollNorm * -0.25;
        mat.opacity = 0.08 + energy * 0.12 + Math.sin(t + i) * 0.04;
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      dustGeo.dispose();
      dustMat.dispose();
      ribbons.forEach(({ tube, mat }) => {
        tube.dispose();
        mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden ${className}`}
    />
  );
}
