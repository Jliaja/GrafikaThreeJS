import * as THREE from 'three';

// ============================================================================
// MODUL ANGGOTA 3: OBJEK PENDUKUNG LINGKUNGAN (MOTOR, KOLAM, POHON, JALAN, DLL)
// ============================================================================
export function buatLingkungan({ isiKawasan, tambahLampuTitik, daftarInteraktif }) {
  function catatInteraktif(mesh, judul, deskripsi, tags) {
    mesh.userData.info = { judul, deskripsi, tags };
    daftarInteraktif.push(mesh);
  }

  // =========================================================================
  // 1. 5 UNIT MOTOR MATIC (TRANSLATION, ROTATION RODA, REFLECTION SPION)
  // =========================================================================
  const grupMotor = new THREE.Group();
  grupMotor.position.set(0, 0.16, 0);
  isiKawasan.add(grupMotor);

  const daftarRoda = [];
  const geoBan = new THREE.CylinderGeometry(0.27, 0.27, 0.14, 20);
  geoBan.rotateZ(Math.PI / 2);
  const matBan = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const matJok = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });
  const matSpion = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 });

  const daftarKonfigMotor = [
    { x: 1.70, warna: 0xe11d48, nama: 'Motor #1 (Merah)' },
    { x: 2.40, warna: 0x2563eb, nama: 'Motor #2 (Biru)' },
    { x: 3.10, warna: 0x1e293b, nama: 'Motor #3 (Hitam)' },
    { x: 3.80, warna: 0xf8fafc, nama: 'Motor #4 (Putih)' },
    { x: 4.50, warna: 0x16a34a, nama: 'Motor #5 (Hijau)' }
  ];

  daftarKonfigMotor.forEach((cfg) => {
    const motor = new THREE.Group();
    motor.position.set(cfg.x, 0, 3.65);
    grupMotor.add(motor);

    const rodaDepan = new THREE.Mesh(geoBan, matBan);
    rodaDepan.position.set(0, 0.27, 0.68);
    const rodaBelakang = new THREE.Mesh(geoBan, matBan);
    rodaBelakang.position.set(0, 0.27, -0.68);
    daftarRoda.push(rodaDepan, rodaBelakang);

    const matBodi = new THREE.MeshStandardMaterial({ color: cfg.warna, metalness: 0.45, roughness: 0.3 });
    const bodiDepan = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.50), matBodi);
    bodiDepan.position.set(0, 0.65, 0.46);
    bodiDepan.castShadow = true;

    const bodiBelakang = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.75), matBodi);
    bodiBelakang.position.set(0, 0.58, -0.35);
    bodiBelakang.castShadow = true;

    const jok = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.72), matJok);
    jok.position.set(0, 0.79, -0.32);

    const stang = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.09), matBan);
    stang.position.set(0, 1.0, 0.45);

    const spionKiri = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), matSpion);
    spionKiri.position.set(-0.30, 1.12, 0.45);
    const spionKanan = spionKiri.clone();
    spionKanan.scale.x = -1; // Transformasi Reflection pada spion kanan
    spionKanan.position.set(0.30, 1.12, 0.45);

    motor.add(rodaDepan, rodaBelakang, bodiDepan, bodiBelakang, jok, stang, spionKiri, spionKanan);
    catatInteraktif(
      bodiBelakang,
      cfg.nama,
      '5 unit motor terparkir rapi (Translation Z bisa digeser lewat slider, roda berotasi, spion kanan memakai Reflection).',
      ['Objek 3D #8', 'Translation & Reflection']
    );
  });

  // =========================================================================
  // 2. HALAMAN SAMPING KIRI + POHON RINDANG
  // =========================================================================
  const rumputSamping = new THREE.Mesh(
    new THREE.BoxGeometry(4.42, 0.06, 14.16),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })
  );
  rumputSamping.position.set(-7.29, 0.03, 0);
  rumputSamping.receiveShadow = true;
  isiKawasan.add(rumputSamping);

  const matPagar = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
  const pagarBelakang = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.35, 0.14), matPagar);
  pagarBelakang.position.set(-7.25, 0.675, -7.0);
  pagarBelakang.castShadow = true;
  const pagarKiri = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 14.16), matPagar);
  pagarKiri.position.set(-9.45, 0.675, 0);
  pagarKiri.castShadow = true;
  isiKawasan.add(pagarBelakang, pagarKiri);

  const pohonGroup = new THREE.Group();
  pohonGroup.position.set(-7.6, 0.06, 3.8);
  isiKawasan.add(pohonGroup);

  const batangPohon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2.3, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
  );
  batangPohon.position.y = 1.15;
  batangPohon.castShadow = true;
  pohonGroup.add(batangPohon);

  const matDaun1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
  const matDaun2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 });
  [
    { pos: [0, 2.75, 0], rad: 1.25, mat: matDaun1 },
    { pos: [-0.75, 2.45, 0.45], rad: 0.92, mat: matDaun2 },
    { pos: [0.75, 2.5, -0.35], rad: 0.95, mat: matDaun1 },
    { pos: [0.1, 3.45, 0.15], rad: 0.88, mat: matDaun2 }
  ].forEach((d) => {
    const daun = new THREE.Mesh(new THREE.DodecahedronGeometry(d.rad, 1), d.mat);
    daun.position.set(...d.pos);
    daun.castShadow = true;
    pohonGroup.add(daun);
  });

  catatInteraktif(batangPohon, 'Pohon Rindang Halaman Samping', 'Pohon peneduh dari gabungan CylinderGeometry dan DodecahedronGeometry.', [
    'Objek 3D #9', 'Pohon Rindang'
  ]);

  // =========================================================================
  // 3. KURSI BANGKU BAMBU, 2 ORANG MEROKOK SAMBIL SCROLL HP & TALI JEMURAN
  // =========================================================================
  const mejaBambu = new THREE.Group();
  mejaBambu.position.set(-3.0, 0.14, 8.35);
  isiKawasan.add(mejaBambu);

  const matBambu = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
  const matBambuGelap = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });

  // Kaki kursi bangku bambu (tinggi 0.48m agar kaki orang duduk menapak lantai teras)
  [
    [-1.12, -0.52], [0, -0.52], [1.12, -0.52],
    [-1.12, 0.52],  [0, 0.52],  [1.12, 0.52]
  ].forEach(([kx, kz]) => {
    const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.48, 10), matBambuGelap);
    kaki.position.set(kx, 0.24, kz);
    kaki.castShadow = true;
    mejaBambu.add(kaki);
  });

  // Sandaran belakang kursi bambu
  [-1.08, 0, 1.08].forEach((sx) => {
    const tiangSandaran = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.46, 10), matBambuGelap);
    tiangSandaran.position.set(sx, 0.70, -0.53);
    tiangSandaran.rotation.x = -0.10;
    tiangSandaran.castShadow = true;
    mejaBambu.add(tiangSandaran);
  });
  [0.68, 0.88].forEach((sy) => {
    const palangSandaran = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.42, 10), matBambu);
    palangSandaran.rotation.z = Math.PI / 2;
    palangSandaran.position.set(0, sy, -0.55);
    palangSandaran.castShadow = true;
    mejaBambu.add(palangSandaran);
  });

  let bilahTengah = null;
  for (let i = 0; i < 15; i++) {
    const bilah = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 2.45, 10),
      i % 2 === 0 ? matBambu : matBambuGelap
    );
    bilah.rotation.z = Math.PI / 2;
    bilah.position.set(0, 0.46, -0.56 + i * 0.08);
    bilah.castShadow = true;
    mejaBambu.add(bilah);
    if (i === 7) bilahTengah = bilah;
  }
  catatInteraktif(bilahTengah, 'Kursi Bangku Bambu Teras', 'Kursi panjang bambu bersandaran di teras depan Rumah #1 tempat penghuni kontrakan bersantai.', [
    'Objek 3D #10', 'CylinderGeometry'
  ]);

  // Asbak & 2 gelas kopi di tengah bangku bambu
  const asbak = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.065, 0.03, 12),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.35 })
  );
  asbak.position.set(0, 0.515, 0.24);
  mejaBambu.add(asbak);

  [-0.18, 0.18].forEach((gx) => {
    const gelasKopi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.032, 0.095, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    gelasKopi.position.set(gx, 0.545, 0.18);
    const isiKopi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.033, 0.01, 10),
      new THREE.MeshStandardMaterial({ color: 0x291509, roughness: 0.2 })
    );
    isiKopi.position.set(gx, 0.59, 0.18);
    mejaBambu.add(gelasKopi, isiKopi);
  });

  // Dua Penghuni Kontrakan Duduk Merokok Sambil Scroll HP
  const daftarPerokok = [];
  const matKulit = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.65 });
  const matRambut = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const matHP = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.3 });
  const matAsapRokok = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    transparent: true,
    opacity: 0.42,
    roughness: 1.0
  });

  function buatOrangDudukMerokok({
    nama,
    posX,
    rotY,
    warnaBaju,
    warnaCelana,
    warnaLayar,
    sisiRokok,
    fase
  }) {
    const orang = new THREE.Group();
    orang.position.set(posX, 0, 0.32);
    orang.rotation.y = rotY;
    mejaBambu.add(orang);

    const matBajuOrang = new THREE.MeshStandardMaterial({ color: warnaBaju, roughness: 0.75 });
    const matCelanaOrang = new THREE.MeshStandardMaterial({ color: warnaCelana, roughness: 0.8 });
    const matSandal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });

    // Pinggul, Paha (duduk horizontal), Betis (menjuntai ke lantai) & Sandal
    const pinggul = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.25), matCelanaOrang);
    pinggul.position.set(0, 0.54, 0);
    orang.add(pinggul);

    [-0.105, 0.105].forEach((kx) => {
      const paha = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.36, 10), matCelanaOrang);
      paha.rotation.x = Math.PI / 2;
      paha.position.set(kx, 0.54, 0.16);
      paha.castShadow = true;

      const betis = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.48, 10), matKulit);
      betis.position.set(kx, 0.29, 0.33);
      betis.castShadow = true;

      const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.038, 0.19), matSandal);
      sandal.position.set(kx, 0.02, 0.37);

      orang.add(paha, betis, sandal);
    });

    // Badan (sedikit condong santai menatap layar HP)
    const badan = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.48, 0.21), matBajuOrang);
    badan.position.set(0, 0.82, -0.02);
    badan.rotation.x = 0.07;
    badan.castShadow = true;
    orang.add(badan);

    // Kepala menunduk ke arah HP + Rambut
    const kepalaGroup = new THREE.Group();
    kepalaGroup.position.set(0, 1.15, 0.02);
    kepalaGroup.rotation.x = 0.26;
    orang.add(kepalaGroup);

    const kepala = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 14), matKulit);
    kepala.position.y = 0.05;
    kepala.castShadow = true;

    const rambut = new THREE.Mesh(
      new THREE.SphereGeometry(0.149, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      matRambut
    );
    rambut.position.set(0, 0.06, -0.01);
    rambut.rotation.x = -0.22;
    kepalaGroup.add(kepala, rambut);

    // --- LENGAN 1: MEMEGANG & SCROLL HP ---
    const sisiHP = -sisiRokok;
    const pivotLenganHP = new THREE.Group();
    pivotLenganHP.position.set(sisiHP * 0.215, 1.0, 0.0);
    pivotLenganHP.rotation.set(-0.45, 0, -0.15 * sisiHP);
    orang.add(pivotLenganHP);

    const lenganAtasHP = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.25, 10), matBajuOrang);
    lenganAtasHP.position.y = -0.125;
    pivotLenganHP.add(lenganAtasHP);

    const sikuHP = new THREE.Group();
    sikuHP.position.y = -0.24;
    sikuHP.rotation.set(-1.05, 0, -0.42 * sisiHP);
    pivotLenganHP.add(sikuHP);

    const lenganBawahHP = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.24, 10), matKulit);
    lenganBawahHP.position.y = -0.12;
    const telapakHP = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), matKulit);
    telapakHP.position.y = -0.24;
    sikuHP.add(lenganBawahHP, telapakHP);

    // Smartphone dengan layar menyala & elemen feed yang bergerak (scroll)
    const hpGroup = new THREE.Group();
    hpGroup.position.set(-sisiHP * 0.02, -0.25, 0.035);
    hpGroup.rotation.x = 0.45;
    sikuHP.add(hpGroup);

    const bodiHP = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.15, 0.012), matHP);
    const layarHP = new THREE.Mesh(
      new THREE.BoxGeometry(0.073, 0.132, 0.004),
      new THREE.MeshBasicMaterial({ color: warnaLayar })
    );
    layarHP.position.z = -0.006;

    const kartuFeed = new THREE.Mesh(
      new THREE.BoxGeometry(0.058, 0.036, 0.003),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    kartuFeed.position.set(0, 0, -0.009);
    hpGroup.add(bodiHP, layarHP, kartuFeed);

    // --- LENGAN 2: MEMEGANG ROKOK & MENGHISAP ---
    const pivotLenganRokok = new THREE.Group();
    pivotLenganRokok.position.set(sisiRokok * 0.215, 1.0, 0.0);
    pivotLenganRokok.rotation.set(-0.45, 0, -0.05 * sisiRokok);
    orang.add(pivotLenganRokok);

    const lenganAtasRokok = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.25, 10), matBajuOrang);
    lenganAtasRokok.position.y = -0.125;
    pivotLenganRokok.add(lenganAtasRokok);

    const sikuRokok = new THREE.Group();
    sikuRokok.position.y = -0.24;
    sikuRokok.rotation.set(-0.85, 0, -0.10 * sisiRokok);
    pivotLenganRokok.add(sikuRokok);

    const lenganBawahRokok = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.24, 10), matKulit);
    lenganBawahRokok.position.y = -0.12;
    const telapakRokok = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), matKulit);
    telapakRokok.position.y = -0.24;
    sikuRokok.add(lenganBawahRokok, telapakRokok);

    // Batang Rokok (Filter + Kertas Putih + Bara Menyala)
    const rokokGroup = new THREE.Group();
    rokokGroup.position.set(-sisiRokok * 0.02, -0.255, 0.03);
    rokokGroup.rotation.x = Math.PI / 2;
    sikuRokok.add(rokokGroup);

    const filterRokok = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.024, 8),
      new THREE.MeshStandardMaterial({ color: 0xd97706 })
    );
    filterRokok.position.y = -0.028;

    const batangRokok = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.062, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    batangRokok.position.y = 0.015;

    const baraRokok = new THREE.Mesh(
      new THREE.SphereGeometry(0.010, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b00 })
    );
    baraRokok.position.y = 0.048;
    rokokGroup.add(filterRokok, batangRokok, baraRokok);

    // Kepulan Asap Rokok Halus (Translation naik & Scaling mengembang)
    const asapList = [];
    for (let k = 0; k < 3; k++) {
      const kepul = new THREE.Mesh(new THREE.SphereGeometry(0.032 + k * 0.008, 8, 8), matAsapRokok);
      kepul.position.set(sisiRokok * 0.06, 1.22 + k * 0.16, 0.20);
      orang.add(kepul);
      asapList.push({ mesh: kepul, offset: k * 0.45 });
    }

    catatInteraktif(
      badan,
      nama,
      'Penghuni kontrakan duduk santai di kursi bambu teras sambil merokok (animasi Rotation tangan, Scaling bara & Translation asap rokok) serta scroll layar HP.',
      ['Penghuni Nongkrong', 'Rotation & Translation', 'Merokok & Scroll HP']
    );

    daftarPerokok.push({
      sisiRokok,
      fase,
      sikuHP,
      kartuFeed,
      pivotLenganRokok,
      sikuRokok,
      baraRokok,
      kepalaGroup,
      asapList
    });
  }

  buatOrangDudukMerokok({
    nama: 'Penghuni Kontrakan #1 (Merokok & Scroll HP)',
    posX: -0.68,
    rotY: 0.14,
    warnaBaju: 0x1d4ed8,
    warnaCelana: 0x334155,
    warnaLayar: 0x38bdf8,
    sisiRokok: -1,
    fase: 0.0
  });

  buatOrangDudukMerokok({
    nama: 'Penghuni Kontrakan #2 (Merokok & Scroll HP)',
    posX: 0.68,
    rotY: -0.14,
    warnaBaju: 0x0f766e,
    warnaCelana: 0x1e293b,
    warnaLayar: 0x6ee7b7,
    sisiRokok: 1,
    fase: 2.6
  });

  // --- Penghuni Jongkok Main HP Sambil Merokok di Ambang Pintu Kamar Belakang ---
  function buatOrangJongkokMerokokDipintu() {
    const orang = new THREE.Group();
    // Tepat di ambang Pintu 2 Kamar Belakang (x = -5.0, z = -3.60) menghadap keluar (-X)
    orang.position.set(-4.94, 0.16, -3.62);
    orang.rotation.y = -Math.PI / 2;
    isiKawasan.add(orang);

    const matBajuJongkok = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 });
    const matCelanaJongkok = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const matSandalJongkok = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

    // Pinggul rendah (posisi jongkok dalam)
    const pinggul = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.13, 0.22), matCelanaJongkok);
    pinggul.position.set(0, 0.21, -0.08);
    pinggul.castShadow = true;
    orang.add(pinggul);

    // Sepasang Kaki Jongkok (Sandal menapak, betis condong maju, lutut tinggi & paha miring)
    [-0.12, 0.12].forEach((kx) => {
      const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.038, 0.20), matSandalJongkok);
      sandal.position.set(kx, 0.02, 0.07);
      sandal.rotation.y = -kx * 1.4;

      const betis = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.38, 10), matKulit);
      betis.position.set(kx * 1.12, 0.21, 0.14);
      betis.rotation.set(0.52, 0, -kx * 0.20);
      betis.castShadow = true;

      const lutut = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), matCelanaJongkok);
      lutut.position.set(kx * 1.25, 0.38, 0.24);

      const paha = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.062, 0.36, 10), matCelanaJongkok);
      paha.position.set(kx * 1.05, 0.295, 0.085);
      paha.rotation.set(1.07, 0, -kx * 0.26);
      paha.castShadow = true;

      orang.add(sandal, betis, lutut, paha);
    });

    // Badan condong ke depan bertumpu di atas lutut
    const badan = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.21), matBajuJongkok);
    badan.position.set(0, 0.44, 0.01);
    badan.rotation.x = 0.30;
    badan.castShadow = true;
    orang.add(badan);

    // Kepala menunduk menatap layar HP
    const kepalaGroup = new THREE.Group();
    kepalaGroup.position.set(0, 0.70, 0.11);
    kepalaGroup.rotation.x = 0.32;
    orang.add(kepalaGroup);

    const kepala = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), matKulit);
    kepala.position.y = 0.05;
    kepala.castShadow = true;
    const rambut = new THREE.Mesh(
      new THREE.SphereGeometry(0.147, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      matRambut
    );
    rambut.position.set(0, 0.06, -0.01);
    rambut.rotation.x = -0.22;
    kepalaGroup.add(kepala, rambut);

    const sisiRokok = -1;
    const sisiHP = 1;

    // Lengan Kiri: Siku bertumpu di lutut sambil memegang & scroll HP
    const pivotLenganHP = new THREE.Group();
    pivotLenganHP.position.set(sisiHP * 0.20, 0.60, 0.07);
    pivotLenganHP.rotation.set(-0.62, 0, -0.16 * sisiHP);
    orang.add(pivotLenganHP);

    const lenganAtasHP = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.23, 10), matBajuJongkok);
    lenganAtasHP.position.y = -0.115;
    pivotLenganHP.add(lenganAtasHP);

    const sikuHP = new THREE.Group();
    sikuHP.position.y = -0.22;
    sikuHP.rotation.set(-0.98, 0, -0.44 * sisiHP);
    pivotLenganHP.add(sikuHP);

    const lenganBawahHP = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.22, 10), matKulit);
    lenganBawahHP.position.y = -0.11;
    const telapakHP = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), matKulit);
    telapakHP.position.y = -0.22;
    sikuHP.add(lenganBawahHP, telapakHP);

    const hpGroup = new THREE.Group();
    hpGroup.position.set(-sisiHP * 0.02, -0.23, 0.035);
    hpGroup.rotation.x = 0.45;
    sikuHP.add(hpGroup);

    const bodiHP = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.15, 0.012), matHP);
    const layarHP = new THREE.Mesh(
      new THREE.BoxGeometry(0.073, 0.132, 0.004),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    layarHP.position.z = -0.006;
    const kartuFeed = new THREE.Mesh(
      new THREE.BoxGeometry(0.058, 0.036, 0.003),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    kartuFeed.position.set(0, 0, -0.009);
    hpGroup.add(bodiHP, layarHP, kartuFeed);

    // Lengan Kanan: Menghisap Rokok di Depan Pintu
    const pivotLenganRokok = new THREE.Group();
    pivotLenganRokok.position.set(sisiRokok * 0.20, 0.60, 0.07);
    pivotLenganRokok.rotation.set(-0.60, 0, -0.05 * sisiRokok);
    orang.add(pivotLenganRokok);

    const lenganAtasRokok = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.23, 10), matBajuJongkok);
    lenganAtasRokok.position.y = -0.115;
    pivotLenganRokok.add(lenganAtasRokok);

    const sikuRokok = new THREE.Group();
    sikuRokok.position.y = -0.22;
    sikuRokok.rotation.set(-0.78, 0, -0.10 * sisiRokok);
    pivotLenganRokok.add(sikuRokok);

    const lenganBawahRokok = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.22, 10), matKulit);
    lenganBawahRokok.position.y = -0.11;
    const telapakRokok = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), matKulit);
    telapakRokok.position.y = -0.22;
    sikuRokok.add(lenganBawahRokok, telapakRokok);

    const rokokGroup = new THREE.Group();
    rokokGroup.position.set(-sisiRokok * 0.02, -0.235, 0.03);
    rokokGroup.rotation.x = Math.PI / 2;
    sikuRokok.add(rokokGroup);

    const filterRokok = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.024, 8),
      new THREE.MeshStandardMaterial({ color: 0xd97706 })
    );
    filterRokok.position.y = -0.028;
    const batangRokok = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.062, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    batangRokok.position.y = 0.015;
    const baraRokok = new THREE.Mesh(
      new THREE.SphereGeometry(0.010, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b00 })
    );
    baraRokok.position.y = 0.048;
    rokokGroup.add(filterRokok, batangRokok, baraRokok);

    // Kepulan asap rokok melayang dari posisi jongkok
    const asapList = [];
    for (let k = 0; k < 3; k++) {
      const kepul = new THREE.Mesh(new THREE.SphereGeometry(0.030 + k * 0.008, 8, 8), matAsapRokok);
      kepul.position.set(sisiRokok * 0.06, 0.76 + k * 0.15, 0.24);
      orang.add(kepul);
      asapList.push({ mesh: kepul, offset: k * 0.45 });
    }

    catatInteraktif(
      badan,
      'Penghuni Jongkok di Pintu Kamar Belakang',
      'Penghuni kamar belakang sedang jongkok santai di ambang pintu samping yang terkunci terbuka sambil scroll HP dan merokok (animasi Rotation tangan, Scaling bara & Translation asap).',
      ['Jongkok di Pintu', 'Merokok & Main HP', 'Pintu Terkunci Terbuka']
    );

    daftarPerokok.push({
      sisiRokok,
      fase: 1.35,
      sikuHP,
      sikuHPAwal: -0.98,
      kartuFeed,
      pivotLenganRokok,
      bahuRokokAwalX: -0.60,
      bahuRokokAyunX: 0.36,
      sikuRokok,
      sikuRokokAwalX: -0.78,
      sikuRokokAyunX: 0.82,
      baraRokok,
      kepalaGroup,
      kepalaAwalX: 0.32,
      tinggiAsap: 0.76,
      badanJongkok: badan,
      badanAwalY: 0.44,
      asapList
    });
  }

  buatOrangJongkokMerokokDipintu();

  const taliJemuran = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 3.6, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
  );
  taliJemuran.rotation.z = Math.PI / 2;
  taliJemuran.position.set(-3.0, 1.92, 10.2);
  isiKawasan.add(taliJemuran);

  const daftarJemuran = [];
  const warnaBaju = [0x3b82f6, 0xef4444, 0x10b981, 0xf8fafc];
  [-4.25, -3.40, -2.55, -1.75].forEach((bx, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(bx, 1.92, 10.2);
    const baju = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.66, 0.025),
      new THREE.MeshStandardMaterial({ color: warnaBaju[idx], roughness: 0.85, side: THREE.DoubleSide })
    );
    baju.position.y = -0.33;
    baju.castShadow = true;
    pivot.add(baju);
    isiKawasan.add(pivot);
    daftarJemuran.push({ pivot, fase: idx * 1.1 });
  });
  catatInteraktif(taliJemuran, 'Tali Jemuran Baju', 'Jemuran baju yang berayun tertiup angin (animasi Rotation pada sumbu X).', [
    'Objek 3D #11', 'Rotation Animasi'
  ]);

  // =========================================================================
  // 4. JALAN AKSES KAWASAN & 2 LAMPU JALAN
  // =========================================================================
  const jalanUtama = new THREE.Mesh(
    new THREE.BoxGeometry(30.0, 0.05, 3.1),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 })
  );
  jalanUtama.position.set(2.5, 0.025, 12.15);
  jalanUtama.receiveShadow = true;
  isiKawasan.add(jalanUtama);
  catatInteraktif(jalanUtama, 'Jalan Akses Kawasan', 'Jalan penghubung antara deretan rumah utama dan area kolam / rumah kecil.', [
    'Jalan Kawasan', 'Translation'
  ]);

  const matTiangLampu = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 });
  const matBohlam = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.8 });
  [-5.4, 6.2].forEach((lx, idx) => {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 10), matTiangLampu);
    tiang.position.set(lx, 1.55, 13.85);
    tiang.castShadow = true;
    const bohlam = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), matBohlam);
    bohlam.position.set(lx, 3.0, 13.5);
    isiKawasan.add(tiang, bohlam);
    tambahLampuTitik(lx, 2.9, 13.5, 0xfef08a, 15);
    catatInteraktif(tiang, `Lampu Jalan #${idx + 1}`, 'Lampu penerangan gang kawasan menggunakan PointLight yang menyala terang saat Mode Malam.', [
      'Lampu Jalan', 'PointLight'
    ]);
  });

  // =========================================================================
  // 5. 2 KOLAM IKAN DEPAN + IKAN BERENANG (ROTATION)
  // =========================================================================
  const daftarIkan = [];

  function buatKolamIkan(cx, cz, namaKolam) {
    const kolam = new THREE.Group();
    kolam.position.set(cx, 0, cz);
    isiKawasan.add(kolam);

    const w = 3.8;
    const d = 3.4;
    const matDindingKolam = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });

    const dasar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    dasar.position.y = 0.025;
    dasar.receiveShadow = true;

    const dDepan = new THREE.Mesh(new THREE.BoxGeometry(w, 0.48, 0.18), matDindingKolam);
    dDepan.position.set(0, 0.24, d / 2 - 0.09);
    dDepan.castShadow = true;
    const dBelakang = dDepan.clone();
    dBelakang.position.z = -d / 2 + 0.09;

    const dKiri = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, d - 0.36), matDindingKolam);
    dKiri.position.set(-w / 2 + 0.09, 0.24, 0);
    dKiri.castShadow = true;
    const dKanan = dKiri.clone();
    dKanan.position.x = w / 2 - 0.09;

    const air = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.36, 0.34, d - 0.36),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.68, roughness: 0.1 })
    );
    air.position.y = 0.21;
    kolam.add(dasar, dDepan, dBelakang, dKiri, dKanan, air);

    const warnaIkan = [0xf97316, 0xef4444, 0xfacc15, 0xf8fafc];
    for (let i = 0; i < 4; i++) {
      const kecepatan = (0.7 + i * 0.2) * (i % 2 === 0 ? 1 : -1);
      const pivotIkan = new THREE.Group();
      pivotIkan.position.set(0, 0.26, 0);
      kolam.add(pivotIkan);

      const ikan = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.24, 8),
        new THREE.MeshStandardMaterial({ color: warnaIkan[i], roughness: 0.3 })
      );
      ikan.rotation.z = kecepatan > 0 ? -Math.PI / 2 : Math.PI / 2;
      ikan.position.set(0, 0, 0.55 + i * 0.22);
      pivotIkan.add(ikan);
      daftarIkan.push({ pivot: pivotIkan, kecepatan });
    }

    catatInteraktif(air, namaKolam, 'Kolam ikan dengan air transparan dan ikan berenang melingkar (Rotation).', [
      'Objek 3D #12', 'Kolam Ikan', 'Rotation'
    ]);
  }

  buatKolamIkan(-10.1, 17.0, 'Kolam Ikan Kiri');
  buatKolamIkan(-3.9, 17.0, 'Kolam Ikan Kanan');

  // =========================================================================
  // 6. AREA BAKAR SAMPAH (SCALING API & TRANSLATION ASAP) + WARGA
  // =========================================================================
  const areaBakar = new THREE.Group();
  areaBakar.position.set(-5.6, 0.06, 21.5);
  isiKawasan.add(areaBakar);

  const gundukan = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.65, 1),
    new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.95 })
  );
  gundukan.scale.set(1.3, 0.55, 1.1);
  gundukan.position.y = 0.22;
  gundukan.castShadow = true;
  areaBakar.add(gundukan);

  const apiMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.65, 10),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  apiMesh.position.y = 0.58;
  areaBakar.add(apiMesh);

  const cahayaApi = new THREE.PointLight(0xf97316, 2.5, 8, 1);
  cahayaApi.position.y = 0.85;
  areaBakar.add(cahayaApi);

  const daftarAsap = [];
  const matAsap = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.45 });
  for (let s = 0; s < 5; s++) {
    const asap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + s * 0.025, 0), matAsap);
    asap.position.set(((s % 3) - 1) * 0.06, 0.85 + s * 0.35, 0);
    areaBakar.add(asap);
    daftarAsap.push({ mesh: asap, offset: s * 0.55 });
  }

  // Figur warga sederhana memegang tongkat
  const warga = new THREE.Group();
  warga.position.set(-1.05, 0, 0.25);
  warga.rotation.y = Math.PI / 2.3;
  areaBakar.add(warga);

  const matCelana = new THREE.MeshStandardMaterial({ color: 0x1e3a8a });
  const matBaju = new THREE.MeshStandardMaterial({ color: 0xef4444 });

  const kakiKiri = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.78, 8), matCelana);
  kakiKiri.position.set(-0.11, 0.39, 0);
  const kakiKanan = kakiKiri.clone();
  kakiKanan.position.x = 0.11;

  const badan = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.24), matBaju);
  badan.position.y = 1.05;
  badan.castShadow = true;

  const kepala = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), matKulit);
  kepala.position.y = 1.52;
  kepala.castShadow = true;

  const tongkat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 1.15, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f })
  );
  tongkat.position.set(0.24, 0.88, 0.55);
  tongkat.rotation.x = Math.PI / 3.2;
  warga.add(kakiKiri, kakiKanan, badan, kepala, tongkat);

  // --- Warga #2: Animasi Jalan Mencari Sampah & Menaruh Sampahnya ke Api ---
  const matKardusSampah = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
  const matKertasSampah = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
  const matDaunKering = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.9 });
  const matBotolSampah = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, roughness: 0.2 });

  function buatTumpukanSampahKecil() {
    const tumpuk = new THREE.Group();
    const kardus = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.085, 0.13), matKardusSampah);
    kardus.position.set(-0.03, 0.045, 0);
    kardus.rotation.y = 0.35;
    kardus.castShadow = true;

    const kertas = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), matKertasSampah);
    kertas.position.set(0.07, 0.055, 0.04);

    const daunKering = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06, 0), matDaunKering);
    daunKering.position.set(0.03, 0.045, -0.06);

    const botol = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.12, 8), matBotolSampah);
    botol.rotation.z = Math.PI / 2.1;
    botol.position.set(-0.02, 0.035, 0.08);

    tumpuk.add(kardus, kertas, daunKering, botol);
    return tumpuk;
  }

  // 3 Titik sampah berserakan di rumput sekitar area bakar
  const daftarTitikSampah = [
    { x: 2.35, z: -1.35 },
    { x: 3.15, z: 0.95 },
    { x: 0.95, z: 2.35 }
  ].map((pt, idx) => {
    const grup = buatTumpukanSampahKecil();
    grup.position.set(pt.x, 0, pt.z);
    grup.rotation.y = idx * 1.7;
    areaBakar.add(grup);
    return { x: pt.x, z: pt.z, grup };
  });

  const wargaPencari = new THREE.Group();
  wargaPencari.position.set(1.08, 0, 0.18);
  areaBakar.add(wargaPencari);

  const matBajuPencari = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.75 });
  const matCelanaPencari = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const matSepatuPencari = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

  const pinggulPencari = new THREE.Group();
  pinggulPencari.position.set(0, 0.78, 0);
  wargaPencari.add(pinggulPencari);

  const meshPinggulPencari = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.13, 0.22), matCelanaPencari);
  pinggulPencari.add(meshPinggulPencari);

  function buatKakiJalan(offsetX) {
    const pivotKaki = new THREE.Group();
    pivotKaki.position.set(offsetX, 0, 0);
    const tungkai = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.058, 0.74, 10), matCelanaPencari);
    tungkai.position.y = -0.37;
    tungkai.castShadow = true;
    const sepatu = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.045, 0.20), matSepatuPencari);
    sepatu.position.set(0, -0.755, 0.03);
    pivotKaki.add(tungkai, sepatu);
    pinggulPencari.add(pivotKaki);
    return pivotKaki;
  }

  const pivotKakiKiri = buatKakiJalan(0.105);
  const pivotKakiKanan = buatKakiJalan(-0.105);

  const pivotBadanPencari = new THREE.Group();
  pivotBadanPencari.position.set(0, 0.04, 0);
  pinggulPencari.add(pivotBadanPencari);

  const badanPencari = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.50, 0.22), matBajuPencari);
  badanPencari.position.set(0, 0.25, 0);
  badanPencari.castShadow = true;
  pivotBadanPencari.add(badanPencari);

  const kepalaPencariGroup = new THREE.Group();
  kepalaPencariGroup.position.set(0, 0.56, 0);
  pivotBadanPencari.add(kepalaPencariGroup);

  const kepalaPencari = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 12), matKulit);
  kepalaPencari.position.y = 0.05;
  kepalaPencari.castShadow = true;
  const rambutPencari = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    matRambut
  );
  rambutPencari.position.set(0, 0.06, -0.01);
  rambutPencari.rotation.x = -0.20;
  kepalaPencariGroup.add(kepalaPencari, rambutPencari);

  function buatLenganJalan(offsetX) {
    const pivotLengan = new THREE.Group();
    pivotLengan.position.set(offsetX, 0.45, 0);
    const lengan = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.48, 10), matKulit);
    lengan.position.y = -0.24;
    lengan.castShadow = true;
    const lenganBaju = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.054, 0.18, 10), matBajuPencari);
    lenganBaju.position.y = -0.08;
    const tangan = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), matKulit);
    tangan.position.y = -0.49;
    pivotLengan.add(lengan, lenganBaju, tangan);
    pivotBadanPencari.add(pivotLengan);
    return pivotLengan;
  }

  const pivotLenganKiri = buatLenganJalan(0.225);
  const pivotLenganKanan = buatLenganJalan(-0.225);

  // Sampah yang sedang dibawa di tangan & sampah yang dilempar masuk ke api
  const sampahDiTangan = buatTumpukanSampahKecil();
  sampahDiTangan.position.set(0, 0.12, 0.36);
  sampahDiTangan.visible = false;
  pivotBadanPencari.add(sampahDiTangan);

  const sampahTerlempar = buatTumpukanSampahKecil();
  sampahTerlempar.visible = false;
  areaBakar.add(sampahTerlempar);

  catatInteraktif(
    badanPencari,
    'Warga Pencari & Pembakar Sampah',
    'Warga berjalan berkeliling mencari tumpukan sampah di halaman, membungkuk memungut sampah, lalu membawanya dan menaruhnya ke dalam kobaran api.',
    ['Animasi Jalan', 'Translation & Rotation', 'Bakar Sampah']
  );

  catatInteraktif(
    gundukan,
    'Area Bakar Sampah & 2 Warga',
    'Animasi Scaling pada nyala api berkedip, Translation + Scaling kepulan asap, serta warga yang berjalan mencari sampah dan menaruhnya ke api.',
    ['Objek 3D #13', 'Scaling & Translation', '2 Warga']
  );

  const pencariSampah = {
    grup: wargaPencari,
    pinggul: pinggulPencari,
    pivotBadan: pivotBadanPencari,
    kepalaGroup: kepalaPencariGroup,
    pivotKakiKiri,
    pivotKakiKanan,
    pivotLenganKiri,
    pivotLenganKanan,
    sampahDiTangan,
    sampahTerlempar,
    daftarTitikSampah,
    posApi: { x: 1.08, z: 0.18 }
  };

  // =========================================================================
  // 7. 5 EKOR AYAM KAMPUNG KELILING ACAK MENCARI MAKAN DI DEPAN DEKAT KOLAM
  // =========================================================================
  const daftarAyam = [];
  const matKakiAyam = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });
  const matParuhAyam = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const matJenggerAyam = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const matMataAyam = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  function titikAmanAyam(x, z) {
    if (x < -11.6 || x > 7.1 || z < 14.0 || z > 22.2) return false;
    // Hindari Kolam Ikan Kiri (-10.1, 17.0) + margin
    if (x > -12.45 && x < -7.75 && z > 14.85 && z < 19.15) return false;
    // Hindari Kolam Ikan Kanan (-3.9, 17.0) + margin
    if (x > -6.25 && x < -1.55 && z > 14.85 && z < 19.15) return false;
    // Hindari Area Bakar Sampah & jalur warga
    if (x > -7.35 && x < -1.85 && z > 19.45 && z < 24.5) return false;
    // Hindari WC Vertikal (2.8, 20.0) + margin
    if (x > 0.72 && x < 4.88 && z > 17.02 && z < 22.98) return false;
    // Hindari tiang lampu jalan
    if (Math.hypot(x + 5.4, z - 13.85) < 0.45) return false;
    if (Math.hypot(x - 6.2, z - 13.85) < 0.45) return false;
    return true;
  }

  function pilihTujuanAcakAyam(ax, az, posAwal) {
    for (let coba = 0; coba < 28; coba++) {
      const sudut = Math.random() * Math.PI * 2;
      const jarak = 1.2 + Math.random() * 3.4;
      const tx = ax + Math.cos(sudut) * jarak;
      const tz = az + Math.sin(sudut) * jarak;
      if (!titikAmanAyam(tx, tz)) continue;

      let jalurAman = true;
      for (let step = 1; step <= 8; step++) {
        const p = step / 8;
        if (!titikAmanAyam(ax + (tx - ax) * p, az + (tz - az) * p)) {
          jalurAman = false;
          break;
        }
      }
      if (jalurAman) return { x: tx, z: tz };
    }
    return { x: posAwal.x, z: posAwal.z };
  }

  const konfigAyam = [
    {
      nama: 'Ayam Jago Hitam-Merah (#1)',
      x: -8.5, z: 14.4,
      warnaBadan: 0xb91c1c, warnaSayap: 0x1e293b, warnaEkor: 0x0f172a,
      jago: true, kecepatan: 0.86
    },
    {
      nama: 'Ayam Kampung Putih (#2)',
      x: -7.0, z: 16.8,
      warnaBadan: 0xf8fafc, warnaSayap: 0xe2e8f0, warnaEkor: 0xf1f5f9,
      jago: false, kecepatan: 0.76
    },
    {
      nama: 'Ayam Betina Cokelat Emas (#3)',
      x: -3.8, z: 14.45,
      warnaBadan: 0xd97706, warnaSayap: 0x92400e, warnaEkor: 0x78350f,
      jago: false, kecepatan: 0.80
    },
    {
      nama: 'Ayam Blorok Abu-Putih (#4)',
      x: -0.4, z: 16.4,
      warnaBadan: 0x64748b, warnaSayap: 0xcbd5e1, warnaEkor: 0x334155,
      jago: false, kecepatan: 0.74
    },
    {
      nama: 'Ayam Jago Muda Merah Bata (#5)',
      x: 4.1, z: 15.5,
      warnaBadan: 0xea580c, warnaSayap: 0x7c2d12, warnaEkor: 0x111827,
      jago: true, kecepatan: 0.90
    }
  ];

  konfigAyam.forEach((cfg, idx) => {
    const grupAyam = new THREE.Group();
    grupAyam.position.set(cfg.x, 0, cfg.z);
    grupAyam.rotation.y = (idx * 1.35) % (Math.PI * 2);
    isiKawasan.add(grupAyam);

    const matBadanAyam = new THREE.MeshStandardMaterial({ color: cfg.warnaBadan, roughness: 0.78 });
    const matSayapAyam = new THREE.MeshStandardMaterial({ color: cfg.warnaSayap, roughness: 0.8 });
    const matEkorAyam = new THREE.MeshStandardMaterial({ color: cfg.warnaEkor, roughness: 0.82 });

    function buatKakiAyam(sisiX) {
      const pivotKaki = new THREE.Group();
      pivotKaki.position.set(sisiX, 0.14, 0);
      const betis = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.010, 0.13, 7), matKakiAyam);
      betis.position.y = -0.065;
      const cakar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.012, 0.065), matKakiAyam);
      cakar.position.set(0, -0.132, 0.015);
      pivotKaki.add(betis, cakar);
      grupAyam.add(pivotKaki);
      return pivotKaki;
    }

    const kakiKiriAyam = buatKakiAyam(0.044);
    const kakiKananAyam = buatKakiAyam(-0.044);

    const pivotBadanAyam = new THREE.Group();
    pivotBadanAyam.position.set(0, 0.18, 0);
    grupAyam.add(pivotBadanAyam);

    const bodiAyam = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), matBadanAyam);
    bodiAyam.scale.set(0.86, 0.92, 1.24);
    bodiAyam.position.set(0, 0.04, 0);
    bodiAyam.castShadow = true;

    const dadaAyam = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), matBadanAyam);
    dadaAyam.position.set(0, 0.085, 0.085);
    pivotBadanAyam.add(bodiAyam, dadaAyam);

    // Sayap kiri & kanan (bisa mengepak)
    const sayapKiriPivot = new THREE.Group();
    sayapKiriPivot.position.set(0.095, 0.075, 0);
    const meshSayapKiri = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, 0.16), matSayapAyam);
    meshSayapKiri.position.set(0.012, -0.038, -0.01);
    sayapKiriPivot.add(meshSayapKiri);

    const sayapKananPivot = new THREE.Group();
    sayapKananPivot.position.set(-0.095, 0.075, 0);
    const meshSayapKanan = meshSayapKiri.clone();
    meshSayapKanan.scale.x = -1; // Reflection sayap kanan
    meshSayapKanan.position.x = -0.012;
    sayapKananPivot.add(meshSayapKanan);
    pivotBadanAyam.add(sayapKiriPivot, sayapKananPivot);

    // Ekor ayam (lebih melengkung tinggi untuk ayam jago)
    const ekorPivot = new THREE.Group();
    ekorPivot.position.set(0, 0.085, -0.13);
    const buluEkor1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.046, cfg.jago ? 0.19 : 0.13, 7),
      matEkorAyam
    );
    buluEkor1.position.set(0, 0.05, -0.04);
    buluEkor1.rotation.x = -0.78;
    ekorPivot.add(buluEkor1);
    if (cfg.jago) {
      const buluEkor2 = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 7), matEkorAyam);
      buluEkor2.position.set(0, 0.02, -0.06);
      buluEkor2.rotation.x = -1.12;
      ekorPivot.add(buluEkor2);
    }
    pivotBadanAyam.add(ekorPivot);

    // Leher, Kepala, Paruh, Mata & Jengger Merah
    const kepalaAyamGroup = new THREE.Group();
    kepalaAyamGroup.position.set(0, 0.12, 0.11);
    pivotBadanAyam.add(kepalaAyamGroup);

    const bolaKepalaAyam = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), matBadanAyam);
    bolaKepalaAyam.position.set(0, 0.055, 0.02);
    bolaKepalaAyam.castShadow = true;

    const paruh = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.062, 8), matParuhAyam);
    paruh.rotation.x = Math.PI / 2;
    paruh.position.set(0, 0.050, 0.092);

    const tinggiJengger = cfg.jago ? 0.048 : 0.030;
    const jengger = new THREE.Mesh(new THREE.BoxGeometry(0.016, tinggiJengger, 0.066), matJenggerAyam);
    jengger.position.set(0, 0.112, 0.022);

    const pial = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), matJenggerAyam);
    pial.position.set(0, 0.020, 0.062);

    [-0.046, 0.046].forEach((mx) => {
      const mata = new THREE.Mesh(new THREE.SphereGeometry(0.010, 6, 6), matMataAyam);
      mata.position.set(mx, 0.064, 0.042);
      kepalaAyamGroup.add(mata);
    });
    kepalaAyamGroup.add(bolaKepalaAyam, paruh, jengger, pial);

    catatInteraktif(
      bodiAyam,
      cfg.nama,
      'Ayam kampung yang berkeliaran secara acak di halaman depan dekat kolam ikan sambil mematuk-matuk rumput mencari makan (Translation, Rotation & Reflection sayap).',
      ['Ayam Kampung', 'Keliling Cari Makan', 'Translation & Rotation']
    );

    const posAwal = { x: cfg.x, z: cfg.z };
    const tujuanAwal = pilihTujuanAcakAyam(cfg.x, cfg.z, posAwal);
    daftarAyam.push({
      grup: grupAyam,
      pivotBadan: pivotBadanAyam,
      kepalaGroup: kepalaAyamGroup,
      kakiKiri: kakiKiriAyam,
      kakiKanan: kakiKananAyam,
      sayapKiri: sayapKiriPivot,
      sayapKanan: sayapKananPivot,
      ekor: ekorPivot,
      posAwal,
      tujuan: tujuanAwal,
      mode: idx % 2 === 0 ? 'jalan' : 'patuk',
      sisaWaktuPatuk: 0.8 + idx * 0.45,
      kecepatan: cfg.kecepatan,
      fase: idx * 1.4,
      pilihTujuanBaru(cx, cz) {
        return pilihTujuanAcakAyam(cx, cz, posAwal);
      }
    });
  });

  return {
    grupMotor,
    daftarRoda,
    daftarJemuran,
    daftarPerokok,
    daftarIkan,
    apiMesh,
    daftarAsap,
    pencariSampah,
    daftarAyam
  };
}
