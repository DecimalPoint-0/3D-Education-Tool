/* science.js - Solar System animation and simple Water Cycle visualization (ES module) */
import * as THREE from 'three';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.152.2/examples/jsm/controls/OrbitControls.js';

const container = document.getElementById('canvas3d');
if (!container) {
  console.warn('science.js: #canvas3d not found');
} else {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000011);

  const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 2000);
  camera.position.set(0, 6, 18);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  scene.add(new THREE.AmbientLight(0x333333));

  // SUN
  const sunMat = new THREE.MeshStandardMaterial({ emissive: 0xffcc33, emissiveIntensity: 1.2 });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.0, 32, 24), sunMat);
  sun.name = 'Sun';
  scene.add(sun);

  // Planets (small set)
  const planetDefs = [
    { name: 'Mercury', size: 0.3, distance: 3.8, color: 0x999999, speed: 0.03 },
    { name: 'Venus', size: 0.5, distance: 5.5, color: 0xffcc99, speed: 0.02 },
    { name: 'Earth', size: 0.55, distance: 7.5, color: 0x4466ff, speed: 0.015 },
    { name: 'Mars', size: 0.4, distance: 9.2, color: 0xff6633, speed: 0.01 }
  ];

  const planets = [];
  planetDefs.forEach(def => {
    const pivot = new THREE.Object3D();
    pivot.userData = { speed: def.speed };
    scene.add(pivot);
    const geom = new THREE.SphereGeometry(def.size, 24, 16);
    const mat = new THREE.MeshStandardMaterial({ color: def.color });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(def.distance, 0, 0);
    mesh.name = def.name;
    pivot.add(mesh);
    planets.push({ pivot, mesh, def });
  });

  // small point light to simulate sun lighting
  const sunLight = new THREE.PointLight(0xffffff, 1.5, 200);
  sunLight.position.copy(sun.position);
  scene.add(sunLight);

  // Water cycle objects (separate group)
  const waterGroup = new THREE.Group();
  waterGroup.visible = false;
  scene.add(waterGroup);

  // cloud (sphere) + raindrop (small sphere) loop
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xddddff });
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), cloudMat);
  cloud.position.set(0, 6, 0);
  waterGroup.add(cloud);

  const dropMat = new THREE.MeshStandardMaterial({ color: 0x3399ff });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), dropMat);
  drop.position.set(0, 5.0, 0);
  waterGroup.add(drop);

  // ground plane
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x114411 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2;
  scene.add(ground);

  const explain = document.getElementById('explain');

  // Lesson panel integration
  const lessonSteps = Array.from(document.querySelectorAll('#lessonSteps .step'));
  let lessonIndex = 0;
  function renderLesson(){
    lessonSteps.forEach((s,i)=> s.classList.toggle('active', i===lessonIndex));
    const t = lessonSteps[lessonIndex] && lessonSteps[lessonIndex].textContent;
    if (explain && t) explain.textContent = t;
  }
  const nextBtn = document.getElementById('nextStep');
  const prevBtn = document.getElementById('prevStep');
  if (nextBtn) nextBtn.addEventListener('click', ()=>{ lessonIndex = Math.min(lessonSteps.length-1, lessonIndex+1); renderLesson(); });
  if (prevBtn) prevBtn.addEventListener('click', ()=>{ lessonIndex = Math.max(0, lessonIndex-1); renderLesson(); });
  if (lessonSteps.length) renderLesson();

  // Toggle handlers
  const btnSolar = document.getElementById('btnSolar');
  const btnWater = document.getElementById('btnWater');
  let mode = 'solar';

  function setMode(m) {
    mode = m;
    if (mode === 'solar') {
      scene.background.set(0x000011);
      sun.visible = true;
      planets.forEach(p => p.mesh.visible = true);
      waterGroup.visible = false;
      if (explain) explain.textContent = 'Solar System: planets orbit the Sun. Drag to orbit, scroll to zoom.';
    } else {
      scene.background.set(0xbfe9ff);
      sun.visible = false;
      planets.forEach(p => p.mesh.visible = false);
      waterGroup.visible = true;
      if (explain) explain.textContent = 'Water Cycle: cloud forms, raindrops fall, evaporate back up.';
    }
  }
  if (btnSolar) btnSolar.addEventListener('click', () => setMode('solar'));
  if (btnWater) btnWater.addEventListener('click', () => setMode('water'));

  // Accessibility + tooltip support
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const tooltip = document.getElementById('tooltip');
  let planetIndex = 0;

  function showTooltip(text, clientX, clientY) {
    if (!tooltip) return;
    tooltip.textContent = text;
    tooltip.setAttribute('aria-hidden', 'false');
    const rect = container.getBoundingClientRect();
    tooltip.style.left = Math.min(rect.width - 200, Math.max(8, clientX - rect.left + 12)) + 'px';
    tooltip.style.top = Math.max(8, clientY - rect.top - 28) + 'px';
  }
  function hideTooltip() { if (tooltip) tooltip.setAttribute('aria-hidden', 'true'); }

  container.addEventListener('pointermove', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    if (mode === 'solar') {
      const hits = raycaster.intersectObjects(planets.map(p => p.mesh));
      if (hits.length) showTooltip(hits[0].object.name, e.clientX, e.clientY);
      else hideTooltip();
    } else {
      // water mode: show cloud or drop
      const hits = raycaster.intersectObjects([cloud, drop]);
      if (hits.length) showTooltip(hits[0].object.name || (hits[0].object === cloud ? 'Cloud' : 'Drop'), e.clientX, e.clientY);
      else hideTooltip();
    }
  });
  container.addEventListener('pointerleave', hideTooltip);

  container.addEventListener('click', (ev) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    if (mode === 'solar') {
      const hits = raycaster.intersectObjects(planets.map(p => p.mesh));
      if (hits.length && explain) explain.textContent = `${hits[0].object.name}: orbiting the Sun.`;
    }
  });

  // Keyboard support: left/right to rotate, up/down to zoom, Enter to toggle mode or select planet
  container.addEventListener('keydown', (ev) => {
    switch (ev.key) {
      case 'ArrowLeft': controls.rotateLeft(0.18); controls.update(); break;
      case 'ArrowRight': controls.rotateLeft(-0.18); controls.update(); break;
      case 'ArrowUp': try{ controls.dollyIn(1.08); }catch(e){} controls.update(); break;
      case 'ArrowDown': try{ controls.dollyOut(1.08); }catch(e){} controls.update(); break;
      case 'Enter':
        if (mode === 'solar') {
          planetIndex = (planetIndex + 1) % planets.length;
          const p = planets[planetIndex];
          if (explain) explain.textContent = `${p.mesh.name}: planet at distance ${p.def.distance}`;
        } else {
          setMode('solar');
        }
        break;
      default: return;
    }
    ev.preventDefault();
  });

  // Simple animation state for water cycle
  let dropSpeed = 0.025;
  let dropY = drop.position.y;
  let evaporate = false;

  function onWindowResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', onWindowResize);

  function animate(time) {
    requestAnimationFrame(animate);
    const t = time * 0.001;

    // rotate planet pivots
    planets.forEach(p => {
      p.pivot.rotation.y += p.pivot.userData.speed * 0.5;
      // optional planet spin
      p.mesh.rotation.y += 0.01;
    });

    // solar subtle light flicker
    sun.material.emissiveIntensity = 1.0 + Math.sin(t * 2) * 0.08;

    // water cycle animation
    if (mode === 'water') {
      if (!evaporate) {
        dropY -= dropSpeed;
        if (dropY < 0.0) {
          evaporate = true;
        }
      } else {
        dropY += dropSpeed * 0.7;
        if (dropY >= 5.0) {
          evaporate = false; dropY = 5.0;
        }
      }
      drop.position.y = dropY;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  // Start in solar mode
  setMode('solar');
  animate();

  // simple click explanation for planets
  container.addEventListener('click', (ev) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(planets.map(p => p.mesh));
    if (hits.length) {
      const name = hits[0].object.name;
      if (explain) explain.textContent = `${name}: orbiting the Sun.`;
    }
  }, false);
}
