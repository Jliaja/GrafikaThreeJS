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
  // 3. MEJA BAMBU & TALI JEMURAN BERAYUN
  // =========================================================================
  const mejaBambu = new THREE.Group();
  mejaBambu.position.set(-3.0, 0.14, 8.35);
  isiKawasan.add(mejaBambu);

  const matBambu = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
  const matBambuGelap = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });

  [
    [-1.12, -0.52], [0, -0.52], [1.12, -0.52],
    [-1.12, 0.52],  [0, 0.52],  [1.12, 0.52]
  ].forEach(([kx, kz]) => {
    const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.60, 10), matBambuGelap);
    kaki.position.set(kx, 0.30, kz);
    kaki.castShadow = true;
    mejaBambu.add(kaki);
  });

  let bilahTengah = null;
  for (let i = 0; i < 15; i++) {
    const bilah = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 2.45, 10),
      i % 2 === 0 ? matBambu : matBambuGelap
    );
    bilah.rotation.z = Math.PI / 2;
    bilah.position.set(0, 0.575, -0.57 + i * 0.08);
    bilah.castShadow = true;
    mejaBambu.add(bilah);
    if (i === 7) bilahTengah = bilah;
  }
  catatInteraktif(bilahTengah, 'Meja Nongkrong Bambu', 'Meja bambu lebar di teras depan Rumah #1 untuk bersantai penghuni kontrakan.', [
    'Objek 3D #10', 'CylinderGeometry'
  ]);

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
  const matKulit = new THREE.MeshStandardMaterial({ color: 0xfdba74 });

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

  catatInteraktif(
    gundukan,
    'Area Bakar Sampah & Warga',
    'Animasi Scaling pada nyala api berkedip dan animasi Translation + Scaling pada kepulan asap yang naik.',
    ['Objek 3D #13', 'Scaling & Translation']
  );

  return { grupMotor, daftarRoda, daftarJemuran, daftarIkan, apiMesh, daftarAsap };
}
