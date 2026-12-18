import * as THREE from '/vendor/three/three.module.js';
import { api, token } from './api.js';

if (token.get()) api('/auth/me').then(() => (location.href = '/app')).catch(() => {});

// ---------- Scène 3D ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05080f, 0.035);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
camera.position.set(0, 0, 14);
const gold = 0xd4af37;
const group = new THREE.Group(); scene.add(group);

// Globe filaire + noyau
const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 3), new THREE.MeshBasicMaterial({ color: gold, wireframe: true, transparent: true, opacity: 0.22 }));
group.add(globe);
const core = new THREE.Mesh(new THREE.SphereGeometry(2.6, 64, 64), new THREE.MeshStandardMaterial({ color: 0x0c1a33, metalness: 0.9, roughness: 0.25, emissive: 0x0a1630 }));
group.add(core);
// Points sur le globe
const pg = new THREE.IcosahedronGeometry(3.22, 4);
const dots = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xf3d77a, size: 0.05, transparent: true, opacity: 0.9 }));
group.add(dots);
// Étoile centrale (sceau)
const star = new THREE.Shape();
for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.5 : 1.2, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
const starMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 3 }),
  new THREE.MeshStandardMaterial({ color: gold, metalness: 1, roughness: 0.2, emissive: 0x3a2a05 }));
starMesh.position.z = 2.7; starMesh.geometry.center(); group.add(starMesh);
// Anneaux orbitaux
const rings = [];
[[4.4, 0.4, 0.2], [5.2, -0.6, 0.9], [6.0, 1.2, -0.4]].forEach(([r, x, y], i) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 200), new THREE.MeshBasicMaterial({ color: i === 1 ? 0x3d7bfd : gold, transparent: true, opacity: 0.55 }));
  ring.rotation.set(x + Math.PI / 2, y, 0); group.add(ring);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  ring.add(sat); rings.push({ ring, sat, r, speed: 0.3 + i * 0.15 });
});
// Champ d'étoiles
const N = 2500, pos = new Float32Array(N * 3);
for (let i = 0; i < N; i++) { const r = 20 + Math.random() * 60, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
  pos.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)], i * 3); }
const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fb4e0, size: 0.08, transparent: true, opacity: 0.7 }));
scene.add(stars);
// Lumières
scene.add(new THREE.AmbientLight(0x6688cc, 0.4));
const l1 = new THREE.PointLight(gold, 80, 50); l1.position.set(6, 4, 8); scene.add(l1);
const l2 = new THREE.PointLight(0x3d7bfd, 60, 50); l2.position.set(-8, -3, 4); scene.add(l2);

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  group.position.x = w > 900 ? 4.5 : 0; group.position.y = w > 900 ? 0 : -1.5; group.scale.setScalar(w > 900 ? 1 : 0.7);
}
addEventListener('resize', resize); resize();
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
const clock = new THREE.Clock();
(function loop() {
  const t = clock.getElapsedTime(), sy = scrollY / innerHeight;
  globe.rotation.y = t * 0.08; dots.rotation.y = t * 0.08; core.rotation.y = -t * 0.05;
  starMesh.rotation.y = Math.sin(t * 0.8) * 0.5;
  rings.forEach(({ sat, r, speed }) => sat.position.set(Math.cos(t * speed) * r, Math.sin(t * speed) * r, 0));
  group.rotation.x += (mouse.y * 0.4 - group.rotation.x) * 0.04;
  group.rotation.z += (-mouse.x * 0.2 - group.rotation.z) * 0.04;
  camera.position.z = 14 + sy * 6; camera.position.y = -sy * 2;
  stars.rotation.y = t * 0.01;
  renderer.render(scene, camera); requestAnimationFrame(loop);
})();

// ---------- UI ----------
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 6) * 80 + 'ms'; io.observe(el); });
document.querySelectorAll('.feat').forEach((f) => f.addEventListener('pointermove', (e) => {
  const r = f.getBoundingClientRect(); f.style.setProperty('--mx', e.clientX - r.left + 'px'); f.style.setProperty('--my', e.clientY - r.top + 'px'); }));
document.querySelectorAll('[data-count]').forEach((el) => { let n = 0; const target = +el.dataset.count;
  const it = setInterval(() => { el.textContent = ++n; if (n >= target) clearInterval(it); }, 120); });

const modal = document.getElementById('m-login');
const show = (tab) => { modal.classList.add('open'); switchTab(tab); };
function switchTab(tab) {
  document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  document.getElementById('f-login').hidden = tab !== 'login'; document.getElementById('f-signup').hidden = tab !== 'signup';
}
document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => show(b.dataset.open)));
document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
modal.addEventListener('click', (e) => e.target === modal && modal.classList.remove('open'));
addEventListener('keydown', (e) => e.key === 'Escape' && modal.classList.remove('open'));

async function submit(form, fn) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = form.querySelector('button'), err = form.querySelector('.err');
    btn.disabled = true; err.textContent = '';
    try { await fn(Object.fromEntries(new FormData(form))); } catch (x) { err.textContent = x.message; } finally { btn.disabled = false; }
  });
}
submit(document.getElementById('f-login'), async (d) => { const r = await api('/auth/login', { body: d }); token.set(r.token); location.href = '/app'; });
submit(document.getElementById('f-signup'), async (d) => {
  await api('/auth/signup', { body: d }); const r = await api('/auth/login', { body: { username: d.username, password: d.password } });
  token.set(r.token); location.href = '/app';
});
