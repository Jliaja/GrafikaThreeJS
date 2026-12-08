import * as THREE from 'three';
import { buatSceneDasar } from './scene.js';
import { buatSemuaBangunan } from './bangunan.js';
import { buatLingkungan } from './lingkungan.js';

// ============================================================================
// MODUL UTAMA: MERAKIT SCENE, RAYCASTER INTERAKTIF, TRANSFORMASI & ANIMASI
// ============================================================================
function mulaiAplikasi() {
  const container = document.getElementById('canvas-container');
  if (!container) return;

  // 1. Inisialisasi Scene, Kamera, OrbitControls & Pencahayaan (Anggota 1)
  const {
    scene,
    camera,
    renderer,
    controls,
    kawasanGroup,
    isiKawasan,
    tambahLampuTitik,
    setModeMalam,
    isModeMalam,
    ubahSudutKamera,
    updateKamera
  } = buatSceneDasar(container);

  // 2. Bangun Objek 3D Programmatic
  const daftarInteraktif = [];
  const daftarPintu = [];
  const daftarAtap = [];

  const bangunan = buatSemuaBangunan({
    isiKawasan,
    tambahLampuTitik,
    daftarInteraktif,
    daftarPintu,
    daftarAtap
  });

  const lingkungan = buatLingkungan({
    isiKawasan,
    tambahLampuTitik,
    daftarInteraktif
  });

  // 3. Penanda Seleksi Objek (Scaling Denyut saat diklik)
  const selectMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.33, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  selectMarker.rotation.x = -Math.PI / 2;
  selectMarker.visible = false;
  scene.add(selectMarker);

  // 4. Status Aplikasi
  let modeAtap = 1; // 0 = Sembunyi, 1 = Transparan, 2 = Solid
  let semuaPintuTerbuka = false;
  let animasiAktif = true;
  let waktuAnimasi = 0;

  // 5. Referensi Elemen UI
  const panelKontrol = document.getElementById('control-panel');
  const btnTogglePanel = document.getElementById('btn-toggle-panel');
  const kartuInfo = document.getElementById('inspector-card');
  const btnTutupInfo = document.getElementById('btn-close-inspector');
  const btnBukaInfo = document.getElementById('btn-open-inspector');

  const tombolKamera = Array.from(document.querySelectorAll('[data-cam-preset]'));
  const btnResetKamera = document.getElementById('btn-reset-cam');
  const btnPintu = document.getElementById('btn-doors');
  const btnAtap = document.getElementById('btn-roof');
  const btnCahaya = document.getElementById('btn-light');
  const btnAnimasi = document.getElementById('btn-anim');

  const sliderRot = document.getElementById('slider-rot');
  const sliderScale = document.getElementById('slider-scale');
  const sliderTrans = document.getElementById('slider-trans');
  const valRot = document.getElementById('val-rot');
  const valScale = document.getElementById('val-scale');
  const valTrans = document.getElementById('val-trans');
  const btnResetTransform = document.getElementById('btn-reset-transform');

  const infoJudul = document.getElementById('info-title');
  const infoDeskripsi = document.getElementById('info-desc');
  const infoKoordinat = document.getElementById('obj-coords');
  const infoTag = document.getElementById('info-tags');

  // Atur panel terbuka di desktop, terlipat di layar kecil
  let panelTerbuka = window.innerWidth >= 900;
  function sinkronPanel() {
    panelKontrol.classList.toggle('is-collapsed', !panelTerbuka);
    btnTogglePanel.textContent = panelTerbuka ? 'Tutup Kontrol' : 'Buka Kontrol';
  }
  sinkronPanel();

  function aturInfoTerlihat(tampil) {
    kartuInfo.classList.toggle('is-hidden', !tampil);
    btnBukaInfo.classList.toggle('is-hidden', tampil);
  }

  function aturTombolKameraAktif(nama) {
    tombolKamera.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.camPreset === nama);
    });
  }

  // Event Tombol UI
  btnTogglePanel.addEventListener('click', () => {
    panelTerbuka = !panelTerbuka;
    sinkronPanel();
  });
  btnTutupInfo.addEventListener('click', () => aturInfoTerlihat(false));
  btnBukaInfo.addEventListener('click', () => aturInfoTerlihat(true));

  tombolKamera.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sudut = btn.dataset.camPreset;
      aturTombolKameraAktif(sudut);
      ubahSudutKamera(sudut);
    });
  });

  btnResetKamera.addEventListener('click', () => {
    aturTombolKameraAktif('depan');
    ubahSudutKamera('depan');
  });

  btnPintu.addEventListener('click', () => {
    semuaPintuTerbuka = !semuaPintuTerbuka;
    daftarPintu.forEach((p) => { p.terbuka = semuaPintuTerbuka; });
    btnPintu.textContent = semuaPintuTerbuka ? 'Tutup Semua Pintu' : 'Buka Semua Pintu';
    btnPintu.classList.toggle('is-active', semuaPintuTerbuka);
  });

  btnAtap.addEventListener('click', () => {
    modeAtap = (modeAtap + 1) % 3;
    bangunan.ubahModeAtap(modeAtap);
    const labelAtap = ['Atap: Sembunyi', 'Atap: Transparan', 'Atap: Solid Genteng'];
    btnAtap.textContent = labelAtap[modeAtap];
  });

  btnCahaya.addEventListener('click', () => {
    const malam = setModeMalam(!isModeMalam());
    btnCahaya.textContent = malam ? 'Mode: Malam (Lampu ON)' : 'Mode: Siang Hari';
    btnCahaya.classList.toggle('is-night', malam);
  });

  btnAnimasi.addEventListener('click', () => {
    animasiAktif = !animasiAktif;
    btnAnimasi.textContent = animasiAktif ? 'Animasi: Aktif' : 'Animasi: Jeda';
    btnAnimasi.classList.toggle('is-paused', !animasiAktif);
  });

  // 6. Slider Transformasi Geometri (Rotation, Scaling, Translation)
  sliderRot.addEventListener('input', (e) => {
    const derajat = parseFloat(e.target.value);
    valRot.textContent = `${derajat}°`;
    kawasanGroup.rotation.y = THREE.MathUtils.degToRad(derajat);
    selectMarker.visible = false;
  });

  sliderScale.addEventListener('input', (e) => {
    const skala = parseFloat(e.target.value);
    valScale.textContent = `${skala.toFixed(2)}x`;
    kawasanGroup.scale.setScalar(skala);
    selectMarker.visible = false;
  });

  sliderTrans.addEventListener('input', (e) => {
    const geserZ = parseFloat(e.target.value);
    valTrans.textContent = `${geserZ.toFixed(1)} m`;
    lingkungan.grupMotor.position.z = geserZ;
    selectMarker.visible = false;
  });

  btnResetTransform.addEventListener('click', () => {
    sliderRot.value = '0';
    sliderScale.value = '1.0';
    sliderTrans.value = '0';
    valRot.textContent = '0°';
    valScale.textContent = '1.00x';
    valTrans.textContent = '0.0 m';
    kawasanGroup.rotation.y = 0;
    kawasanGroup.scale.setScalar(1);
    lingkungan.grupMotor.position.z = 0;
    selectMarker.visible = false;
  });

  // 7. Raycaster Interaktif (Klik Objek -> Info & Buka/Tutup Pintu)
  const raycaster = new THREE.Raycaster();
  const mouseNDC = new THREE.Vector2();
  const titikDown = { x: 0, y: 0 };

  function cekTerlihat(obj) {
    let curr = obj;
    while (curr) {
      if (!curr.visible) return false;
      curr = curr.parent;
    }
    return true;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    titikDown.x = e.clientX;
    titikDown.y = e.clientY;
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - titikDown.x, e.clientY - titikDown.y) > 5) return;

    const rect = renderer.domElement.getBoundingClientRect();
    mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouseNDC, camera);
    const hasil = raycaster.intersectObjects(daftarInteraktif, false);

    let terpilih = null;
    for (const hit of hasil) {
      if (!cekTerlihat(hit.object)) continue;
      if (hit.object.userData.adalahAtap && modeAtap !== 2) continue;
      terpilih = hit;
      break;
    }

    if (terpilih && terpilih.object.userData.info) {
      const { judul, deskripsi, tags } = terpilih.object.userData.info;
      const p = terpilih.point;

      infoJudul.textContent = judul;
      infoDeskripsi.textContent = deskripsi;
      infoKoordinat.textContent = `X:${p.x.toFixed(1)}, Y:${p.y.toFixed(1)}, Z:${p.z.toFixed(1)}`;
      infoTag.innerHTML = '';
      (tags || []).forEach((t) => {
        const span = document.createElement('span');
        span.className = 'tag-badge';
        span.textContent = t;
        infoTag.appendChild(span);
      });
      aturInfoTerlihat(true);

      selectMarker.position.set(p.x, p.y + 0.05, p.z);
      selectMarker.visible = true;

      if (terpilih.object.userData.pintu) {
        terpilih.object.userData.pintu.terbuka = !terpilih.object.userData.pintu.terbuka;
      }
    }
  });

  // 8. Responsif saat Ukuran Jendela Berubah
  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // 9. Loop Animasi Utama
  const clock = new THREE.Clock();
  let totalWaktu = 0;
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    totalWaktu += delta;

    updateKamera();

    // Animasi Rotation engsel semua pintu
    const langkahPintu = 1 - Math.exp(-8.5 * delta);
    for (let i = 0; i < daftarPintu.length; i++) {
      const p = daftarPintu[i];
      const targetSudut = p.rotAwal + (p.terbuka ? p.arahBuka : 0);
      p.pivot.rotation.y += (targetSudut - p.pivot.rotation.y) * langkahPintu;
    }

    if (animasiAktif) {
      waktuAnimasi += delta;

      // Rotation kipas angin & roda motor
      bangunan.balingKipas.rotation.z += 9.0 * delta;
      for (let i = 0; i < lingkungan.daftarRoda.length; i++) {
        lingkungan.daftarRoda[i].rotation.x += 1.8 * delta;
      }

      // Animasi orang tidur ngorok (napas dada, mulut & huruf ZzzZZZzzz melayang)
      for (let i = 0; i < bangunan.daftarOrangTidur.length; i++) {
        const tdr = bangunan.daftarOrangTidur[i];
        const napas = Math.sin(waktuAnimasi * 2.2 + tdr.fase);
        tdr.dada.scale.y = 1.0 + 0.16 * napas;
        tdr.mulut.scale.setScalar(0.85 + 0.35 * Math.max(0, -napas));

        for (let zIdx = 0; zIdx < tdr.zList.length; zIdx++) {
          const zItem = tdr.zList[zIdx];
          const pZ = (waktuAnimasi * 0.35 + zItem.offset + tdr.fase * 0.17) % 1.0;
          zItem.sprite.position.y = 0.35 + pZ * 1.65;
          zItem.sprite.position.x = Math.sin(pZ * Math.PI * 2.6 + tdr.fase) * 0.22;
          const skalaZ = 0.18 + pZ * 0.38;
          zItem.sprite.scale.set(skalaZ, skalaZ, 1);
          zItem.sprite.material.opacity = Math.sin(pZ * Math.PI) * 0.98;
        }
      }

      // Rotation ayunan jemuran
      for (let i = 0; i < lingkungan.daftarJemuran.length; i++) {
        const j = lingkungan.daftarJemuran[i];
        j.pivot.rotation.x = 0.08 * Math.sin(waktuAnimasi * 2.2 + j.fase);
      }

      // Animasi 2 orang duduk merokok sambil scroll HP di kursi bambu teras
      for (let i = 0; i < lingkungan.daftarPerokok.length; i++) {
        const pr = lingkungan.daftarPerokok[i];

        // Gerakan tangan scroll HP & feed layar bergerak naik
        pr.sikuHP.rotation.x = -1.05 + 0.10 * Math.sin(waktuAnimasi * 4.2 + pr.fase);
        pr.kartuFeed.position.y = ((waktuAnimasi * 0.11 + pr.fase * 0.1) % 0.08) - 0.04;

        // Gerakan tangan menghisap rokok, kepala sedikit terangkat & bara menyala
        const gelombang = Math.max(0, Math.sin(waktuAnimasi * 1.1 + pr.fase));
        const hisap = gelombang * gelombang;
        pr.pivotLenganRokok.rotation.set(
          -0.45 - 0.70 * hisap,
          0,
          (-0.05 - 0.20 * hisap) * pr.sisiRokok
        );
        pr.sikuRokok.rotation.set(
          -0.85 - 1.30 * hisap,
          0,
          (-0.10 - 0.48 * hisap) * pr.sisiRokok
        );
        pr.kepalaGroup.rotation.x = 0.26 - 0.12 * hisap;
        pr.baraRokok.scale.setScalar(0.9 + 0.55 * hisap);

        // Kepulan asap rokok naik (Translation) & mengembang (Scaling)
        for (let k = 0; k < pr.asapList.length; k++) {
          const aRokok = pr.asapList[k];
          const pAsap = (waktuAnimasi * 0.45 + aRokok.offset + pr.fase * 0.2) % 1.0;
          aRokok.mesh.position.y = 1.18 + pAsap * 0.55;
          aRokok.mesh.position.x = pr.sisiRokok * 0.05 + Math.sin(waktuAnimasi * 2.0 + aRokok.offset) * 0.04;
          aRokok.mesh.scale.setScalar(0.65 + pAsap * 0.95);
        }
      }

      // Rotation ikan berenang di kolam
      for (let i = 0; i < lingkungan.daftarIkan.length; i++) {
        const ik = lingkungan.daftarIkan[i];
        ik.pivot.rotation.y += 1.4 * ik.kecepatan * delta;
      }

      // Scaling nyala api & Translation + Scaling asap
      const kedip = 0.85 + 0.3 * Math.sin(waktuAnimasi * 14.0);
      lingkungan.apiMesh.scale.set(1, kedip, 1);

      for (let i = 0; i < lingkungan.daftarAsap.length; i++) {
        const a = lingkungan.daftarAsap[i];
        const progres = (waktuAnimasi * 0.7 + a.offset) % 2.2;
        a.mesh.position.y = 0.75 + progres;
        const skalaAsap = 0.7 + progres * 0.55;
        a.mesh.scale.setScalar(skalaAsap);
      }
    }

    // Animasi Scaling denyut pada cincin penanda klik
    if (selectMarker.visible) {
      const denyut = 1.0 + 0.22 * Math.sin(totalWaktu * 5.0);
      selectMarker.scale.set(denyut, denyut, 1);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  // 10. Cleanup saat halaman ditutup
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    controls.dispose();
    renderer.dispose();
  });
}

mulaiAplikasi();
