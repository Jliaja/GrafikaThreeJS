import * as THREE from 'three';

// ============================================================================
// MODUL ANGGOTA 2: 3 BANGUNAN KONTRAKAN, WC, PINTU, ATAP & KANOPI SHEARING
// ============================================================================
const TINGGI_DINDING = 3.2;
const TEBAL_DINDING = 0.16;
const TINGGI_LANTAI = 0.16;
const TINGGI_PINTU = 2.15;
const TINGGI_ATAS_PINTU = TINGGI_DINDING - TINGGI_PINTU;
const POS_Y_ATAS_PINTU = TINGGI_LANTAI + TINGGI_PINTU + TINGGI_ATAS_PINTU / 2;

// --- Tekstur Prosedural Kanvas (Tanpa Gambar Eksternal) ---
function buatTeksturKeramik(warnaDasar, warnaGaris, ulangX = 6, ulangY = 6) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = warnaDasar;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = warnaGaris;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 61, 61);
  ctx.strokeRect(65.5, 1.5, 61, 61);
  ctx.strokeRect(1.5, 65.5, 61, 61);
  ctx.strokeRect(65.5, 65.5, 61, 61);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(ulangX, ulangY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buatTeksturGenteng() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 0, 256, 256);

  const baris = 8;
  const kolom = 8;
  const w = 256 / kolom;
  const h = 256 / baris;
  for (let r = 0; r < baris; r++) {
    for (let c = 0; c < kolom; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#c2410c' : '#ea580c';
      ctx.fillRect(c * w + 1, r * h + 1, w - 2, h - 4);
      ctx.fillStyle = '#431407';
      ctx.fillRect(c * w, (r + 1) * h - 3, w, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buatTeksturHurufZ() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.font = '900 92px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  // Outline gelap agar huruf Z kontras jelas di mode siang maupun malam
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeText('Z', 64, 68);

  // Isi warna kuning-putih cerah
  ctx.fillStyle = '#fef08a';
  ctx.fillText('Z', 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buatSemuaBangunan({
  isiKawasan,
  tambahLampuTitik,
  daftarInteraktif,
  daftarPintu,
  daftarAtap
}) {
  function catatInteraktif(mesh, judul, deskripsi, tags) {
    mesh.userData.info = { judul, deskripsi, tags };
    daftarInteraktif.push(mesh);
  }

  function buatKotak(parent, w, h, d, mat, x, y, z, shadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // --- Variasi Material PBR (MeshStandardMaterial & MeshPhongMaterial) ---
  const matDinding = new THREE.MeshStandardMaterial({ color: 0xd2b48c, roughness: 0.78 });
  const matPondasi = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
  const matPintuMerah = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.08 });
  const matKusen = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const matKaca = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.5, roughness: 0.1
  });
  const matKeramikKloset = new THREE.MeshPhongMaterial({
    color: 0xffffff, shininess: 90, specular: 0x555555
  });
  const matLantaiWC = new THREE.MeshPhongMaterial({
    map: buatTeksturKeramik('#bae6fd', '#0284c7'),
    shininess: 65,
    specular: 0x38bdf8
  });

  const matLantaiKamar = new THREE.MeshStandardMaterial({
    map: buatTeksturKeramik('#fef3c7', '#d97706'), roughness: 0.5
  });
  const matLantaiKumpul = new THREE.MeshStandardMaterial({
    map: buatTeksturKeramik('#f1f5f9', '#cbd5e1'), roughness: 0.45
  });
  const matLantaiParkir = new THREE.MeshStandardMaterial({
    map: buatTeksturKeramik('#64748b', '#334155'), roughness: 0.85
  });
  const matLantaiDapur = new THREE.MeshStandardMaterial({
    map: buatTeksturKeramik('#e2e8f0', '#94a3b8'), roughness: 0.4
  });
  const matLantaiTeras = new THREE.MeshStandardMaterial({
    map: buatTeksturKeramik('#f8fafc', '#94a3b8', 10, 4), roughness: 0.35
  });

  const matAtapTerakota = new THREE.MeshStandardMaterial({
    map: buatTeksturGenteng(),
    roughness: 0.65,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });
  const matAtapAbu = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.6,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });

  // --- Helper Dinding, Jendela, Pintu (Rotation + Reflection) & Atap ---
  function buatDinding(parent, w, d, x, z, h = TINGGI_DINDING, customY = null) {
    const posY = customY !== null ? customY : TINGGI_LANTAI + h / 2;
    const mesh = buatKotak(parent, w, h, d, matDinding, x, posY, z, true);
    // Dinding ikut daftarInteraktif tanpa userData.info agar klik tidak menembus tembok
    daftarInteraktif.push(mesh);
    return mesh;
  }

  function buatJendela(lebar, x, z, putarY, nama) {
    const grup = new THREE.Group();
    grup.position.set(x, TINGGI_LANTAI, z);
    if (putarY) grup.rotation.y = Math.PI / 2;
    isiKawasan.add(grup);

    const tinggiBawah = 1.05;
    const tinggiKaca = 1.35;
    const tinggiAtas = TINGGI_DINDING - tinggiBawah - tinggiKaca;

    const dBawah = buatKotak(grup, lebar, tinggiBawah, TEBAL_DINDING, matDinding, 0, tinggiBawah / 2, 0);
    const dAtas = buatKotak(grup, lebar, tinggiAtas, TEBAL_DINDING, matDinding, 0, tinggiBawah + tinggiKaca + tinggiAtas / 2, 0);
    daftarInteraktif.push(dBawah, dAtas);

    const kusenKiri = buatKotak(grup, 0.05, tinggiKaca, TEBAL_DINDING + 0.02, matKusen, -lebar / 2 + 0.025, tinggiBawah + tinggiKaca / 2, 0, false);
    const kusenKanan = kusenKiri.clone();
    kusenKanan.scale.x = -1; // Transformasi Reflection untuk kusen kanan
    kusenKanan.position.x = lebar / 2 - 0.025;
    grup.add(kusenKanan);

    const kaca = buatKotak(grup, lebar - 0.06, tinggiKaca - 0.06, 0.03, matKaca, 0, tinggiBawah + tinggiKaca / 2, 0, false);
    catatInteraktif(kaca, nama, 'Jendela kaca dengan pencerminan kusen kanan (Reflection scale.x = -1).', [
      'Jendela Kaca', 'Reflection'
    ]);
  }

  function buatPintu({ lebar, tinggi = TINGGI_PINTU, x, z, rotY, arahBuka, nama, deskripsi, cermin = false }) {
    const pivot = new THREE.Group();
    pivot.position.set(x, TINGGI_LANTAI, z);
    pivot.rotation.y = rotY;
    isiKawasan.add(pivot);

    // Kusen pintu sederhana
    buatKotak(isiKawasan, 0.04, tinggi, TEBAL_DINDING + 0.02, matKusen, x, TINGGI_LANTAI + tinggi / 2, z, false);

    const daun = buatKotak(pivot, lebar, tinggi - 0.02, 0.06, matPintuMerah, lebar / 2, (tinggi - 0.02) / 2, 0, true);
    if (cermin) {
      daun.scale.x = -1; // Transformasi Reflection (pencerminan daun pintu kanan)
    }

    const gagang = buatKotak(
      daun,
      0.03, 0.14, 0.12,
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 }),
      (cermin ? -1 : 1) * (lebar / 2 - 0.12),
      0,
      0,
      false
    );
    gagang.position.y = 0;

    const dataPintu = { pivot, rotAwal: rotY, arahBuka, terbuka: false };
    daftarPintu.push(dataPintu);
    daun.userData.pintu = dataPintu;

    catatInteraktif(daun, nama, deskripsi, [
      'Pintu Interaktif', 'Rotation 90°', cermin ? 'Reflection' : 'Engsel Pivot'
    ]);
  }

  function buatAtapPelana(lebar, panjang, puncak, matAtap) {
    const grup = new THREE.Group();
    const setengah = lebar / 2;
    const panjangMiring = Math.hypot(setengah, puncak);
    const sudut = Math.atan2(puncak, setengah);

    const sisiKiri = buatKotak(grup, panjangMiring, 0.12, panjang, matAtap, -setengah / 2, puncak / 2, 0, false);
    sisiKiri.rotation.z = sudut;
    sisiKiri.userData.adalahAtap = true;

    const sisiKanan = buatKotak(grup, panjangMiring, 0.12, panjang, matAtap, setengah / 2, puncak / 2, 0, false);
    sisiKanan.rotation.z = -sudut;
    sisiKanan.userData.adalahAtap = true;

    const bubungan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, panjang + 0.06, 12),
      matAtap
    );
    bubungan.rotation.x = Math.PI / 2;
    bubungan.position.set(0, puncak + 0.04, 0);
    bubungan.userData.adalahAtap = true;
    grup.add(bubungan);

    return { grup, sisiKiri };
  }

  // --- Helper Orang Tidur + Animasi Huruf "ZzzZZZzzz" Ngorok ---
  const daftarOrangTidur = [];
  const teksturZ = buatTeksturHurufZ();
  const matKulitTidur = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.65 });
  const matRambutTidur = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const matGelapWajah = new THREE.MeshBasicMaterial({ color: 0x1e293b });

  function buatOrangTidurNgorok({
    parent,
    x,
    y,
    z,
    rotY = 0,
    warnaBaju,
    warnaSelimutTidur,
    nama,
    fase
  }) {
    const grupTidur = new THREE.Group();
    grupTidur.position.set(x, y, z);
    grupTidur.rotation.y = rotY;
    parent.add(grupTidur);

    const matBajuTidur = new THREE.MeshStandardMaterial({ color: warnaBaju, roughness: 0.75 });
    const matSelimutKaki = new THREE.MeshStandardMaterial({ color: warnaSelimutTidur, roughness: 0.8 });

    // Kepala di atas bantal (menghadap ke atas langit-langit)
    const kepala = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), matKulitTidur);
    kepala.position.set(0, 0.16, 0);
    kepala.castShadow = true;

    const rambut = new THREE.Mesh(
      new THREE.SphereGeometry(0.142, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      matRambutTidur
    );
    rambut.position.set(0, 0.16, -0.02);
    rambut.rotation.x = -Math.PI / 2 - 0.35;

    // Dua mata terpejam & mulut terbuka ngorok
    [-0.045, 0.045].forEach((mx) => {
      const mata = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.012), matGelapWajah);
      mata.position.set(mx, 0.288, -0.01);
      grupTidur.add(mata);
    });

    const mulut = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), matGelapWajah);
    mulut.position.set(0, 0.286, 0.055);
    grupTidur.add(kepala, rambut, mulut);

    // Dada / Badan atas (naik-turun bernapas saat ngorok)
    const dada = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.17, 0.46), matBajuTidur);
    dada.position.set(0, 0.09, 0.34);
    dada.castShadow = true;
    grupTidur.add(dada);

    // Kedua lengan rileks di samping badan
    [-0.23, 0.23].forEach((lx) => {
      const lengan = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.44, 10), matKulitTidur);
      lengan.rotation.x = Math.PI / 2;
      lengan.rotation.z = lx > 0 ? 0.14 : -0.14;
      lengan.position.set(lx, 0.08, 0.36);
      lengan.castShadow = true;
      grupTidur.add(lengan);
    });

    // Bagian perut ke kaki tertutup selimut + ujung kaki
    const badanSelimut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.68), matSelimutKaki);
    badanSelimut.position.set(0, 0.085, 0.88);
    badanSelimut.castShadow = true;
    grupTidur.add(badanSelimut);

    [-0.09, 0.09].forEach((kx) => {
      const kaki = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.13, 0.09), matKulitTidur);
      kaki.position.set(kx, 0.07, 1.25);
      grupTidur.add(kaki);
    });

    // 5 Huruf Sprite "ZzzZZZzzz" melayang bertingkat dari mulut
    const zList = [];
    for (let i = 0; i < 5; i++) {
      const matSprite = new THREE.SpriteMaterial({
        map: teksturZ,
        transparent: true,
        opacity: 0.95,
        depthWrite: false
      });
      const spriteZ = new THREE.Sprite(matSprite);
      const sAwal = 0.18 + i * 0.08;
      spriteZ.scale.set(sAwal, sAwal, 1);
      spriteZ.position.set(0, 0.36 + i * 0.32, 0.06);
      grupTidur.add(spriteZ);
      zList.push({ sprite: spriteZ, offset: i * 0.20 });
    }

    catatInteraktif(
      dada,
      nama,
      'Penghuni kamar sedang tidur pulas sambil mengorok, dilengkapi animasi Scaling dada bernapas & mulut serta Translation + Scaling huruf ZzzZZZzzz yang melayang naik.',
      ['Penghuni Tidur', 'Animasi Zzz Ngorok', 'Translation & Scaling']
    );

    daftarOrangTidur.push({ dada, mulut, zList, fase });
  }

  // =========================================================================
  // 1. RUMAH KONTRAKAN UTAMA (#1) - 10m x 14m (Pusat X:0, Z:0)
  // =========================================================================
  buatKotak(isiKawasan, 10.16, 0.15, 14.16, matPondasi, 0, 0.075, 0, false);

  function buatZonaLantai(w, d, x, z, mat, judul, deskripsi) {
    const lantai = buatKotak(isiKawasan, w, 0.02, d, mat, x, TINGGI_LANTAI, z, false);
    catatInteraktif(lantai, judul, deskripsi, ['Ruangan Rumah #1', 'Translation']);
  }

  buatZonaLantai(3.72, 4.62, -3.1, -4.65, matLantaiKamar, 'Kamar Tidur Belakang', 'Kamar tidur ukuran 3-4 orang dengan 2 pintu (koridor & halaman samping).');
  buatZonaLantai(3.72, 4.52, -3.1, 0.0, matLantaiKamar, 'Kamar Tidur Tengah', 'Kamar tidur dengan kasur jumbo, meja belajar, dan jendela kaca samping.');
  buatZonaLantai(3.72, 4.62, -3.1, 4.65, matLantaiKamar, 'Kamar Tidur Depan', 'Kamar tidur terdepan dengan jendela fasad menghadap teras bambu.');
  buatZonaLantai(3.22, 2.72, 0.45, -5.6, matLantaiWC, 'WC / Kamar Mandi Utama', 'Lantai keramik biru mengilap (MeshPhongMaterial), bak air, dan kloset.');
  buatZonaLantai(2.82, 3.42, 3.55, -5.25, matLantaiDapur, 'Area Dapur Bersama', 'Dilengkapi meja granit, wastafel cuci piring, kompor 2 tungku, dan LPG.');
  buatZonaLantai(6.12, 5.92, 1.9, -0.5, matLantaiKumpul, 'Ruang Kumpul Lesehan', 'Area tengah bersama beralas karpet merah marun dan kipas angin berputar.');
  buatZonaLantai(6.12, 4.42, 1.9, 4.75, matLantaiParkir, 'Parkiran Motor Dalam', 'Menampung 5 unit motor matic di balik pintu gerbang ganda.');

  // Lampu ruangan Rumah #1
  tambahLampuTitik(-3.1, 2.8, -4.65);
  tambahLampuTitik(-3.1, 2.8, 0.0);
  tambahLampuTitik(-3.1, 2.8, 4.65);
  tambahLampuTitik(1.9, 2.9, -0.5, 0xffedd5, 13);
  tambahLampuTitik(3.55, 2.8, -5.25);

  // Dinding Keliling & Sekat Rumah #1
  buatDinding(isiKawasan, 10.16, TEBAL_DINDING, 0, -7.0);
  buatDinding(isiKawasan, TEBAL_DINDING, 14.16, 5.0, 0);

  buatDinding(isiKawasan, TEBAL_DINDING, 0.955, -5.0, -6.6025);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.825, -5.0, -4.4625);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.90, -5.0, -3.60, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(isiKawasan, TEBAL_DINDING, 2.45, -5.0, -1.925);
  buatDinding(isiKawasan, TEBAL_DINDING, 6.38, -5.0, 3.89);

  buatDinding(isiKawasan, 1.28, TEBAL_DINDING, -4.44, 7.0);
  buatDinding(isiKawasan, 2.90, TEBAL_DINDING, -0.95, 7.0);
  buatDinding(isiKawasan, 2.80, TEBAL_DINDING, 1.90, 7.0, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(isiKawasan, 1.78, TEBAL_DINDING, 4.19, 7.0);

  buatDinding(isiKawasan, 3.80, TEBAL_DINDING, -3.10, -2.30);
  buatDinding(isiKawasan, 3.80, TEBAL_DINDING, -3.10, 2.30);
  buatDinding(isiKawasan, TEBAL_DINDING, 3.25, -1.2, -5.375);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.90, -1.2, -3.30, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(isiKawasan, TEBAL_DINDING, 3.70, -1.2, -1.00);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.90, -1.2, 1.30, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(isiKawasan, TEBAL_DINDING, 3.40, -1.2, 3.45);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.90, -1.2, 5.60, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.95, -1.2, 6.525);
  buatDinding(isiKawasan, 3.38, TEBAL_DINDING, 0.49, -4.2);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.975, 2.1, -6.5125);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.85, 2.1, -5.60, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(isiKawasan, TEBAL_DINDING, 0.975, 2.1, -4.6875);
  buatDinding(isiKawasan, 2.1, TEBAL_DINDING, 3.95, -3.5);

  // Jendela & Pintu Rumah #1
  buatJendela(1.25, -5.0, -5.50, true, 'Jendela Kamar Belakang');
  buatJendela(1.40, -5.0, 0.0, true, 'Jendela Kamar Tengah');
  buatJendela(1.40, -3.1, 7.0, false, 'Jendela Kamar Depan');

  buatPintu({ lebar: 0.90, x: -1.2, z: -2.85, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu 1 Kamar Belakang', deskripsi: 'Pintu kamar belakang menuju koridor (Rotation 90° ke dalam).' });
  buatPintu({ lebar: 0.90, x: -5.0, z: -3.15, rotY: Math.PI / 2, arahBuka: -Math.PI / 2, nama: 'Pintu 2 Kamar Belakang', deskripsi: 'Pintu kedua kamar belakang menuju halaman samping.' });
  buatPintu({ lebar: 0.90, x: -1.2, z: 1.75, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu Kamar Tengah', deskripsi: 'Pintu kamar tidur tengah berayun 90° ke dalam.' });
  buatPintu({ lebar: 0.90, x: -1.2, z: 6.05, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu Kamar Depan', deskripsi: 'Pintu kamar tidur depan berayun 90° ke dalam.' });
  buatPintu({ lebar: 0.85, x: 2.1, z: -5.175, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu WC Utama', deskripsi: 'Pintu kamar mandi berhadapan langsung dengan dapur.' });
  buatPintu({ lebar: 1.40, x: 0.50, z: 7.0, rotY: 0, arahBuka: Math.PI / 2, nama: 'Gerbang Utama (Kiri)', deskripsi: 'Daun kiri gerbang parkiran motor.' });
  buatPintu({ lebar: 1.40, x: 3.30, z: 7.0, rotY: Math.PI, arahBuka: -Math.PI / 2, cermin: true, nama: 'Gerbang Utama (Kanan - Reflection)', deskripsi: 'Daun kanan gerbang memakai pencerminan Reflection (scale.x = -1).' });

  // Furnitur 3 Kamar Tidur (Objek 3D #1)
  const warnaSelimut = [0x2563eb, 0x059669, 0x7c3aed];
  [-4.65, 0.0, 4.65].forEach((pz, idx) => {
    const kamar = new THREE.Group();
    kamar.position.set(-3.1, TINGGI_LANTAI, pz);
    isiKawasan.add(kamar);

    buatKotak(kamar, 2.45, 0.24, 1.95, new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 }), -0.55, 0.12, -1.15);
    const kasur = buatKotak(kamar, 2.37, 0.16, 1.87, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }), -0.55, 0.32, -1.15);
    buatKotak(kamar, 2.39, 0.17, 1.15, new THREE.MeshStandardMaterial({ color: warnaSelimut[idx], roughness: 0.8 }), -0.55, 0.325, -0.78, false);

    [-1.42, -0.84, -0.26, 0.32].forEach((bx, bIdx) => {
      const bantal = buatKotak(kamar, 0.46, 0.09, 0.32, new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }), bx, 0.44, -1.84, false);
      if (bIdx >= 2) bantal.scale.x = -1; // Reflection bantal kanan
    });

    buatKotak(kamar, 0.60, 0.74, 1.05, new THREE.MeshStandardMaterial({ color: 0xb45309 }), 1.42, 0.37, -1.55);
    buatKotak(kamar, 0.26, 0.025, 0.35, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 }), 1.42, 0.755, -1.55, false);

    // 1 Orang tidur ngorok (ZzzZZZzzz) di tiap kamar Rumah #1
    const posTidurX = idx === 1 ? -0.26 : -0.84;
    const warnaKaosTidur = [0xf97316, 0x38bdf8, 0xfacc15][idx];
    buatOrangTidurNgorok({
      parent: kamar,
      x: posTidurX,
      y: 0.40,
      z: -1.82,
      rotY: 0,
      warnaBaju: warnaKaosTidur,
      warnaSelimutTidur: warnaSelimut[idx],
      nama: `Penghuni Tidur Ngorok - Kamar ${idx + 1} (Rumah #1)`,
      fase: idx * 1.4
    });

    catatInteraktif(kasur, `Set Furnitur Kamar ${idx + 1}`, 'Kasur jumbo 3-4 orang, 4 bantal simetris (Reflection), meja belajar, dan penghuni tidur ngorok (Zzz).', ['Objek 3D #1', 'Reflection']);
  });

  // Dapur Memanjang (Objek 3D #2)
  const dapur = new THREE.Group();
  dapur.position.set(4.42, TINGGI_LANTAI, -5.25);
  isiKawasan.add(dapur);
  buatKotak(dapur, 0.95, 0.85, 3.2, new THREE.MeshStandardMaterial({ color: 0x334155 }), 0, 0.425, 0);
  const mejaGranit = buatKotak(dapur, 1.0, 0.05, 3.25, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }), -0.02, 0.875, 0, false);
  buatKotak(dapur, 0.60, 0.08, 0.88, new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8 }), -0.04, 0.90, -0.35, false);
  buatKotak(dapur, 0.56, 0.11, 0.96, new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6 }), -0.04, 0.95, 0.95, false);
  const gasLPG = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.44, 16),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 })
  );
  gasLPG.position.set(-0.1, 0.22, 1.15);
  dapur.add(gasLPG);
  catatInteraktif(mejaGranit, 'Meja Dapur & Kompor', 'Meja dapur granit dengan wastafel cuci piring, kompor, dan tabung LPG.', ['Objek 3D #2', 'Dapur']);

  // Perlengkapan WC Utama (Objek 3D #3)
  const wcUtama = new THREE.Group();
  wcUtama.position.set(0.45, TINGGI_LANTAI, -5.6);
  isiKawasan.add(wcUtama);
  const bakAir = buatKotak(wcUtama, 0.95, 0.80, 0.95, new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 }), -1.05, 0.40, -0.82);
  const kloset = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.42, 16), matKeramikKloset);
  kloset.position.set(0.55, 0.21, -0.95);
  wcUtama.add(kloset);
  catatInteraktif(bakAir, 'Interior WC Utama', 'Bak air biru dan kloset keramik mengilap (MeshPhongMaterial).', ['Objek 3D #3', 'MeshPhongMaterial']);

  // Ruang Kumpul + Kipas Angin Berputar (Objek 3D #4)
  const ruangKumpul = new THREE.Group();
  ruangKumpul.position.set(1.9, TINGGI_LANTAI, -0.5);
  isiKawasan.add(ruangKumpul);
  const karpet = buatKotak(ruangKumpul, 4.2, 0.025, 3.8, new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 }), 0, 0.0125, 0, false);

  const tiangKipas = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 1.25, 10),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6 })
  );
  tiangKipas.position.set(2.3, 0.625, -1.6);
  ruangKumpul.add(tiangKipas);

  const balingKipas = new THREE.Group();
  balingKipas.position.set(2.3, 1.25, -1.52);
  const matBaling = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
  for (let i = 0; i < 3; i++) {
    const bilah = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.015), matBaling);
    bilah.rotation.z = (i * Math.PI * 2) / 3;
    balingKipas.add(bilah);
  }
  ruangKumpul.add(balingKipas);
  catatInteraktif(karpet, 'Ruang Kumpul & Kipas Angin', 'Karpet lesehan merah marun dan kipas angin berdiri yang berputar kontinu (Rotation).', ['Objek 3D #4', 'Rotation']);

  // Atap Pelana Rumah #1
  const atap1 = buatAtapPelana(10.6, 14.5, 2.4, matAtapTerakota);
  atap1.grup.position.set(0, TINGGI_LANTAI + TINGGI_DINDING, 0);
  isiKawasan.add(atap1.grup);
  daftarAtap.push(atap1.grup);
  catatInteraktif(atap1.sisiKiri, 'Atap Pelana Rumah #1', 'Atap pelana genteng terakota dengan tekstur prosedural kanvas.', ['Atap Genteng', 'CanvasTexture']);

  // =========================================================================
  // 2. RUMAH SAMPING (#2) - 10m x 14m di X = +10.3
  // =========================================================================
  const rumah2 = new THREE.Group();
  rumah2.position.set(10.3, 0, 0);
  isiKawasan.add(rumah2);

  buatKotak(rumah2, 10.0, 0.15, 14.16, matPondasi, 0, 0.075, 0, false);
  buatKotak(rumah2, 9.84, 0.02, 14.0, matLantaiKumpul, 0, TINGGI_LANTAI, 0, false);

  buatDinding(rumah2, 10.0, TEBAL_DINDING, 0, -7.0);
  buatDinding(rumah2, TEBAL_DINDING, 14.16, -4.92, 0);
  buatDinding(rumah2, TEBAL_DINDING, 14.16, 4.92, 0);
  buatDinding(rumah2, 3.8, TEBAL_DINDING, -3.1, 7.0);
  buatDinding(rumah2, 4.6, TEBAL_DINDING, 2.7, 7.0);
  buatDinding(rumah2, 1.6, TEBAL_DINDING, -0.4, 7.0, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);

  buatDinding(rumah2, TEBAL_DINDING, 5.2, -1.2, -4.4);
  buatDinding(rumah2, TEBAL_DINDING, 0.9, -1.2, -1.35, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(rumah2, TEBAL_DINDING, 4.5, -1.2, 1.35);
  buatDinding(rumah2, TEBAL_DINDING, 0.9, -1.2, 4.05, TINGGI_ATAS_PINTU, POS_Y_ATAS_PINTU);
  buatDinding(rumah2, TEBAL_DINDING, 2.5, -1.2, 5.75);
  buatDinding(rumah2, 3.72, TEBAL_DINDING, -3.06, -0.2);

  buatPintu({ lebar: 1.60, x: 10.3 - 1.2, z: 7.0, rotY: 0, arahBuka: Math.PI / 2, nama: 'Pintu Utama Rumah #2', deskripsi: 'Pintu masuk rumah kedua (10m x 14m) di sisi kanan.' });
  buatPintu({ lebar: 0.90, x: 10.3 - 1.2, z: -0.9, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu Kamar Belakang Rumah #2', deskripsi: 'Pintu kamar tidur belakang rumah kedua.' });
  buatPintu({ lebar: 0.90, x: 10.3 - 1.2, z: 4.5, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu Kamar Depan Rumah #2', deskripsi: 'Pintu kamar tidur depan rumah kedua.' });

  // Interior Rumah #2 (2 Kamar Tidur masing-masing ada 1 orang tidur ngorok)
  const matBantalPutih = new THREE.MeshStandardMaterial({ color: 0xe2e8f0 });
  buatKotak(rumah2, 1.85, 0.42, 2.05, new THREE.MeshStandardMaterial({ color: 0x0284c7 }), -3.1, TINGGI_LANTAI + 0.21, -3.6);
  buatKotak(rumah2, 0.50, 0.09, 0.32, matBantalPutih, -3.1, TINGGI_LANTAI + 0.46, -4.36, false);
  buatOrangTidurNgorok({
    parent: rumah2,
    x: -3.1,
    y: TINGGI_LANTAI + 0.42,
    z: -4.34,
    rotY: 0,
    warnaBaju: 0xef4444,
    warnaSelimutTidur: 0x0369a1,
    nama: 'Penghuni Tidur Ngorok - Kamar Belakang (Rumah #2)',
    fase: 0.8
  });

  buatKotak(rumah2, 1.85, 0.42, 2.05, new THREE.MeshStandardMaterial({ color: 0x7c3aed }), -3.1, TINGGI_LANTAI + 0.21, 2.6);
  buatKotak(rumah2, 0.50, 0.09, 0.32, matBantalPutih, -3.1, TINGGI_LANTAI + 0.46, 1.84, false);
  buatOrangTidurNgorok({
    parent: rumah2,
    x: -3.1,
    y: TINGGI_LANTAI + 0.42,
    z: 1.86,
    rotY: 0,
    warnaBaju: 0x22c55e,
    warnaSelimutTidur: 0x6d28d9,
    nama: 'Penghuni Tidur Ngorok - Kamar Depan (Rumah #2)',
    fase: 2.3
  });
  const sofa2 = buatKotak(rumah2, 0.95, 0.45, 2.8, new THREE.MeshStandardMaterial({ color: 0x334155 }), 3.8, TINGGI_LANTAI + 0.225, 1.2);
  buatKotak(rumah2, 1.6, 0.45, 0.95, new THREE.MeshStandardMaterial({ color: 0x334155 }), 2.6, TINGGI_LANTAI + 0.225, 2.15);
  buatKotak(rumah2, 0.08, 0.95, 1.65, new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7 }), -0.85, TINGGI_LANTAI + 1.05, 1.2, false);
  buatKotak(rumah2, 1.6, 0.76, 1.0, new THREE.MeshStandardMaterial({ color: 0xb45309 }), 2.2, TINGGI_LANTAI + 0.38, -3.2);
  catatInteraktif(sofa2, 'Rumah Kontrakan Samping (#2)', 'Rumah ukuran 10m x 14m di sisi kanan dengan 2 kamar tidur, ruang keluarga sofa L, TV, dan meja makan.', ['Objek 3D #5', 'Rumah #2']);

  buatKotak(rumah2, 10.0, 0.14, 3.5, matLantaiTeras, 0, 0.07, 8.75, false);
  const atap2 = buatAtapPelana(10.2, 14.5, 2.4, matAtapAbu);
  atap2.grup.position.set(0, TINGGI_LANTAI + TINGGI_DINDING, 0);
  rumah2.add(atap2.grup);
  daftarAtap.push(atap2.grup);
  tambahLampuTitik(10.3, 2.9, 0.5, 0xffedd5, 14);

  // =========================================================================
  // 3. RUMAH MUNGIL DEPAN (#3) & WC VERTIKAL
  // =========================================================================
  const rumah3 = new THREE.Group();
  rumah3.position.set(11.3, 0, 17.8);
  isiKawasan.add(rumah3);

  const r3W = 6.4;
  const r3D = 5.6;
  const r3H = 2.8;
  buatKotak(rumah3, r3W + 0.2, 0.15, r3D + 0.2, matPondasi, 0, 0.075, 0, false);
  const lantai3 = buatKotak(rumah3, r3W, 0.02, r3D, matLantaiKamar, 0, TINGGI_LANTAI, 0, false);

  buatDinding(rumah3, r3W, TEBAL_DINDING, 0, r3D / 2, r3H);
  buatDinding(rumah3, TEBAL_DINDING, r3D, -r3W / 2, 0, r3H);
  buatDinding(rumah3, TEBAL_DINDING, r3D, r3W / 2, 0, r3H);
  buatDinding(rumah3, 2.2, TEBAL_DINDING, -2.1, -r3D / 2, r3H);
  buatDinding(rumah3, 3.2, TEBAL_DINDING, 1.6, -r3D / 2, r3H);
  buatDinding(rumah3, 1.0, TEBAL_DINDING, -0.5, -r3D / 2, r3H - 2.05, TINGGI_LANTAI + 2.05 + (r3H - 2.05) / 2);

  buatPintu({ lebar: 1.0, tinggi: 2.05, x: 11.3 - 1.0, z: 17.8 - r3D / 2, rotY: 0, arahBuka: -Math.PI / 2, nama: 'Pintu Rumah Mungil (#3)', deskripsi: 'Pintu masuk rumah mungil di seberang jalan.' });
  buatKotak(rumah3, 1.4, 0.38, 1.95, new THREE.MeshStandardMaterial({ color: 0x10b981 }), 1.85, TINGGI_LANTAI + 0.19, 1.45);
  buatKotak(rumah3, 0.48, 0.09, 0.30, matBantalPutih, 1.85, TINGGI_LANTAI + 0.42, 2.18, false);
  buatOrangTidurNgorok({
    parent: rumah3,
    x: 1.85,
    y: TINGGI_LANTAI + 0.38,
    z: 2.16,
    rotY: Math.PI,
    warnaBaju: 0x3b82f6,
    warnaSelimutTidur: 0x047857,
    nama: 'Penghuni Tidur Ngorok - Kamar Rumah Mungil (#3)',
    fase: 3.7
  });
  buatKotak(rumah3, 1.6, 0.42, 0.75, new THREE.MeshStandardMaterial({ color: 0xd97706 }), -1.7, TINGGI_LANTAI + 0.21, 1.8);
  buatKotak(rumah3, r3W, 0.10, 1.2, new THREE.MeshStandardMaterial({ color: 0x94a3b8 }), 0, 0.05, -r3D / 2 - 0.6, false);

  const atap3 = buatAtapPelana(r3W + 0.5, r3D + 0.5, 1.6, matAtapTerakota);
  atap3.grup.position.set(0, TINGGI_LANTAI + r3H, 0);
  rumah3.add(atap3.grup);
  daftarAtap.push(atap3.grup);
  tambahLampuTitik(11.3, 2.4, 17.8, 0xffedd5, 10);
  catatInteraktif(lantai3, 'Rumah Mungil Depan (#3)', 'Bangunan rumah kecil (6.4m x 5.6m) di seberang jalan akses depan rumah kedua.', ['Objek 3D #6', 'Rumah #3']);

  // WC Vertikal di samping kiri Rumah #3
  const wcKecil = new THREE.Group();
  wcKecil.position.set(2.8, 0, 20.0);
  isiKawasan.add(wcKecil);

  const wcW = 3.2;
  const wcD = 5.0;
  const wcH = 2.5;
  const lantaiWC3 = buatKotak(wcKecil, wcW, 0.16, wcD, matLantaiWC, 0, 0.08, 0, false);
  const segD = (wcD - 0.85) / 2;
  buatDinding(wcKecil, wcW, TEBAL_DINDING, 0, -wcD / 2, wcH);
  buatDinding(wcKecil, wcW, TEBAL_DINDING, 0, wcD / 2, wcH);
  buatDinding(wcKecil, TEBAL_DINDING, wcD, -wcW / 2, 0, wcH);
  buatDinding(wcKecil, TEBAL_DINDING, segD, wcW / 2, -wcD / 2 + segD / 2, wcH);
  buatDinding(wcKecil, TEBAL_DINDING, segD, wcW / 2, wcD / 2 - segD / 2, wcH);
  buatDinding(wcKecil, TEBAL_DINDING, 0.85, wcW / 2, 0, wcH - 1.95, TINGGI_LANTAI + 1.95 + (wcH - 1.95) / 2);

  buatPintu({ lebar: 0.85, tinggi: 1.95, x: 2.8 + wcW / 2, z: 20.0 + 0.425, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu WC Vertikal', deskripsi: 'Pintu WC tambahan menghadap rumah kecil (#3).' });
  buatKotak(wcKecil, 0.95, 0.75, 0.95, new THREE.MeshStandardMaterial({ color: 0x0284c7 }), -wcW / 2 + 0.62, TINGGI_LANTAI + 0.375, -wcD / 2 + 0.65);

  const atapWC = buatKotak(wcKecil, wcW + 0.3, 0.08, wcD + 0.3, matAtapTerakota, 0, TINGGI_LANTAI + wcH + 0.22, 0, true);
  atapWC.rotation.z = -0.10;
  atapWC.userData.adalahAtap = true;
  daftarAtap.push(atapWC);
  tambahLampuTitik(2.8, 2.2, 20.0, 0xe0f2fe, 8);
  catatInteraktif(lantaiWC3, 'WC Vertikal Tambahan', 'Bangunan kamar mandi luar di samping rumah kecil (#3).', ['WC Vertikal', 'MeshPhongMaterial']);

  // =========================================================================
  // 4. TERAS DEPAN, 5 TIANG & ATAP KANOPI ASBES (TRANSFORMASI SHEARING)
  // =========================================================================
  const lantaiTeras1 = buatKotak(isiKawasan, 10.4, 0.14, 3.5, matLantaiTeras, 0, 0.07, 8.75, false);
  catatInteraktif(lantaiTeras1, 'Lantai Teras Keramik', 'Teras keramik depan Rumah #1 di bawah atap kanopi asbes.', ['Teras', 'Translation']);

  const matBesi = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
  [-4.8, -1.2, 5.15, 10.3, 15.1].forEach((px) => {
    buatKotak(isiKawasan, 0.11, 2.45, 0.11, matBesi, px, 0.14 + 1.225, 10.2);
  });
  [7.12, 8.65, 10.2].forEach((pz, i) => {
    const py = [3.05, 2.82, 2.59][i];
    buatKotak(isiKawasan, 20.4, 0.07, 0.07, matBesi, 5.15, py, pz);
  });

  // Transformasi Geometri SHEARING: y' = y + k * z (membuat kanopi miring ke depan)
  const geoKanopi = new THREE.BoxGeometry(20.6, 0.06, 3.55);
  const kShear = -0.15;
  const matriksShear = new THREE.Matrix4().set(
    1, 0, 0,      0,
    0, 1, kShear, 0,
    0, 0, 1,      0,
    0, 0, 0,      1
  );
  geoKanopi.applyMatrix4(matriksShear);

  const kanopiMesh = new THREE.Mesh(
    geoKanopi,
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7, metalness: 0.15 })
  );
  kanopiMesh.position.set(5.15, 2.87, 8.75);
  kanopiMesh.castShadow = true;
  kanopiMesh.receiveShadow = true;
  isiKawasan.add(kanopiMesh);
  catatInteraktif(kanopiMesh, 'Kanopi Asbes Menyambung (Shearing)', 'Kanopi sepanjang 20.6m menyambung Rumah #1 dan #2, dimiringkan dengan matriks Shearing (Matrix4.set).', ['Objek 3D #7', 'Shearing Matrix4']);

  function ubahModeAtap(mode) {
    // 0 = Sembunyi, 1 = Transparan, 2 = Solid
    if (mode === 0) {
      daftarAtap.forEach((a) => { a.visible = false; });
      return;
    }
    daftarAtap.forEach((a) => { a.visible = true; });
    const transparan = mode === 1;
    [matAtapTerakota, matAtapAbu].forEach((m) => {
      m.transparent = transparan;
      m.opacity = transparan ? 0.42 : 1.0;
      m.depthWrite = !transparan;
      m.needsUpdate = true;
    });
  }

  return { balingKipas, ubahModeAtap, daftarOrangTidur };
}
