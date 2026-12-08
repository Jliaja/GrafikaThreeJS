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

  function buatPintu({
    lebar,
    tinggi = TINGGI_PINTU,
    x,
    z,
    rotY,
    arahBuka,
    nama,
    deskripsi,
    cermin = false,
    terbukaAwal = false,
    terkunci = false
  }) {
    const selaluTerbuka = Boolean(terbukaAwal || terkunci);
    const pivot = new THREE.Group();
    pivot.position.set(x, TINGGI_LANTAI, z);
    pivot.rotation.y = selaluTerbuka ? rotY + arahBuka : rotY;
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

    const dataPintu = {
      pivot,
      rotAwal: rotY,
      arahBuka,
      terbuka: selaluTerbuka,
      terkunci: Boolean(terkunci)
    };
    daftarPintu.push(dataPintu);
    daun.userData.pintu = dataPintu;

    catatInteraktif(daun, nama, deskripsi, [
      terkunci ? 'Pintu Terkunci Terbuka' : 'Pintu Interaktif',
      'Rotation 90°',
      cermin ? 'Reflection' : 'Engsel Pivot'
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

  buatZonaLantai(3.72, 4.62, -3.1, -4.65, matLantaiKamar, 'Kamar Tidur Belakang', 'Kamar tidur ukuran 3-4 orang dengan penghuni tidur ngorok serta 1 pintu samping terkunci terbuka.');
  buatZonaLantai(3.72, 4.52, -3.1, 0.0, matLantaiKamar, 'Kamar Tidur Tengah', 'Kamar tidur dilengkapi meja PC gaming RGB, kursi putar, dan penghuni yang sedang asyik main komputer.');
  buatZonaLantai(3.72, 4.62, -3.1, 4.65, matLantaiKamar, 'Kamar Tidur Depan', 'Kamar tidur terdepan dengan penghuni duduk lesehan di tikar sedang memasak mie instan memakai panci listrik.');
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
  buatKotak(isiKawasan, TEBAL_DINDING + 0.04, 0.02, 0.90, matLantaiKamar, -5.0, TINGGI_LANTAI, -3.60, false);
  buatPintu({
    lebar: 0.90,
    x: -5.0,
    z: -3.15,
    rotY: Math.PI / 2,
    arahBuka: -Math.PI / 2,
    terbukaAwal: true,
    terkunci: true,
    nama: 'Pintu 2 Kamar Belakang (Terkunci Terbuka)',
    deskripsi: 'Pintu samping kamar belakang dikunci dalam keadaan terbuka (tidak bisa ditutup) karena ada penghuni sedang jongkok santai main HP sambil merokok di ambang pintu.'
  });
  buatPintu({ lebar: 0.90, x: -1.2, z: 1.75, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu Kamar Tengah', deskripsi: 'Pintu kamar tidur tengah berayun 90° ke dalam.' });
  buatPintu({ lebar: 0.90, x: -1.2, z: 6.05, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu Kamar Depan', deskripsi: 'Pintu kamar tidur depan berayun 90° ke dalam.' });
  buatPintu({ lebar: 0.85, x: 2.1, z: -5.175, rotY: Math.PI / 2, arahBuka: Math.PI / 2, nama: 'Pintu WC Utama', deskripsi: 'Pintu kamar mandi berhadapan langsung dengan dapur.' });
  buatPintu({ lebar: 1.40, x: 0.50, z: 7.0, rotY: 0, arahBuka: Math.PI / 2, nama: 'Gerbang Utama (Kiri)', deskripsi: 'Daun kiri gerbang parkiran motor.' });
  buatPintu({ lebar: 1.40, x: 3.30, z: 7.0, rotY: Math.PI, arahBuka: -Math.PI / 2, cermin: true, nama: 'Gerbang Utama (Kanan - Reflection)', deskripsi: 'Daun kanan gerbang memakai pencerminan Reflection (scale.x = -1).' });

  // Furnitur 3 Kamar Tidur Rumah #1 (Kamar 1: Tidur, Kamar 2: Main Komputer, Kamar 3: Masak Mie Panci Listrik)
  let pemainKomputer = null;
  let pemasakMie = null;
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

    if (idx === 0) {
      // --- KAMAR BELAKANG: Meja Belajar & 1 Orang Tidur Ngorok ---
      buatKotak(kamar, 0.60, 0.74, 1.05, new THREE.MeshStandardMaterial({ color: 0xb45309 }), 1.42, 0.37, -1.55);
      buatKotak(kamar, 0.26, 0.025, 0.35, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 }), 1.42, 0.755, -1.55, false);

      buatOrangTidurNgorok({
        parent: kamar,
        x: -0.84,
        y: 0.40,
        z: -1.82,
        rotY: 0,
        warnaBaju: 0xf97316,
        warnaSelimutTidur: warnaSelimut[idx],
        nama: 'Penghuni Tidur Ngorok - Kamar Belakang (Rumah #1)',
        fase: 0.0
      });

      catatInteraktif(kasur, 'Set Furnitur Kamar Belakang', 'Kasur jumbo 3-4 orang, 4 bantal simetris (Reflection), meja belajar, dan penghuni tidur ngorok (Zzz).', ['Objek 3D #1', 'Reflection']);
    } else if (idx === 1) {
      // --- KAMAR TENGAH: Meja Komputer PC Gaming + Penghuni Duduk Main Komputer ---
      const mejaPC = new THREE.Group();
      mejaPC.position.set(1.48, 0, -0.08);
      kamar.add(mejaPC);

      const matKayuMeja = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
      const matGelapPC = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.35 });

      const daunMejaPC = buatKotak(mejaPC, 0.60, 0.045, 1.28, matKayuMeja, 0, 0.735, 0);
      buatKotak(mejaPC, 0.56, 0.71, 0.05, matKayuMeja, 0, 0.355, -0.59);
      buatKotak(mejaPC, 0.56, 0.71, 0.05, matKayuMeja, 0, 0.355, 0.59);
      buatKotak(mejaPC, 0.04, 0.42, 1.16, matKayuMeja, 0.25, 0.50, 0);

      // Monitor Widescreen + Layar Menyala & Elemen Visual Bergerak
      buatKotak(mejaPC, 0.15, 0.015, 0.24, matGelapPC, 0.13, 0.766, -0.06, false);
      buatKotak(mejaPC, 0.04, 0.16, 0.05, matGelapPC, 0.16, 0.84, -0.06, false);
      const bingkaiMonitor = buatKotak(mejaPC, 0.035, 0.34, 0.58, matGelapPC, 0.11, 1.01, -0.06);

      const layarMonitor = new THREE.Mesh(
        new THREE.BoxGeometry(0.008, 0.295, 0.53),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      layarMonitor.position.set(0.09, 1.01, -0.06);
      mejaPC.add(layarMonitor);

      const panelGameAtas = new THREE.Mesh(
        new THREE.BoxGeometry(0.006, 0.17, 0.48),
        new THREE.MeshBasicMaterial({ color: 0x0284c7 })
      );
      panelGameAtas.position.set(0.085, 1.04, -0.06);
      mejaPC.add(panelGameAtas);

      const objekLayarBergerak = new THREE.Mesh(
        new THREE.BoxGeometry(0.006, 0.075, 0.11),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      objekLayarBergerak.position.set(0.082, 1.03, -0.06);
      mejaPC.add(objekLayarBergerak);

      const barHudLayar = new THREE.Mesh(
        new THREE.BoxGeometry(0.006, 0.035, 0.44),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      barHudLayar.position.set(0.084, 0.90, -0.06);
      mejaPC.add(barHudLayar);

      // Casing PC Tower Gaming RGB di sudut meja
      buatKotak(mejaPC, 0.36, 0.35, 0.17, matGelapPC, 0.04, 0.935, -0.47);
      const stripRgbPC = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.31, 0.025),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      stripRgbPC.position.set(-0.145, 0.935, -0.42);
      const fanRgbPC = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.01, 14),
        new THREE.MeshBasicMaterial({ color: 0xd946ef })
      );
      fanRgbPC.rotation.x = Math.PI / 2;
      fanRgbPC.position.set(0.02, 0.95, -0.382);
      mejaPC.add(stripRgbPC, fanRgbPC);

      // Keyboard Mekanikal RGB & Mousepad + Mouse
      buatKotak(mejaPC, 0.14, 0.016, 0.34, matGelapPC, -0.13, 0.766, -0.10, false);
      const lampuKeyboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.006, 0.31),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      lampuKeyboard.position.set(-0.13, 0.776, -0.10);
      mejaPC.add(lampuKeyboard);

      buatKotak(mejaPC, 0.19, 0.006, 0.23, new THREE.MeshStandardMaterial({ color: 0x1e293b }), -0.13, 0.761, 0.22, false);
      const mousePC = buatKotak(mejaPC, 0.082, 0.024, 0.05, matGelapPC, -0.13, 0.775, 0.22, false);

      catatInteraktif(
        bingkaiMonitor,
        'Set PC Gaming RGB - Kamar Tengah',
        'Meja komputer lengkap dengan monitor widescreen menyala, PC tower RGB, keyboard mekanikal, dan mouse yang digerakkan penghuni.',
        ['PC Gaming', 'Kamar Tengah', 'Translation & Rotation']
      );

      // Kursi Gaming Putar + Penghuni Main Komputer
      const kursiPC = new THREE.Group();
      kursiPC.position.set(0.94, 0, -0.08);
      kursiPC.rotation.y = Math.PI / 2; // Menghadap +X ke layar monitor
      kamar.add(kursiPC);

      const matKursiHitam = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
      const matAksenKursi = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 });

      buatKotak(kursiPC, 0.44, 0.03, 0.06, matKursiHitam, 0, 0.025, 0, false);
      buatKotak(kursiPC, 0.06, 0.03, 0.44, matKursiHitam, 0, 0.025, 0, false);
      const tiangKursi = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.40, 10), matKursiHitam);
      tiangKursi.position.y = 0.22;
      kursiPC.add(tiangKursi);

      const atasKursi = new THREE.Group();
      atasKursi.position.y = 0.44;
      kursiPC.add(atasKursi);

      buatKotak(atasKursi, 0.42, 0.065, 0.42, matKursiHitam, 0, 0, 0);
      const sandaranPC = buatKotak(atasKursi, 0.38, 0.64, 0.06, matKursiHitam, 0, 0.34, -0.19);
      sandaranPC.rotation.x = -0.08;
      const stripKursi = buatKotak(atasKursi, 0.14, 0.56, 0.066, matAksenKursi, 0, 0.34, -0.19, false);
      stripKursi.rotation.x = -0.08;
      buatKotak(atasKursi, 0.22, 0.085, 0.065, matAksenKursi, 0, 0.60, -0.15, false);
      [-0.21, 0.21].forEach((ax) => {
        buatKotak(atasKursi, 0.04, 0.18, 0.04, matKursiHitam, ax, 0.10, 0.04, false);
        buatKotak(atasKursi, 0.06, 0.025, 0.20, matKursiHitam, ax, 0.19, 0.04, false);
      });

      // Tubuh Penghuni Main Komputer
      const matBajuGamer = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.72 });
      const matCelanaGamer = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

      const pinggulGamer = buatKotak(atasKursi, 0.34, 0.12, 0.24, matCelanaGamer, 0, 0.08, -0.02, false);
      [-0.105, 0.105].forEach((kx) => {
        const paha = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.34, 10), matCelanaGamer);
        paha.rotation.x = Math.PI / 2;
        paha.position.set(kx, 0.08, 0.14);
        const betis = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.42, 10), matKulitTidur);
        betis.position.set(kx, -0.16, 0.29);
        const kaki = buatKotak(atasKursi, 0.09, 0.04, 0.18, matKursiHitam, kx, -0.41, 0.33, false);
        atasKursi.add(paha, betis, kaki);
      });

      const badanGamer = buatKotak(atasKursi, 0.36, 0.45, 0.20, matBajuGamer, 0, 0.34, -0.01);
      badanGamer.rotation.x = 0.08;

      const kepalaGamer = new THREE.Group();
      kepalaGamer.position.set(0, 0.64, 0.02);
      atasKursi.add(kepalaGamer);

      const bolaKepalaG = new THREE.Mesh(new THREE.SphereGeometry(0.138, 14, 14), matKulitTidur);
      bolaKepalaG.position.y = 0.05;
      bolaKepalaG.castShadow = true;
      const rambutG = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
        matRambutTidur
      );
      rambutG.position.set(0, 0.06, -0.01);
      rambutG.rotation.x = -0.22;

      // Headset Gaming Menyala di Kepala
      const bandoHeadset = new THREE.Mesh(
        new THREE.TorusGeometry(0.148, 0.015, 8, 16, Math.PI),
        matGelapPC
      );
      bandoHeadset.position.set(0, 0.055, 0);
      kepalaGamer.add(bolaKepalaG, rambutG, bandoHeadset);
      [-0.145, 0.145].forEach((hx) => {
        const earcup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.032, 12), matGelapPC);
        earcup.rotation.z = Math.PI / 2;
        earcup.position.set(hx, 0.045, 0.01);
        const ledCup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 0.036, 12),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee })
        );
        ledCup.rotation.z = Math.PI / 2;
        ledCup.position.set(hx, 0.045, 0.01);
        kepalaGamer.add(earcup, ledCup);
      });

      // Lengan Kiri (Mengetik Keyboard WASD) & Lengan Kanan (Menggerakkan Mouse)
      function buatLenganGamer(sisiX, rotAtasZ, rotBawahZ) {
        const bahu = new THREE.Group();
        bahu.position.set(sisiX, 0.50, 0.01);
        bahu.rotation.set(-0.66, 0, rotAtasZ);
        atasKursi.add(bahu);

        const lAtas = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.25, 10), matBajuGamer);
        lAtas.position.y = -0.125;
        bahu.add(lAtas);

        const siku = new THREE.Group();
        siku.position.y = -0.24;
        siku.rotation.set(-1.02, 0, rotBawahZ);
        bahu.add(siku);

        const lBawah = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 10), matKulitTidur);
        lBawah.position.y = -0.12;
        const tangan = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), matKulitTidur);
        tangan.position.y = -0.24;
        siku.add(lBawah, tangan);

        return { bahu, siku };
      }

      const lenganKetik = buatLenganGamer(0.205, -0.14, -0.22);
      const lenganMouse = buatLenganGamer(-0.205, 0.04, -0.04);

      catatInteraktif(
        badanGamer,
        'Penghuni Kamar Tengah (Main Komputer)',
        'Penghuni duduk di kursi gaming memakai headset sambil mengetik keyboard mekanikal dan menggerakkan mouse di depan layar PC.',
        ['Main Komputer', 'Kursi Gaming', 'Rotation & Translation']
      );
      catatInteraktif(kasur, 'Set Furnitur Kamar Tengah', 'Kasur jumbo dengan selimut hijau dan area meja PC gaming di sampingnya.', ['Objek 3D #1', 'Kamar Tengah']);

      pemainKomputer = {
        atasKursi,
        kepalaGamer,
        lenganKetik,
        lenganMouse,
        mousePC,
        objekLayarBergerak,
        fanRgbPC
      };
      void daunMejaPC;
      void pinggulGamer;
    } else {
      // --- KAMAR DEPAN: Meja Belajar + Penghuni Duduk Lesehan Masak Mie di Panci Listrik ---
      buatKotak(kamar, 0.60, 0.74, 1.05, new THREE.MeshStandardMaterial({ color: 0xb45309 }), 1.42, 0.37, -1.55);
      buatKotak(kamar, 0.26, 0.025, 0.35, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7 }), 1.42, 0.755, -1.55, false);

      const areaMie = new THREE.Group();
      areaMie.position.set(-0.35, 0, 0.95);
      areaMie.rotation.y = Math.PI / 5; // Serong menghadap jendela & pintu agar terlihat jelas
      kamar.add(areaMie);

      // Tikar Lesehan Anak Kos
      const tikarMie = buatKotak(
        areaMie,
        1.32, 0.016, 1.24,
        new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 }),
        0, 0.008, 0.10,
        false
      );

      // Terminal Stopkontak Rol Kabel + Kabel Listrik menuju Panci Listrik
      buatKotak(areaMie, 0.20, 0.028, 0.068, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }), -0.38, 0.024, 0.34, false);
      const lampuStopkontak = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.01, 0.018),
        new THREE.MeshBasicMaterial({ color: 0xff3b00 })
      );
      lampuStopkontak.position.set(-0.31, 0.04, 0.34);
      const kabelPanci = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007, 0.007, 0.30, 8),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
      );
      kabelPanci.rotation.z = Math.PI / 2;
      kabelPanci.position.set(-0.20, 0.022, 0.34);
      areaMie.add(lampuStopkontak, kabelPanci);

      // Panci Listrik Mini Anak Kos + Mie Instan Mendidih & Uap Panas
      const panciGroup = new THREE.Group();
      panciGroup.position.set(0, 0.016, 0.34);
      areaMie.add(panciGroup);

      const alasPemanas = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138, 0.146, 0.042, 18),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
      );
      alasPemanas.position.y = 0.021;
      const bodiPanci = new THREE.Mesh(
        new THREE.CylinderGeometry(0.148, 0.138, 0.125, 18),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      bodiPanci.position.y = 0.104;
      bodiPanci.castShadow = true;

      const bibirPanci = new THREE.Mesh(
        new THREE.CylinderGeometry(0.151, 0.151, 0.016, 18),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.25 })
      );
      bibirPanci.position.y = 0.168;

      // Gagang pegangan panci listrik & lampu indikator menyala
      const gagangPanci = buatKotak(
        panciGroup,
        0.13, 0.026, 0.036,
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
        0.19, 0.11, 0,
        false
      );
      const ledPanci = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      ledPanci.position.set(0, 0.055, 0.145);
      panciGroup.add(alasPemanas, bodiPanci, bibirPanci, ledPanci);
      void gagangPanci;

      // Kuah Kaldu + Mie Kuning Keriting, Telur Rebus & Daun Bawang
      const isiMieGroup = new THREE.Group();
      isiMieGroup.position.y = 0.166;
      panciGroup.add(isiMieGroup);

      const kuahMie = new THREE.Mesh(
        new THREE.CylinderGeometry(0.134, 0.134, 0.012, 18),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25 })
      );
      isiMieGroup.add(kuahMie);

      const matMieKuning = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });
      [
        [0, 0, 0.068],
        [-0.035, 0.025, 0.044],
        [0.038, -0.022, 0.042]
      ].forEach(([mx, mz, rad], mIdx) => {
        const lilitanMie = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.013, 8, 16), matMieKuning);
        lilitanMie.rotation.x = Math.PI / 2;
        lilitanMie.position.set(mx, 0.008 + mIdx * 0.003, mz);
        isiMieGroup.add(lilitanMie);
      });

      // Topping telur & irisan daun bawang di atas mie
      const putihTelur = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.03, 0.014, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      putihTelur.position.set(-0.045, 0.012, -0.035);
      const kuningTelur = new THREE.Mesh(
        new THREE.SphereGeometry(0.017, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 })
      );
      kuningTelur.scale.y = 0.55;
      kuningTelur.position.set(-0.045, 0.018, -0.035);
      isiMieGroup.add(putihTelur, kuningTelur);

      const matBawang = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });
      [
        [0.04, 0.03], [0.055, -0.01], [-0.01, 0.055], [0.015, -0.05]
      ].forEach(([bx, bz]) => {
        const daunBawang = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 8), matBawang);
        daunBawang.position.set(bx, 0.014, bz);
        isiMieGroup.add(daunBawang);
      });

      // Kepulan uap panas naik dari panci listrik
      const matUapMie = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.42,
        roughness: 1.0
      });
      const uapMieList = [];
      for (let u = 0; u < 4; u++) {
        const uap = new THREE.Mesh(new THREE.SphereGeometry(0.034 + u * 0.008, 8, 8), matUapMie);
        uap.position.set(0, 0.22 + u * 0.13, 0);
        panciGroup.add(uap);
        uapMieList.push({ mesh: uap, offset: u * 0.25 });
      }

      // 2 Bungkus Mie Instan & Tutup Kaca Panci di Atas Tikar
      buatKotak(areaMie, 0.13, 0.022, 0.095, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 }), 0.34, 0.027, 0.22, false);
      buatKotak(areaMie, 0.13, 0.022, 0.095, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }), 0.38, 0.048, 0.25, false);
      const tutupKaca = new THREE.Mesh(
        new THREE.CylinderGeometry(0.142, 0.142, 0.012, 16),
        matKaca
      );
      tutupKaca.position.set(0.32, 0.024, 0.46);
      areaMie.add(tutupKaca);

      catatInteraktif(
        bodiPanci,
        'Panci Listrik & Mie Instan Mendidih',
        'Panci listrik mini anak kos tersambung ke stopkontak kabel rol, lengkap dengan rebusan mie kuning, telur, bungkus mie, dan animasi uap panas.',
        ['Panci Listrik', 'Masak Mie Kos', 'Translation & Scaling']
      );

      // Penghuni Duduk Bersila (Lesehan) Memasak & Mengaduk Mie
      const orangMie = new THREE.Group();
      orangMie.position.set(0, 0.016, -0.15);
      areaMie.add(orangMie);

      const matBajuMie = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 });
      const matCelanaMie = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

      buatKotak(orangMie, 0.34, 0.11, 0.23, matCelanaMie, 0, 0.065, 0);

      // Sepasang Kaki Duduk Bersila (Sila di Atas Tikar)
      [-1, 1].forEach((arah) => {
        const paha = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.33, 10), matCelanaMie);
        paha.position.set(arah * 0.15, 0.075, 0.10);
        paha.rotation.set(Math.PI / 2, 0, -arah * 0.68);
        paha.castShadow = true;

        const betis = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.045, 0.31, 10), matKulitTidur);
        betis.position.set(arah * 0.11, 0.055, 0.23);
        betis.rotation.set(Math.PI / 2, 0, arah * 1.18);
        orangMie.add(paha, betis);
      });

      const badanAtasMie = new THREE.Group();
      badanAtasMie.position.set(0, 0.12, 0);
      orangMie.add(badanAtasMie);

      const badanMie = buatKotak(badanAtasMie, 0.36, 0.44, 0.20, matBajuMie, 0, 0.22, 0.02);
      badanMie.rotation.x = 0.20;

      const kepalaMieGroup = new THREE.Group();
      kepalaMieGroup.position.set(0, 0.51, 0.08);
      kepalaMieGroup.rotation.x = 0.34;
      badanAtasMie.add(kepalaMieGroup);

      const kepalaMie = new THREE.Mesh(new THREE.SphereGeometry(0.138, 14, 14), matKulitTidur);
      kepalaMie.position.y = 0.05;
      kepalaMie.castShadow = true;
      const rambutMie = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
        matRambutTidur
      );
      rambutMie.position.set(0, 0.06, -0.01);
      rambutMie.rotation.x = -0.22;
      kepalaMieGroup.add(kepalaMie, rambutMie);

      // Lengan Kiri: Bertumpu santai di dekat lutut / memegang bumbu mie
      const pivotLenganKiriMie = new THREE.Group();
      pivotLenganKiriMie.position.set(0.20, 0.39, 0.03);
      pivotLenganKiriMie.rotation.set(-0.68, 0, -0.18);
      badanAtasMie.add(pivotLenganKiriMie);

      const lAtasKiriMie = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 10), matBajuMie);
      lAtasKiriMie.position.y = -0.12;
      const lBawahKiriMie = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.23, 10), matKulitTidur);
      lBawahKiriMie.position.set(-0.04, -0.31, 0.08);
      lBawahKiriMie.rotation.set(-0.55, 0, -0.22);
      const sachetBumbu = buatKotak(
        pivotLenganKiriMie,
        0.055, 0.065, 0.012,
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }),
        -0.06, -0.41, 0.15,
        false
      );
      pivotLenganKiriMie.add(lAtasKiriMie, lBawahKiriMie);
      void sachetBumbu;

      // Lengan Kanan: Memegang Sumpit & Mengaduk Mie di Dalam Panci Listrik
      const pivotLenganAduk = new THREE.Group();
      pivotLenganAduk.position.set(-0.20, 0.39, 0.03);
      pivotLenganAduk.rotation.set(-0.98, 0, 0.15);
      badanAtasMie.add(pivotLenganAduk);

      const lAtasAduk = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 10), matBajuMie);
      lAtasAduk.position.y = -0.12;
      pivotLenganAduk.add(lAtasAduk);

      const sikuAduk = new THREE.Group();
      sikuAduk.position.y = -0.23;
      sikuAduk.rotation.set(-0.28, 0, 0.14);
      pivotLenganAduk.add(sikuAduk);

      const lBawahAduk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.23, 10), matKulitTidur);
      lBawahAduk.position.y = -0.115;
      const tanganAduk = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), matKulitTidur);
      tanganAduk.position.y = -0.23;
      sikuAduk.add(lBawahAduk, tanganAduk);

      // Sepasang sumpit kayu menjulur masuk ke dalam panci listrik
      const sumpitGroup = new THREE.Group();
      sumpitGroup.position.set(0.02, -0.24, 0.02);
      sumpitGroup.rotation.x = 0.56;
      sikuAduk.add(sumpitGroup);

      const matSumpit = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
      [-0.012, 0.012].forEach((sx, sIdx) => {
        const sumpit = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.0035, 0.24, 6), matSumpit);
        sumpit.position.set(sx, -0.09, 0);
        sumpit.rotation.z = sIdx === 0 ? 0.06 : -0.06;
        sumpitGroup.add(sumpit);
      });

      catatInteraktif(
        badanMie,
        'Penghuni Kamar Depan (Masak Mie Panci Listrik)',
        'Penghuni duduk bersila di atas tikar sambil mengaduk mie instan panas dengan sumpit di panci listrik mini.',
        ['Masak Mie Kos', 'Duduk Lesehan', 'Rotation & Translation']
      );
      catatInteraktif(kasur, 'Set Furnitur Kamar Depan', 'Kasur jumbo berselimut ungu, meja belajar, dan area lesehan memasak mie di lantai depan.', ['Objek 3D #1', 'Kamar Depan']);
      void tikarMie;

      pemasakMie = {
        badanAtas: badanAtasMie,
        kepalaGroup: kepalaMieGroup,
        pivotLenganAduk,
        sikuAduk,
        pivotLenganKiri: pivotLenganKiriMie,
        isiMieGroup,
        uapMieList
      };
    }
  });

  // Dapur Memanjang & Wastafel Cuci Piring di Depan Kamar Mandi (Objek 3D #2)
  const dapur = new THREE.Group();
  dapur.position.set(4.42, TINGGI_LANTAI, -5.25);
  isiKawasan.add(dapur);
  buatKotak(dapur, 0.95, 0.85, 3.2, new THREE.MeshStandardMaterial({ color: 0x334155 }), 0, 0.425, 0);
  const mejaGranit = buatKotak(dapur, 1.0, 0.05, 3.25, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }), -0.02, 0.875, 0, false);

  // Wastafel stainless steel + air sabun, keran leher angsa, rak piring & botol sabun
  const matStainless = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.45, roughness: 0.28 });
  buatKotak(dapur, 0.62, 0.06, 0.90, matStainless, -0.04, 0.90, -0.35, false);
  buatKotak(dapur, 0.48, 0.03, 0.76, new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 }), -0.05, 0.922, -0.35, false);
  buatKotak(
    dapur,
    0.46, 0.015, 0.74,
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, roughness: 0.15 }),
    -0.05, 0.935, -0.35,
    false
  );

  // Keran air leher angsa + aliran air mengucur
  const matKeran = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.2 });
  const tiangKeran = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.22, 10), matKeran);
  tiangKeran.position.set(0.21, 1.03, -0.35);
  const leherKeran = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.28, 10), matKeran);
  leherKeran.rotation.z = Math.PI / 2;
  leherKeran.position.set(0.08, 1.15, -0.35);
  const moncongKeran = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.05, 10), matKeran);
  moncongKeran.position.set(-0.05, 1.13, -0.35);
  dapur.add(tiangKeran, leherKeran, moncongKeran);

  const aliranAir = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.020, 0.19, 10),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75, roughness: 0.1 })
  );
  aliranAir.position.set(-0.05, 1.02, -0.35);
  dapur.add(aliranAir);

  // Busa-busa sabun putih di dalam bak wastafel
  const matBusa = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, roughness: 0.3 });
  const daftarBusa = [];
  [
    [-0.12, -0.52, 0.038],
    [-0.02, -0.22, 0.042],
    [-0.14, -0.28, 0.034],
    [0.04, -0.44, 0.040],
    [-0.06, -0.36, 0.046]
  ].forEach(([bx, bz, rad], bIdx) => {
    const busa = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 8), matBusa);
    busa.position.set(bx, 0.95, bz);
    dapur.add(busa);
    daftarBusa.push({ mesh: busa, fase: bIdx * 1.1 });
  });

  // Rak pengering piring bersih & botol sabun cuci piring di samping wastafel
  buatKotak(dapur, 0.44, 0.03, 0.46, new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 }), -0.05, 0.915, -1.08, false);
  const matPiring = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  for (let p = 0; p < 4; p++) {
    const piringRak = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.018, 16), matPiring);
    piringRak.rotation.x = Math.PI / 2 - 0.18;
    piringRak.position.set(-0.05, 1.02, -1.21 + p * 0.085);
    dapur.add(piringRak);
  }
  const botolSabun = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.038, 0.15, 12),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 })
  );
  botolSabun.position.set(-0.14, 0.975, 0.22);
  dapur.add(botolSabun);

  // Kompor 2 tungku & Tabung Gas LPG
  buatKotak(dapur, 0.56, 0.11, 0.96, new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.35 }), -0.04, 0.95, 0.95, false);
  const gasLPG = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.44, 16),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 })
  );
  gasLPG.position.set(-0.1, 0.22, 1.15);
  dapur.add(gasLPG);
  catatInteraktif(mejaGranit, 'Meja Dapur & Wastafel Cuci Piring', 'Meja dapur granit tepat di depan kamar mandi lengkap dengan wastafel berkeran air aktif, rak piring, kompor, dan tabung LPG.', ['Objek 3D #2', 'Dapur & Wastafel']);

  // --- Orang Berdiri Mencuci Piring di Wastafel Depan Kamar Mandi ---
  const orangCuci = new THREE.Group();
  orangCuci.position.set(-0.76, 0, -0.35);
  orangCuci.rotation.y = Math.PI / 2; // Menghadap +X langsung ke arah wastafel
  dapur.add(orangCuci);

  const matBajuCuci = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.75 });
  const matCelanaCuci = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const matCelemek = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.65 });
  const matSandalCuci = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

  [-0.105, 0.105].forEach((kx) => {
    const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.74, 10), matCelanaCuci);
    kaki.position.set(kx, 0.40, 0);
    kaki.castShadow = true;
    const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.038, 0.20), matSandalCuci);
    sandal.position.set(kx, 0.02, 0.03);
    orangCuci.add(kaki, sandal);
  });

  const pinggulCuci = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.13, 0.22), matCelanaCuci);
  pinggulCuci.position.set(0, 0.78, 0);
  orangCuci.add(pinggulCuci);

  const badanAtasCuci = new THREE.Group();
  badanAtasCuci.position.set(0, 0.82, 0);
  orangCuci.add(badanAtasCuci);

  const badanCuci = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.48, 0.21), matBajuCuci);
  badanCuci.position.set(0, 0.23, 0.02);
  badanCuci.rotation.x = 0.14;
  badanCuci.castShadow = true;

  const celemek = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.44, 0.025), matCelemek);
  celemek.position.set(0, 0.21, 0.125);
  celemek.rotation.x = 0.14;
  badanAtasCuci.add(badanCuci, celemek);

  const kepalaCuciGroup = new THREE.Group();
  kepalaCuciGroup.position.set(0, 0.55, 0.07);
  kepalaCuciGroup.rotation.x = 0.28;
  badanAtasCuci.add(kepalaCuciGroup);

  const kepalaCuci = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), matKulitTidur);
  kepalaCuci.position.y = 0.05;
  kepalaCuci.castShadow = true;
  const rambutCuci = new THREE.Mesh(
    new THREE.SphereGeometry(0.147, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    matRambutTidur
  );
  rambutCuci.position.set(0, 0.06, -0.01);
  rambutCuci.rotation.x = -0.22;
  kepalaCuciGroup.add(kepalaCuci, rambutCuci);

  // Lengan Kiri: Memegang Piring Putih di Bawah Keran Wastafel
  const pivotLenganPiring = new THREE.Group();
  pivotLenganPiring.position.set(0.21, 0.42, 0.04);
  pivotLenganPiring.rotation.set(-0.78, 0, -0.22);
  badanAtasCuci.add(pivotLenganPiring);

  const lenganAtasPiring = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.26, 10), matBajuCuci);
  lenganAtasPiring.position.y = -0.13;
  pivotLenganPiring.add(lenganAtasPiring);

  const sikuPiring = new THREE.Group();
  sikuPiring.position.y = -0.25;
  sikuPiring.rotation.set(-0.46, 0, -0.20);
  pivotLenganPiring.add(sikuPiring);

  const lenganBawahPiring = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.25, 10), matKulitTidur);
  lenganBawahPiring.position.y = -0.125;
  const telapakPiring = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), matKulitTidur);
  telapakPiring.position.y = -0.25;
  sikuPiring.add(lenganBawahPiring, telapakPiring);

  const piringGroup = new THREE.Group();
  piringGroup.position.set(-0.04, -0.27, 0.04);
  piringGroup.rotation.set(0.75, 0, -0.25);
  sikuPiring.add(piringGroup);

  const piringLuar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.105, 0.022, 20), matPiring);
  const piringDalam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.025, 18),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 })
  );
  piringGroup.add(piringLuar, piringDalam);

  // Lengan Kanan: Menggosok Piring Memutar dengan Spons Cuci Piring
  const pivotLenganSpons = new THREE.Group();
  pivotLenganSpons.position.set(-0.21, 0.42, 0.04);
  pivotLenganSpons.rotation.set(-0.82, 0, 0.26);
  badanAtasCuci.add(pivotLenganSpons);

  const lenganAtasSpons = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.26, 10), matBajuCuci);
  lenganAtasSpons.position.y = -0.13;
  pivotLenganSpons.add(lenganAtasSpons);

  const sikuSpons = new THREE.Group();
  sikuSpons.position.y = -0.25;
  sikuSpons.rotation.set(-0.50, 0, 0.26);
  pivotLenganSpons.add(sikuSpons);

  const lenganBawahSpons = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.25, 10), matKulitTidur);
  lenganBawahSpons.position.y = -0.125;
  const telapakSpons = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), matKulitTidur);
  telapakSpons.position.y = -0.25;
  sikuSpons.add(lenganBawahSpons, telapakSpons);

  const sponsGroup = new THREE.Group();
  sponsGroup.position.set(0.02, -0.265, 0.03);
  sikuSpons.add(sponsGroup);

  const sponsKuning = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.032, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 })
  );
  const sponsHijau = new THREE.Mesh(
    new THREE.BoxGeometry(0.086, 0.012, 0.062),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
  );
  sponsHijau.position.y = -0.02;
  const busaSpons = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), matBusa);
  busaSpons.position.set(0, -0.025, 0.01);
  sponsGroup.add(sponsKuning, sponsHijau, busaSpons);

  catatInteraktif(
    badanCuci,
    'Penghuni Mencuci Piring di Wastafel',
    'Penghuni sedang mencuci piring tepat di wastafel depan kamar mandi (animasi Rotation tangan menggosok spons memutar, memiringkan piring, aliran air keran & Scaling busa sabun).',
    ['Animasi Cuci Piring', 'Rotation & Scaling', 'Wastafel Depan WC']
  );

  const pencuciPiring = {
    badanAtas: badanAtasCuci,
    kepalaGroup: kepalaCuciGroup,
    sikuPiring,
    piringGroup,
    pivotLenganSpons,
    sikuSpons,
    busaSpons,
    aliranAir,
    daftarBusa
  };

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

  return {
    balingKipas,
    ubahModeAtap,
    daftarOrangTidur,
    pencuciPiring,
    pemainKomputer,
    pemasakMie
  };
}
