/* engine/render.js: the renderer, the world scene and camera, and the gun-in-hand scene drawn on top.
   Settings come from tuning/render.js; a mission can override any of them in LEVEL.render
   (fov, near, far, bg, fog: [color, near, far], logDepth). */
const RC = Object.assign({}, TUNE_RENDER, LEVEL.render || {});
const renderer = new THREE.WebGLRenderer({ logarithmicDepthBuffer: !!RC.logDepth, canvas: $('c'), antialias: isTouch ? RC.antialiasPhone : true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? RC.pixelRatioPhone : RC.pixelRatio));
renderer.setSize(innerWidth, innerHeight, false);
renderer.autoClear = false;
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(RC.bg !== undefined ? RC.bg : 0x0b1026);
if (RC.fog) scene.fog = new THREE.Fog(RC.fog[0], RC.fog[1], RC.fog[2]);
const camera = new THREE.PerspectiveCamera(RC.fov, innerWidth / innerHeight, RC.near, RC.far);
camera.rotation.order = 'YXZ';
scene.add(camera);

/* the view model: guns live in their own scene so they never clip into walls */
const vmScene = new THREE.Scene();
const vmCam = new THREE.PerspectiveCamera(RC.vmFov, innerWidth / innerHeight, .01, 10);
const vmHemi = new THREE.HemisphereLight(0xc8b8a0, 0x40281a, .9); vmScene.add(vmHemi);
const vmSun = new THREE.DirectionalLight(0xffd8a0, .85); vmSun.position.set(-1, 2, 1); vmScene.add(vmSun);
const vmFlash = new THREE.PointLight(0xffb060, 0, 3, 2); vmFlash.position.set(.2, -.1, -1.1); vmScene.add(vmFlash);

/* three.js r128 culls an InstancedMesh (and moving points or lines) by its first copy's bounds, so whole rows of
   trees or walls vanish as you turn; and flat decals just above a floor fight it for depth. This fixes both. */
let cullT = -1e9;
function fixCull(now) {
  if (now - cullT < 500) return; cullT = now;
  scene.traverse(o => {
    if ((o.isInstancedMesh || o.isPoints || o.isLine) && o.frustumCulled && !o.userData.keepCull) o.frustumCulled = false;
    if (o.isMesh && !o.userData.pofs && o.geometry && /Plane|Circle|Ring/.test(o.geometry.type) && Math.abs(Math.abs(o.rotation.x) - Math.PI / 2) < .01 && o.position.y > .001 && o.position.y < .2) {
      o.userData.pofs = 1; for (const m of [].concat(o.material)) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4; }
    }
  });
}
function onResize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = vmCam.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); vmCam.updateProjectionMatrix();
  NUT.emit('resize');
}
addEventListener('resize', onResize);
function renderFrame(withGun) {
  if (window.__noRender) return; // headless tests step the game without drawing
  renderer.clear(); renderer.render(scene, camera);
  if (withGun && vmScene.visible !== false) { renderer.clearDepth(); renderer.render(vmScene, vmCam); }
}
