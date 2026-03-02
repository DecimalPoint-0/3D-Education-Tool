/* math.js - Mathematics 3D shapes module using Three.js (ES module) */
import * as THREE from 'three';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.152.2/examples/jsm/controls/OrbitControls.js';

const container = document.getElementById('canvas3d');
if (!container) {
  console.warn('math.js: #canvas3d not found');
} else {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf7f7f7);

  const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 1.5, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  const light = new THREE.DirectionalLight(0xffffff, 0.9);
  light.position.set(5, 10, 7);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0x404040, 0.8));

  const mat = new THREE.MeshStandardMaterial({ color: 0x66a0ff, flatShading: true });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), mat.clone());
  cube.name = 'Cube';
  cube.position.set(0, 0.6, 0);

  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 24), mat.clone());
  sphere.name = 'Sphere';
  sphere.visible = false;
  sphere.position.set(0, 0.9, 0);

  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.6, 24), mat.clone());
  cylinder.name = 'Cylinder';
  cylinder.visible = false;
  cylinder.position.set(0, 0.8, 0);

  scene.add(cube, sphere, cylinder);
  scene.add(new THREE.GridHelper(6, 12, 0xcccccc, 0xeeeeee));

  // Accessibility + tooltip support
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const tooltip = document.getElementById('tooltip');
  let currentHover = null;

  function showTooltip(text, clientX, clientY) {
    if (!tooltip) return;
    tooltip.textContent = text;
    tooltip.setAttribute('aria-hidden', 'false');
    const rect = container.getBoundingClientRect();
    tooltip.style.left = Math.min(rect.width - 160, Math.max(8, clientX - rect.left + 12)) + 'px';
    tooltip.style.top = Math.max(8, clientY - rect.top - 28) + 'px';
  }
  function hideTooltip() { if (tooltip) tooltip.setAttribute('aria-hidden', 'true'); }

  container.addEventListener('pointermove', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects([cube, sphere, cylinder], true);
    if (hits.length) {
      const name = hits[0].object.name;
      currentHover = hits[0].object;
      showTooltip(name, e.clientX, e.clientY);
    } else {
      currentHover = null;
      hideTooltip();
    }
  });
  container.addEventListener('pointerleave', hideTooltip);

  // Keyboard controls: rotate left/right, zoom in/out, Enter cycles shapes
  let shapeIndex = 0;
  const shapes = ['Cube', 'Sphere', 'Cylinder'];
  container.addEventListener('keydown', (ev) => {
    switch (ev.key) {
      case 'ArrowLeft': controls.rotateLeft(0.18); controls.update(); break;
      case 'ArrowRight': controls.rotateLeft(-0.18); controls.update(); break;
      case 'ArrowUp': try{ controls.dollyIn(1.08); }catch(e){} controls.update(); break;
      case 'ArrowDown': try{ controls.dollyOut(1.08); }catch(e){} controls.update(); break;
      case 'Enter':
        shapeIndex = (shapeIndex + 1) % shapes.length;
        showShape(shapes[shapeIndex]);
        break;
      default: return; // don't prevent for other keys
    }
    ev.preventDefault();
  });

  const explain = document.getElementById('explain');
  const lessonEl = document.getElementById('lesson');
  const lessonSteps = Array.from(document.querySelectorAll('#lessonSteps .step'));
  let lessonIndex = 0;
  function renderLesson() {
    lessonSteps.forEach((s,i)=> s.classList.toggle('active', i===lessonIndex));
    const stepText = lessonSteps[lessonIndex] && lessonSteps[lessonIndex].textContent;
    if (explain && stepText) explain.textContent = stepText;
  }
  document.getElementById('nextStep').addEventListener('click', ()=>{ lessonIndex = Math.min(lessonSteps.length-1, lessonIndex+1); renderLesson(); });
  document.getElementById('prevStep').addEventListener('click', ()=>{ lessonIndex = Math.max(0, lessonIndex-1); renderLesson(); });
  renderLesson();

  function showShape(name) {
    cube.visible = (name === 'Cube');
    sphere.visible = (name === 'Sphere');
    cylinder.visible = (name === 'Cylinder');
    if (explain) {
      if (name === 'Cube') explain.textContent = 'Cube: 6 faces, 12 edges, 8 vertices. Try counting faces while rotating.';
      if (name === 'Sphere') explain.textContent = 'Sphere: continuous curved surface with no edges or vertices.';
      if (name === 'Cylinder') explain.textContent = 'Cylinder: two circular faces and one curved surface.';
    }
  }

  const btnCube = document.getElementById('btnCube');
  const btnSphere = document.getElementById('btnSphere');
  const btnCylinder = document.getElementById('btnCylinder');
  if (btnCube) btnCube.addEventListener('click', () => showShape('Cube'));
  if (btnSphere) btnSphere.addEventListener('click', () => showShape('Sphere'));
  if (btnCylinder) btnCylinder.addEventListener('click', () => showShape('Cylinder'));

  function onWindowResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', onWindowResize);

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  showShape('Cube');
}
