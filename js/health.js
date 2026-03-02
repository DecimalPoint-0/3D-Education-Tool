/* health.js - simple 3D body parts visualization with click-to-highlight (ES module) */
import * as THREE from 'three';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.152.2/examples/jsm/controls/OrbitControls.js';

const container = document.getElementById('canvas3d');
if (!container) {
  console.warn('health.js: #canvas3d not found');
} else {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfafafa);

  const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 1.6, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(5, 10, 7);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0x666666, 0.8));

  // Simple body using primitives
  const materialSkin = new THREE.MeshStandardMaterial({ color: 0xffd6b6 });
  const materialOrg = new THREE.MeshStandardMaterial({ color: 0xff6b6b });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), materialSkin.clone());
  head.position.set(0, 2.0, 0);
  head.name = 'Head';

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 0.5), materialSkin.clone());
  torso.position.set(0, 1.2, 0);
  torso.name = 'Torso';

  const stomach = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), materialOrg.clone());
  stomach.position.set(0, 1.0, 0.2);
  stomach.name = 'Stomach';

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 0.25), materialSkin.clone());
  leftArm.position.set(-0.75, 1.2, 0);
  leftArm.name = 'Left Arm';

  const rightArm = leftArm.clone();
  rightArm.position.set(0.75, 1.2, 0);
  rightArm.name = 'Right Arm';

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 0.3), materialSkin.clone());
  leftLeg.position.set(-0.25, 0.0, 0);
  leftLeg.name = 'Left Leg';

  const rightLeg = leftLeg.clone();
  rightLeg.position.set(0.25, 0.0, 0);
  rightLeg.name = 'Right Leg';

  scene.add(head, torso, stomach, leftArm, rightArm, leftLeg, rightLeg);
  scene.add(new THREE.GridHelper(6, 12, 0xdddddd, 0xeeeeee));

  // Lesson panel integration
  const explainEl = document.getElementById('explain');
  const lessonSteps = Array.from(document.querySelectorAll('#lessonSteps .step'));
  let lessonIndex = 0;
  function renderLesson(){
    lessonSteps.forEach((s,i)=> s.classList.toggle('active', i===lessonIndex));
    const t = lessonSteps[lessonIndex] && lessonSteps[lessonIndex].textContent;
    if (explainEl && t) explainEl.textContent = t;
  }
  const nextBtn = document.getElementById('nextStep');
  const prevBtn = document.getElementById('prevStep');
  if (nextBtn) nextBtn.addEventListener('click', ()=>{ lessonIndex = Math.min(lessonSteps.length-1, lessonIndex+1); renderLesson(); });
  if (prevBtn) prevBtn.addEventListener('click', ()=>{ lessonIndex = Math.max(0, lessonIndex-1); renderLesson(); });
  if (lessonSteps.length) renderLesson();

  // Accessibility + tooltip support
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const tooltip = document.getElementById('tooltip');
  let highlighted = null;
  const clickable = [head, torso, stomach, leftArm, rightArm, leftLeg, rightLeg];

  function setHighlight(obj) {
    if (highlighted && highlighted !== obj) {
      highlighted.material.emissive && highlighted.material.emissive.setHex(0x000000);
    }
    highlighted = obj;
    if (obj && obj.material.emissive) obj.material.emissive.setHex(0x333333);
  }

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
    const intersects = raycaster.intersectObjects(clickable, true).filter(i => !!i.object.name);
    if (intersects.length) {
      const obj = intersects[0].object;
      showTooltip(obj.name, e.clientX, e.clientY);
    } else {
      hideTooltip();
    }
  });
  container.addEventListener('pointerleave', hideTooltip);

  // click to highlight and update explanation
  container.addEventListener('click', (event) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(clickable, true).filter(i => !!i.object.name);
    if (intersects.length) {
      const obj = intersects[0].object;
      setHighlight(obj);
      const explainEl = document.getElementById('explain');
      if (explainEl) {
        const info = {
          'Head': 'Head: contains the brain and sensory organs.',
          'Torso': 'Torso: protects vital organs like the heart and lungs.',
          'Stomach': 'Stomach: part of the digestive system where food is broken down.',
          'Left Arm': 'Left Arm: used to hold and manipulate objects.',
          'Right Arm': 'Right Arm: used to hold and manipulate objects.',
          'Left Leg': 'Left Leg: used for standing and walking.',
          'Right Leg': 'Right Leg: used for standing and walking.'
        };
        explainEl.textContent = info[obj.name] || obj.name;
      }
    }
  }, false);

  // Keyboard support: Arrow keys rotate/zoom, Enter cycles and selects an organ
  let organIndex = 0;
  container.addEventListener('keydown', (ev) => {
    switch (ev.key) {
      case 'ArrowLeft': controls.rotateLeft(0.18); controls.update(); break;
      case 'ArrowRight': controls.rotateLeft(-0.18); controls.update(); break;
      case 'ArrowUp': try{ controls.dollyIn(1.08); }catch(e){} controls.update(); break;
      case 'ArrowDown': try{ controls.dollyOut(1.08); }catch(e){} controls.update(); break;
      case 'Enter':
        organIndex = (organIndex + 1) % clickable.length;
        setHighlight(clickable[organIndex]);
        const explainEl2 = document.getElementById('explain');
        if (explainEl2) explainEl2.textContent = clickable[organIndex].name;
        break;
      default: return;
    }
    ev.preventDefault();
  });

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
}
