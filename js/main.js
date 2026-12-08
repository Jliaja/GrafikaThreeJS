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
    daftarPintu.forEach((p) => {
      p.terbuka = p.terkunci ? true : semuaPintuTerbuka;
    });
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

      if (terpilih.object.userData.pintu && !terpilih.object.userData.pintu.terkunci) {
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

  function lerpSudut(a, b, t) {
    let selisih = (b - a + Math.PI) % (Math.PI * 2);
    if (selisih < 0) selisih += Math.PI * 2;
    selisih -= Math.PI;
    return a + selisih * t;
  }

  function animate() {
    rafId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    totalWaktu += delta;

    updateKamera();

    // Animasi Rotation engsel semua pintu (pintu terkunci tetap terbuka)
    const langkahPintu = 1 - Math.exp(-8.5 * delta);
    for (let i = 0; i < daftarPintu.length; i++) {
      const p = daftarPintu[i];
      const sedangTerbuka = p.terkunci ? true : p.terbuka;
      const targetSudut = p.rotAwal + (sedangTerbuka ? p.arahBuka : 0);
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

      // Animasi penghuni Kamar Tengah duduk main komputer (PC Gaming)
      if (bangunan.pemainKomputer) {
        const pc = bangunan.pemainKomputer;
        pc.atasKursi.rotation.y = 0.05 * Math.sin(waktuAnimasi * 1.3);
        pc.kepalaGamer.rotation.y = 0.09 * Math.sin(waktuAnimasi * 2.1);
        pc.kepalaGamer.rotation.x = 0.04 * Math.sin(waktuAnimasi * 3.1);

        // Tangan kiri mengetik keyboard cepat
        pc.lenganKetik.siku.rotation.x = -1.02 + 0.08 * Math.sin(waktuAnimasi * 15.5);
        pc.lenganKetik.siku.rotation.z = -0.22 + 0.05 * Math.cos(waktuAnimasi * 11.2);

        // Tangan kanan menggeser & klik mouse
        const geserMouseZ = 0.036 * Math.sin(waktuAnimasi * 3.4);
        const geserMouseX = 0.016 * Math.cos(waktuAnimasi * 4.8);
        pc.mousePC.position.z = 0.22 + geserMouseZ;
        pc.mousePC.position.x = -0.13 + geserMouseX;
        pc.lenganMouse.bahu.rotation.z = 0.04 - geserMouseZ * 1.4;
        pc.lenganMouse.siku.rotation.x = -1.02 - geserMouseX * 1.6;

        // Visual objek pada layar monitor & kipas RGB casing berputar
        pc.objekLayarBergerak.position.z = -0.06 + 0.15 * Math.sin(waktuAnimasi * 2.7);
        pc.objekLayarBergerak.position.y = 1.03 + 0.035 * Math.cos(waktuAnimasi * 3.9);
        pc.fanRgbPC.rotation.y += 8.0 * delta;
      }

      // Animasi penghuni Kamar Depan duduk lesehan masak mie di panci listrik
      if (bangunan.pemasakMie) {
        const pm = bangunan.pemasakMie;
        const putarAduk = waktuAnimasi * 4.8;
        const sAduk = Math.sin(putarAduk);
        const cAduk = Math.cos(putarAduk);
        const angkatSumpit = Math.max(0, Math.sin(waktuAnimasi * 1.6));

        pm.pivotLenganAduk.rotation.set(
          -0.98 - 0.14 * angkatSumpit + 0.06 * sAduk,
          0,
          0.15 + 0.10 * cAduk
        );
        pm.sikuAduk.rotation.set(
          -0.28 - 0.16 * angkatSumpit + 0.08 * cAduk,
          0,
          0.14 - 0.09 * sAduk
        );
        pm.pivotLenganKiri.rotation.x = -0.68 + 0.04 * Math.sin(waktuAnimasi * 2.3);

        pm.badanAtas.rotation.z = 0.025 * cAduk;
        pm.kepalaGroup.rotation.x = 0.34 + 0.04 * Math.sin(waktuAnimasi * 2.6);

        // Mie & kuah mendidih berputar pelan + uap panas mengepul naik
        pm.isiMieGroup.rotation.y += 1.3 * delta;
        pm.isiMieGroup.position.y = 0.166 + 0.003 * Math.sin(waktuAnimasi * 10.0);

        for (let u = 0; u < pm.uapMieList.length; u++) {
          const itemUap = pm.uapMieList[u];
          const pUap = (waktuAnimasi * 0.55 + itemUap.offset) % 1.0;
          itemUap.mesh.position.y = 0.20 + pUap * 0.50;
          itemUap.mesh.position.x = Math.sin(waktuAnimasi * 2.8 + itemUap.offset * 6.0) * 0.032;
          itemUap.mesh.position.z = Math.cos(waktuAnimasi * 2.4 + itemUap.offset * 6.0) * 0.032;
          itemUap.mesh.scale.setScalar(0.65 + pUap * 0.95);
        }
      }

      // Rotation ayunan jemuran
      for (let i = 0; i < lingkungan.daftarJemuran.length; i++) {
        const j = lingkungan.daftarJemuran[i];
        j.pivot.rotation.x = 0.08 * Math.sin(waktuAnimasi * 2.2 + j.fase);
      }

      // Animasi orang merokok sambil scroll HP (duduk di kursi bambu & jongkok di pintu kamar belakang)
      for (let i = 0; i < lingkungan.daftarPerokok.length; i++) {
        const pr = lingkungan.daftarPerokok[i];

        // Gerakan tangan scroll HP & feed layar bergerak naik
        const sikuHPAwal = pr.sikuHPAwal ?? -1.05;
        pr.sikuHP.rotation.x = sikuHPAwal + 0.10 * Math.sin(waktuAnimasi * 4.2 + pr.fase);
        pr.kartuFeed.position.y = ((waktuAnimasi * 0.11 + pr.fase * 0.1) % 0.08) - 0.04;

        // Gerakan tangan menghisap rokok, kepala sedikit terangkat & bara menyala
        const gelombang = Math.max(0, Math.sin(waktuAnimasi * 1.1 + pr.fase));
        const hisap = gelombang * gelombang;
        const bahuAwalX = pr.bahuRokokAwalX ?? -0.45;
        const bahuAyunX = pr.bahuRokokAyunX ?? 0.70;
        const sikuAwalX = pr.sikuRokokAwalX ?? -0.85;
        const sikuAyunX = pr.sikuRokokAyunX ?? 1.30;
        const kepalaAwalX = pr.kepalaAwalX ?? 0.26;

        pr.pivotLenganRokok.rotation.set(
          bahuAwalX - bahuAyunX * hisap,
          0,
          (-0.05 - 0.20 * hisap) * pr.sisiRokok
        );
        pr.sikuRokok.rotation.set(
          sikuAwalX - sikuAyunX * hisap,
          0,
          (-0.10 - 0.48 * hisap) * pr.sisiRokok
        );
        pr.kepalaGroup.rotation.x = kepalaAwalX - 0.12 * hisap;
        pr.baraRokok.scale.setScalar(0.9 + 0.55 * hisap);

        if (pr.badanJongkok) {
          pr.badanJongkok.position.y = pr.badanAwalY + 0.012 * Math.sin(waktuAnimasi * 2.3 + pr.fase);
        }

        // Kepulan asap rokok naik (Translation) & mengembang (Scaling)
        const tinggiAsap = pr.tinggiAsap ?? 1.18;
        for (let k = 0; k < pr.asapList.length; k++) {
          const aRokok = pr.asapList[k];
          const pAsap = (waktuAnimasi * 0.45 + aRokok.offset + pr.fase * 0.2) % 1.0;
          aRokok.mesh.position.y = tinggiAsap + pAsap * 0.55;
          aRokok.mesh.position.x = pr.sisiRokok * 0.05 + Math.sin(waktuAnimasi * 2.0 + aRokok.offset) * 0.04;
          aRokok.mesh.scale.setScalar(0.65 + pAsap * 0.95);
        }
      }

      // Animasi orang mencuci piring di wastafel depan kamar mandi
      if (bangunan.pencuciPiring) {
        const cp = bangunan.pencuciPiring;
        const putarGosok = waktuAnimasi * 6.4;
        const sGosok = Math.sin(putarGosok);
        const cGosok = Math.cos(putarGosok);

        cp.pivotLenganSpons.rotation.set(-0.82 + 0.11 * sGosok, 0, 0.26 + 0.13 * cGosok);
        cp.sikuSpons.rotation.set(-0.50 + 0.14 * cGosok, 0, 0.26 - 0.12 * sGosok);
        cp.busaSpons.scale.setScalar(0.9 + 0.28 * Math.abs(sGosok));

        cp.sikuPiring.rotation.x = -0.46 + 0.07 * Math.sin(waktuAnimasi * 2.5);
        cp.piringGroup.rotation.z = -0.25 + 0.14 * Math.sin(waktuAnimasi * 2.6);

        cp.badanAtas.rotation.z = 0.03 * cGosok;
        cp.kepalaGroup.rotation.x = 0.28 + 0.04 * Math.sin(waktuAnimasi * 3.2);
        cp.kepalaGroup.rotation.y = 0.06 * sGosok;

        const denyutAir = 0.88 + 0.22 * Math.sin(waktuAnimasi * 15.0);
        cp.aliranAir.scale.set(denyutAir, 1.0, denyutAir);
        for (let b = 0; b < cp.daftarBusa.length; b++) {
          const bs = cp.daftarBusa[b];
          const sBusa = 0.85 + 0.28 * Math.sin(waktuAnimasi * 3.8 + bs.fase);
          bs.mesh.scale.setScalar(sBusa);
          bs.mesh.position.y = 0.948 + 0.012 * Math.sin(waktuAnimasi * 2.8 + bs.fase);
        }
      }

      // Rotation ikan berenang di kolam
      for (let i = 0; i < lingkungan.daftarIkan.length; i++) {
        const ik = lingkungan.daftarIkan[i];
        ik.pivot.rotation.y += 1.4 * ik.kecepatan * delta;
      }

      // Animasi 5 ekor ayam kampung berkeliling acak & mematuk mencari makan dekat kolam
      if (lingkungan.daftarAyam) {
        for (let i = 0; i < lingkungan.daftarAyam.length; i++) {
          const aym = lingkungan.daftarAyam[i];
          if (aym.mode === 'jalan') {
            const dx = aym.tujuan.x - aym.grup.position.x;
            const dz = aym.tujuan.z - aym.grup.position.z;
            const jarak = Math.hypot(dx, dz);

            if (jarak < 0.10) {
              aym.mode = 'patuk';
              aym.sisaWaktuPatuk = 1.4 + Math.random() * 1.8;
              aym.kakiKiri.rotation.x = 0;
              aym.kakiKanan.rotation.x = 0;
            } else {
              const maju = Math.min(jarak, aym.kecepatan * delta);
              aym.grup.position.x += (dx / jarak) * maju;
              aym.grup.position.z += (dz / jarak) * maju;

              const sudutTarget = Math.atan2(dx, dz);
              aym.grup.rotation.y = lerpSudut(aym.grup.rotation.y, sudutTarget, Math.min(1, 7.5 * delta));

              const irama = waktuAnimasi * 15.0 + aym.fase;
              const ayunKaki = Math.sin(irama);
              aym.kakiKiri.rotation.x = 0.62 * ayunKaki;
              aym.kakiKanan.rotation.x = -0.62 * ayunKaki;
              aym.pivotBadan.position.y = 0.18 + Math.abs(ayunKaki) * 0.014;
              aym.pivotBadan.rotation.x = 0.06;
              aym.pivotBadan.rotation.z = 0.05 * ayunKaki;
              aym.kepalaGroup.rotation.set(0.14 * Math.sin(irama * 2.0), 0, 0);

              const kepakJalan = 0.07 + 0.06 * Math.abs(ayunKaki);
              aym.sayapKiri.rotation.z = kepakJalan;
              aym.sayapKanan.rotation.z = -kepakJalan;
              aym.ekor.rotation.y = 0.12 * ayunKaki;
            }
          } else {
            aym.sisaWaktuPatuk -= delta;
            const gelombangPatuk = Math.sin(waktuAnimasi * 13.0 + aym.fase);
            const patukTurun = Math.max(0, gelombangPatuk);
            const ketukan = patukTurun * patukTurun;

            aym.pivotBadan.position.y = 0.18 - 0.035 * ketukan;
            aym.pivotBadan.rotation.x = 0.86 * ketukan;
            aym.pivotBadan.rotation.z = 0;
            aym.kepalaGroup.rotation.x = 0.62 * ketukan;
            aym.kepalaGroup.rotation.y = ketukan < 0.15 ? 0.35 * Math.sin(waktuAnimasi * 3.6 + aym.fase) : 0;

            const kepakPatuk = 0.05 + 0.22 * ketukan;
            aym.sayapKiri.rotation.z = kepakPatuk;
            aym.sayapKanan.rotation.z = -kepakPatuk;
            aym.ekor.rotation.y = 0.08 * Math.sin(waktuAnimasi * 8.0 + aym.fase);

            if (aym.sisaWaktuPatuk <= 0) {
              aym.tujuan = aym.pilihTujuanBaru(aym.grup.position.x, aym.grup.position.z);
              aym.mode = 'jalan';
            }
          }
        }
      }

      // Animasi warga ke-2 berjalan mencari sampah & menaruhnya ke api
      let lonjakanApiSampah = 0;
      if (lingkungan.pencariSampah) {
        const ps = lingkungan.pencariSampah;
        const durasiSiklus = 7.8;
        const totalSiklus = waktuAnimasi / durasiSiklus;
        const idxSpot = Math.floor(totalSiklus) % ps.daftarTitikSampah.length;
        const u = totalSiklus - Math.floor(totalSiklus);

        const spot = ps.daftarTitikSampah[idxSpot];
        const dx = spot.x - ps.posApi.x;
        const dz = spot.z - ps.posApi.z;
        const jarak = Math.hypot(dx, dz) || 1;
        const nx = dx / jarak;
        const nz = dz / jarak;
        const px = -nz;
        const pz = nx;

        const posAmbilX = spot.x - nx * 0.42;
        const posAmbilZ = spot.z - nz * 0.42;
        const sudutKeSpot = Math.atan2(dx, dz);
        const sudutKePosApi = Math.atan2(-dx, -dz);
        const sudutHadapApi = Math.atan2(-ps.posApi.x, -ps.posApi.z);

        for (let s = 0; s < ps.daftarTitikSampah.length; s++) {
          if (s !== idxSpot) {
            ps.daftarTitikSampah[s].grup.visible = true;
          }
        }

        if (u < 0.34) {
          // Fase 1: Jalan berkeliling menyisir rumput mencari sampah
          const t = u / 0.34;
          const goyangCari = Math.sin(t * Math.PI) * 0.22;
          const curX = ps.posApi.x + (posAmbilX - ps.posApi.x) * t + px * goyangCari;
          const curZ = ps.posApi.z + (posAmbilZ - ps.posApi.z) * t + pz * goyangCari;
          ps.grup.position.set(curX, 0, curZ);

          const putarAwal = Math.min(1, t / 0.18);
          const belokCari = Math.sin(t * Math.PI * 2.0) * 0.14 * Math.sin(t * Math.PI);
          ps.grup.rotation.y = lerpSudut(sudutHadapApi, sudutKeSpot + belokCari, putarAwal);

          const langkah = Math.sin(waktuAnimasi * 9.5);
          ps.pivotKakiKiri.rotation.x = 0.56 * langkah;
          ps.pivotKakiKanan.rotation.x = -0.56 * langkah;
          ps.pivotLenganKiri.rotation.set(-0.46 * langkah, 0, 0);
          ps.pivotLenganKanan.rotation.set(0.46 * langkah, 0, 0);
          ps.pinggul.position.y = 0.78 + Math.abs(langkah) * 0.035;
          ps.pivotBadan.rotation.x = 0.08;

          ps.kepalaGroup.rotation.x = 0.24;
          ps.kepalaGroup.rotation.y = 0.38 * Math.sin(t * Math.PI * 3.0);

          spot.grup.visible = true;
          ps.sampahDiTangan.visible = false;
          ps.sampahTerlempar.visible = false;
        } else if (u < 0.50) {
          // Fase 2: Membungkuk memungut sampah
          const t = (u - 0.34) / 0.16;
          const bungkuk = Math.sin(t * Math.PI);
          ps.grup.position.set(posAmbilX, 0, posAmbilZ);
          ps.grup.rotation.y = sudutKeSpot;

          ps.pivotKakiKiri.rotation.x = 0;
          ps.pivotKakiKanan.rotation.x = 0;
          ps.pinggul.position.y = 0.78 - 0.11 * bungkuk;
          ps.pivotBadan.rotation.x = 0.08 + 0.78 * bungkuk;
          ps.kepalaGroup.rotation.set(0.28, 0, 0);

          const sudahPegang = t >= 0.5;
          spot.grup.visible = !sudahPegang;
          ps.sampahDiTangan.visible = sudahPegang;
          ps.sampahTerlempar.visible = false;

          const targetTanganX = sudahPegang ? -0.82 - 0.32 * bungkuk : -1.15 * bungkuk;
          const rapatkanZ = sudahPegang ? 0.22 : 0.20 * bungkuk;
          ps.pivotLenganKiri.rotation.set(targetTanganX, 0, -rapatkanZ);
          ps.pivotLenganKanan.rotation.set(targetTanganX, 0, rapatkanZ);
        } else if (u < 0.84) {
          // Fase 3: Jalan kembali ke arah api membawa tumpukan sampah
          const t = (u - 0.50) / 0.34;
          const curX = posAmbilX + (ps.posApi.x - posAmbilX) * t;
          const curZ = posAmbilZ + (ps.posApi.z - posAmbilZ) * t;
          ps.grup.position.set(curX, 0, curZ);

          if (t < 0.16) {
            ps.grup.rotation.y = lerpSudut(sudutKeSpot, sudutKePosApi, t / 0.16);
          } else if (t > 0.85) {
            ps.grup.rotation.y = lerpSudut(sudutKePosApi, sudutHadapApi, (t - 0.85) / 0.15);
          } else {
            ps.grup.rotation.y = sudutKePosApi;
          }

          const langkah = Math.sin(waktuAnimasi * 9.2);
          ps.pivotKakiKiri.rotation.x = 0.52 * langkah;
          ps.pivotKakiKanan.rotation.x = -0.52 * langkah;
          ps.pinggul.position.y = 0.78 + Math.abs(langkah) * 0.032;
          ps.pivotBadan.rotation.x = 0.10;
          ps.kepalaGroup.rotation.set(0.14, 0, 0);

          ps.pivotLenganKiri.rotation.set(-0.82 + 0.05 * langkah, 0, -0.22);
          ps.pivotLenganKanan.rotation.set(-0.82 - 0.05 * langkah, 0, 0.22);

          spot.grup.visible = false;
          ps.sampahDiTangan.visible = true;
          ps.sampahTerlempar.visible = false;
        } else {
          // Fase 4: Menaruh sampah ke dalam api unggun
          const t = (u - 0.84) / 0.16;
          ps.grup.position.set(ps.posApi.x, 0, ps.posApi.z);
          ps.grup.rotation.y = sudutHadapApi;

          ps.pivotKakiKiri.rotation.x = 0;
          ps.pivotKakiKanan.rotation.x = 0;
          const dorong = Math.sin(Math.min(1, t / 0.8) * Math.PI);
          ps.pinggul.position.y = 0.78 - 0.04 * dorong;
          ps.pivotBadan.rotation.x = 0.10 + 0.32 * dorong;
          ps.kepalaGroup.rotation.set(0.22, 0, 0);

          const ayunTaruh = t < 0.4 ? -0.82 - 0.35 * (t / 0.4) : -1.17 * (1 - (t - 0.4) / 0.6);
          const tutupZ = t < 0.4 ? 0.22 : 0.22 * (1 - (t - 0.4) / 0.6);
          ps.pivotLenganKiri.rotation.set(ayunTaruh, 0, -tutupZ);
          ps.pivotLenganKanan.rotation.set(ayunTaruh, 0, tutupZ);

          spot.grup.visible = false;
          if (t < 0.36) {
            ps.sampahDiTangan.visible = true;
            ps.sampahTerlempar.visible = false;
          } else {
            ps.sampahDiTangan.visible = false;
            const pJatuh = Math.min(1, (t - 0.36) / 0.56);
            if (pJatuh < 0.98) {
              ps.sampahTerlempar.visible = true;
              const awalX = ps.posApi.x * 0.58;
              const awalZ = ps.posApi.z * 0.58;
              ps.sampahTerlempar.position.set(
                awalX * (1 - pJatuh),
                0.90 * (1 - pJatuh) + 0.34 * pJatuh + Math.sin(pJatuh * Math.PI) * 0.20,
                awalZ * (1 - pJatuh)
              );
              ps.sampahTerlempar.rotation.set(pJatuh * 2.2, pJatuh * 1.8, 0);
              ps.sampahTerlempar.scale.setScalar(1.0 - 0.72 * pJatuh);
            } else {
              ps.sampahTerlempar.visible = false;
            }
            if (pJatuh > 0.5) {
              lonjakanApiSampah = 0.38 * Math.sin(((pJatuh - 0.5) / 0.5) * Math.PI);
            }
          }
        }
      }

      // Scaling nyala api & Translation + Scaling asap
      const kedip = 0.85 + 0.3 * Math.sin(waktuAnimasi * 14.0) + lonjakanApiSampah;
      lingkungan.apiMesh.scale.set(1 + lonjakanApiSampah * 0.45, kedip, 1 + lonjakanApiSampah * 0.45);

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
