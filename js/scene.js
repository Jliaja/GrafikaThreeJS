import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================================
// MODUL ANGGOTA 1: SCENE, KAMERA PERSPEKTIF, ORBIT CONTROLS & PENCAHAYAAN
// ============================================================================
export function buatSceneDasar(container) {
  const lebar = container.clientWidth || window.innerWidth;
  const tinggi = container.clientHeight || window.innerHeight;

  // 1. Scene & Kabut (Fog)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.FogExp2(0x87ceeb, 0.0045);

  // 2. Kamera Perspektif (FOV 45°, Rasio Layar, Near 0.1, Far 250)
  const camera = new THREE.PerspectiveCamera(45, lebar / tinggi, 0.1, 250);
  camera.position.set(16, 18, 26);

  // 3. WebGLRenderer dengan Bayangan Halus (Soft Shadow)
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(lebar, tinggi);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // 4. OrbitControls (Putar, Zoom, Geser/Pan)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 1, 0);
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 5;
  controls.maxDistance = 65;

  // 5. Wadah Kawasan Terpusat di (0, 0, 0)
  // Trik ini membuat rotasi & skala kawasan cukup 1 baris tanpa hitung pivot rumit.
  const kawasanGroup = new THREE.Group();
  scene.add(kawasanGroup);

  const isiKawasan = new THREE.Group();
  isiKawasan.position.set(-4.5, 0, -9.0);
  kawasanGroup.add(isiKawasan);

  // 6. Tanah Rumput Lingkungan Luar
  const tanahLuar = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 110),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.92 })
  );
  tanahLuar.rotation.x = -Math.PI / 2;
  tanahLuar.position.y = -0.01;
  tanahLuar.receiveShadow = true;
  scene.add(tanahLuar);

  // 7. Pencahayaan (AmbientLight, DirectionalLight Shadow, PointLight Ruangan)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.8);
  dirLight.position.set(20, 28, 18);
  dirLight.target.position.set(0, 0, 0);
  scene.add(dirLight.target);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 90;
  const luasBayangan = 34;
  dirLight.shadow.camera.left = -luasBayangan;
  dirLight.shadow.camera.right = luasBayangan;
  dirLight.shadow.camera.top = luasBayangan;
  dirLight.shadow.camera.bottom = -luasBayangan;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  const lampuRuangan = [];
  function tambahLampuTitik(x, y, z, warna = 0xffedd5, jarak = 12) {
    // decay = 1 agar cahaya ruangan dan lampu jalan tetap merata di Three.js r170
    const lampu = new THREE.PointLight(warna, 0.7, jarak, 1);
    lampu.position.set(x, y, z);
    isiKawasan.add(lampu);
    lampuRuangan.push(lampu);
    return lampu;
  }

  let modeMalam = false;
  function setModeMalam(aktif) {
    modeMalam = Boolean(aktif);
    if (modeMalam) {
      scene.background.setHex(0x0b1120);
      scene.fog.color.setHex(0x0b1120);
      dirLight.intensity = 0.2;
      ambientLight.intensity = 0.22;
      lampuRuangan.forEach((l) => { l.intensity = 3.6; });
    } else {
      scene.background.setHex(0x87ceeb);
      scene.fog.color.setHex(0x87ceeb);
      dirLight.intensity = 1.8;
      ambientLight.intensity = 0.65;
      lampuRuangan.forEach((l) => { l.intensity = 0.7; });
    }
    return modeMalam;
  }

  // 8. 4 Preset Sudut Kamera Perspektif (Depan, Kanan, Kiri, Atas)
  const sudutPreset = {
    depan: { pos: new THREE.Vector3(16, 18, 26), target: new THREE.Vector3(0, 1, 0) },
    kanan: { pos: new THREE.Vector3(28, 12, 2), target: new THREE.Vector3(0, 1, 0) },
    kiri:  { pos: new THREE.Vector3(-28, 12, 2), target: new THREE.Vector3(0, 1, 0) },
    atas:  { pos: new THREE.Vector3(0, 36, 0.1), target: new THREE.Vector3(0, 0, 0) }
  };

  let targetAnimPos = null;
  let targetAnimLook = null;

  controls.addEventListener('start', () => {
    targetAnimPos = null;
    targetAnimLook = null;
  });

  function ubahSudutKamera(nama) {
    const preset = sudutPreset[nama];
    if (!preset) return;
    targetAnimPos = preset.pos.clone();
    targetAnimLook = preset.target.clone();
  }

  function updateKamera() {
    if (!targetAnimPos || !targetAnimLook) return;
    camera.position.lerp(targetAnimPos, 0.1);
    controls.target.lerp(targetAnimLook, 0.1);
    if (camera.position.distanceTo(targetAnimPos) < 0.15) {
      camera.position.copy(targetAnimPos);
      controls.target.copy(targetAnimLook);
      targetAnimPos = null;
      targetAnimLook = null;
    }
  }

  return {
    scene,
    camera,
    renderer,
    controls,
    kawasanGroup,
    isiKawasan,
    tambahLampuTitik,
    setModeMalam,
    isModeMalam: () => modeMalam,
    ubahSudutKamera,
    updateKamera
  };
}
