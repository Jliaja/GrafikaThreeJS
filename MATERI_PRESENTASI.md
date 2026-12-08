# Materi Presentasi & Bedah Kode Proyek 3D Kawasan Kontrakan Jogja

Dokumen ini disusun khusus dari kode aktual proyek di folder `GrafikaThreeJS` agar seluruh anggota kelompok (**3 orang**) memahami cara kerja program, siap menjelaskan saat presentasi **maksimal 15 menit**, dan siap menjawab pertanyaan acak dari dosen pada sesi **tanya jawab 5 menit**.

---

## 1. Checklist Pemenuhan Ketentuan Teknis Dosen

| No | Ketentuan Teknis Project | Implementasi di Proyek Kita | File & Baris |
|---|---|---|---|
| 1 | Library utama **Three.js** | Three.js `r170` (ES Modules via `importmap`) | `simulasi_3d_kontrakan_jogja.html` (baris 8–15) |
| 2 | Semua objek 3D dibuat **programmatic** (kode program) | 100% memakai `BoxGeometry`, `CylinderGeometry`, `SphereGeometry`, `ConeGeometry`, `DodecahedronGeometry`, `PlaneGeometry`, `RingGeometry` | `js/bangunan.js`, `js/lingkungan.js`, `js/scene.js` |
| 3 | Minimal **5 objek 3D** saling mendukung tema | Terpenuhi **13 kelompok objek 3D** bertema kawasan kontrakan Jogja (3 rumah, WC, dapur, kamar, kipas, 5 motor, kanopi, pohon, meja bambu, jemuran, 2 kolam ikan, jalan + lampu, bakar sampah) | `js/bangunan.js` (baris 230–513), `js/lingkungan.js` (baris 15–351) |
| 4 | Menerapkan **Transformasi Geometri** (minimal 3; kita terapkan **5 jenis lengkap**) | Translation, Rotation, Scaling, **Shearing**, dan **Reflection** | Detail lengkap pada Bagian 4 di bawah |
| 5 | **Pencahayaan & Material** bervariasi | `AmbientLight`, `DirectionalLight` (shadow map `2048×2048`), `PointLight`; material `MeshStandardMaterial`, `MeshPhongMaterial`, `MeshBasicMaterial`, plus tekstur prosedural `<canvas>` (`CanvasTexture`) | `js/scene.js` (baris 57–104), `js/bangunan.js` (baris 14–132) |
| 6 | **Kamera Perspektif** & kontrol interaksi | `PerspectiveCamera(45, ...)` + `OrbitControls` (putar, zoom, geser) + 4 sudut preset (**Depan**, **Kanan**, **Kiri**, **Atas**) | `js/scene.js` (baris 16–36, 106–139) |
| 7 | Minimal **1 fitur interaktif** | Klik objek/pintu (`Raycaster`) memunculkan info + koordinat & mengayunkan pintu, tombol Siang/Malam, mode atap 3 tahap, toggle pintu & animasi, 3 slider transformasi | `js/main.js` (baris 109–250) |
| 8 | Tampilan rapi & mudah digunakan | Panel kontrol kaca (*glassmorphism*) yang bisa dilipat, kartu info yang bisa ditutup, responsif di layar kecil/besar | `simulasi_3d_kontrakan_jogja.html`, `css/style.css` |

---

## 2. Alur & Pembagian Waktu Presentasi (Total 15 Menit)

| Waktu | Tahap Presentasi | Pembicara | Poin yang Disampaikan |
|---|---|---|---|
| **00:00 – 03:00** *(3 menit)* | **Latar Belakang, Ide & Perancangan** | **Anggota 1** | Mengapa memilih tema Kawasan Kontrakan Jogja, masalah denah 2D vs simulasi 3D, arsitektur 4 modul JS (`scene.js`, `bangunan.js`, `lingkungan.js`, `main.js`). |
| **03:00 – 06:00** *(3 menit)* | **Implementasi Scene, Kamera & Pencahayaan** | **Anggota 1** | Penjelasan `js/scene.js`: `PerspectiveCamera`, `OrbitControls`, wadah terpusat `kawasanGroup`, 3 jenis cahaya, mode Siang/Malam, dan 4 sudut preset kamera. |
| **06:00 – 09:00** *(3 menit)* | **Implementasi 3 Bangunan, Material & Transformasi Bangunan** | **Anggota 2** | Penjelasan `js/bangunan.js`: 3 rumah + WC, tekstur kanvas prosedural, `MeshStandardMaterial` vs `MeshPhongMaterial`, pintu **Rotation** 90°, **Reflection** (`scale.x = -1`), dan kanopi **Shearing** (`Matrix4`). |
| **09:00 – 12:00** *(3 menit)* | **Implementasi Lingkungan, Animasi & Demo Interaktif** | **Anggota 3** | Penjelasan `js/lingkungan.js` + demo langsung aplikasi (`js/main.js`): 5 motor (**Translation**), 2 kolam ikan (**Rotation**), pohon, jemuran, bakar sampah (**Scaling** api & **Translation** asap), serta demo klik objek (**Raycasting**) dan slider. |
| **12:00 – 15:00** *(3 menit)* | **Kesimpulan & Penutup** | **Anggota 1 / Bersama** | Ringkasan pencapaian seluruh ketentuan, keterbatasan/pengembangan ke depan, lalu buka sesi **Tanya Jawab 5 Menit**. |

---

## 3. Bedah Kode Program per Anggota (Lengkap dengan Nomor Baris)

### Bagian Anggota 1 — `js/scene.js` (154 Baris)
**Tugas utama:** Menyiapkan ruang 3D, kamera perspektif, kontrol mouse, pencahayaan, dan perpindahan sudut kamera.

1. **Inisialisasi Scene & Kabut (`baris 11–14`)**
   - `new THREE.Scene()` membuat kanvas dunia 3D.
   - `scene.background = new THREE.Color(0x87ceeb)` memberi warna langit biru siang.
   - `scene.fog = new THREE.FogExp2(0x87ceeb, 0.0045)` memberi efek kabut tipis di kejauhan agar objek terlihat lebih realistis.
2. **Kamera Perspektif (`baris 16–18`)**
   ```js
   const camera = new THREE.PerspectiveCamera(45, lebar / tinggi, 0.1, 250);
   camera.position.set(16, 18, 26);
   ```
   - `45`: sudut pandang (*Field of View* 45°).
   - `lebar / tinggi`: rasio aspek agar gambar tidak gepeng.
   - `0.1` dan `250`: batas jarak pandang terdekat (*near*) dan terjauh (*far*).
3. **Renderer & Bayangan (`baris 20–27`)**
   - `renderer.shadowMap.enabled = true` dan `THREE.PCFSoftShadowMap` mengaktifkan bayangan lembut.
   - `renderer.outputColorSpace = THREE.SRGBColorSpace` memastikan warna tampil akurat sesuai sRGB.
4. **OrbitControls (`baris 29–36`)**
   - Memungkinkan user memutar kamera (drag kiri), zoom (scroll), dan menggeser/pan (drag kanan).
   - `enableDamping = true` membuat gerakan kamera halus (ada inersia).
   - `maxPolarAngle = Math.PI / 2 - 0.03` mencegah kamera tembus ke bawah tanah.
5. **Trik Wadah Kawasan Terpusat (`baris 38–45`)**
   ```js
   const kawasanGroup = new THREE.Group();
   scene.add(kawasanGroup);

   const isiKawasan = new THREE.Group();
   isiKawasan.position.set(-4.5, 0, -9.0);
   kawasanGroup.add(isiKawasan);
   ```
   - **Cara menjelaskan ke dosen:** *"Bangunan kontrakan aslinya memanjang ke kanan dan ke depan sekitar koordinat `(4.5, 0, 9.0)`. Supaya saat diputar dan diskalakan dengan slider porosnya tetap di tengah layar, seluruh objek dimasukkan ke `isiKawasan` yang digeser `(-4.5, 0, -9.0)` di dalam `kawasanGroup` pada titik `(0, 0, 0)`."*
6. **Pencahayaan 3 Jenis & Mode Siang/Malam (`baris 57–104`)**
   - `AmbientLight(0xffffff, 0.65)`: cahaya dasar merata ke semua sisi agar bayangan tidak hitam pekat.
   - `DirectionalLight(0xfffbeb, 1.8)`: cahaya matahari sejajar yang menghasilkan bayangan (`castShadow = true`, resolusi `2048×2048`).
   - `PointLight` via `tambahLampuTitik(x, y, z, warna, jarak)`: lampu ruangan dan lampu jalan dengan `decay = 1` agar sebaran cahaya merata.
   - `setModeMalam(aktif)`: mengubah warna langit/kabut jadi biru gelap `0x0b1120`, meredupkan matahari (`1.8 -> 0.2`), dan menaikkan intensitas lampu ruangan/jalan (`0.7 -> 3.6`).
7. **4 Preset Sudut Kamera Perspektif (`baris 106–139`)**
   - Tersedia sudut `depan (16, 18, 26)`, `kanan (28, 12, 2)`, `kiri (-28, 12, 2)`, dan `atas (0, 36, 0.1)`.
   - `updateKamera()` memakai interpolasi linear `camera.position.lerp(targetAnimPos, 0.1)` tiap frame agar perpindahan sudut kamera mulus. Jika user menggerakkan mouse (`controls` event `'start'`), animasi preset langsung berhenti.

---

### Bagian Anggota 2 — `js/bangunan.js` (532 Baris)
**Tugas utama:** Membangun 3 bangunan rumah + WC, membuat tekstur prosedural kanvas, material, pintu interaktif, atap pelana, dan kanopi *Shearing*.

1. **Tekstur Prosedural Kanvas (`baris 14–63`)**
   - `buatTeksturKeramik()` dan `buatTeksturGenteng()` menggambar pola kotak keramik dan baris genteng pada elemen `<canvas>` 2D, lalu dikonversi menjadi `THREE.CanvasTexture` dengan `RepeatWrapping`.
   - **Poin penting saat ditanya dosen:** Proyek tidak memakai file `.jpg`/`.png` eksternal sama sekali; semua tekstur dibuat murni lewat kode JavaScript.
2. **Variasi Material (`baris 86–132`)**
   - `MeshStandardMaterial`: untuk dinding (`roughness: 0.78`), pintu merah (`metalness: 0.08`), lantai keramik, kaca transparan (`transparent: true, opacity: 0.5`), dan atap.
   - `MeshPhongMaterial`: untuk `matKeramikKloset` (`shininess: 90`) dan `matLantaiWC` (`shininess: 65`) agar memberi kilap spekular khas keramik kamar mandi.
3. **Konstruksi Dinding & Jendela (`baris 135–167`)**
   - `buatDinding()` membuat `BoxGeometry` dan memasukkannya ke `daftarInteraktif` **tanpa** `userData.info`. Tujuannya agar dinding menjadi penghalang (*occluder*) saat diklik, sehingga klik tidak menembus tembok ke ruangan di belakangnya.
   - `buatJendela()` membuat bingkai kiri lalu menduplikasi bingkai kanan dengan **Reflection**: `kusenKanan.scale.x = -1` (baris 159).
4. **Sistem Pintu Engsel & Reflection (`baris 169–201`)**
   - Setiap pintu memakai grup `pivot` yang diletakkan tepat di titik engsel. Daun pintu digeser setengah lebar (`lebar / 2`) agar saat `pivot.rotation.y` berubah, daun berayun dari engsel bukan dari tengah pintu.
   - Gerbang utama kanan memakai `cermin: true` → `daun.scale.x = -1` (**Reflection**), dengan posisi gagang pintu dikalikan `-1` agar gagang tetap berada di sisi kunci, bukan pindah ke engsel (baris 179–192).
5. **Atap Pelana & Mode Transparansi (`baris 203–227, 515–529`)**
   - Kemiringan atap dihitung dengan trigonometri `Math.hypot(setengah, puncak)` dan `Math.atan2(puncak, setengah)`.
   - `ubahModeAtap(mode)` mengubah 3 status atap: `0 = Sembunyi` (`visible = false`), `1 = Transparan` (`opacity = 0.42`), `2 = Solid` (`opacity = 1.0`).
6. **3 Bangunan + WC & Kanopi Asbes Shearing (`baris 230–514`)**
   - **Rumah #1 (`10×14m`)**: 3 kamar tidur (kasur jumbo + 4 bantal dengan 2 bantal kanan `scale.x = -1`), dapur (meja granit, wastafel, kompor, LPG), WC (bak air & kloset), ruang kumpul (karpet & `balingKipas` yang berputar), serta area parkir.
   - **Rumah #2 (`10×14m`)**: di sebelah kanan Rumah #1 (`X = +10.3`), 2 kamar tidur, sofa L, TV, meja makan, dan atap abu-abu.
   - **Rumah #3 (`6.4×5.6m`)** & **WC Vertikal (`3.2×5.0m`)**: di seberang jalan depan Rumah #2.
   - **Kanopi Asbes Menyambung — Transformasi Shearing (`baris 494–503`)**:
     ```js
     const geoKanopi = new THREE.BoxGeometry(20.6, 0.06, 3.55);
     const kShear = -0.15;
     const matriksShear = new THREE.Matrix4().set(
       1, 0, 0,      0,
       0, 1, kShear, 0,
       0, 0, 1,      0,
       0, 0, 0,      1
     );
     geoKanopi.applyMatrix4(matriksShear);
     ```
     - Rumus matriks ini menggeser koordinat vertikal $y' = y - 0{,}15 \cdot z$, sehingga bagian depan kanopi ($+z$) otomatis miring turun mengikuti rangka besi penopangnya tanpa memutar objek.

---

### Bagian Anggota 3 — `js/lingkungan.js` (354 Baris)
**Tugas utama:** Membangun objek pendukung di luar/halaman rumah serta menyiapkan objek yang dianimasikan.

1. **5 Unit Motor Matic (`baris 15–73`)**
   - Ditempatkan dalam `grupMotor` secara horizontal pada `X = 1.70` hingga `4.50` (`Z = 3.65`).
   - Roda depan & belakang dimasukkan ke `daftarRoda` untuk animasi **Rotation**.
   - Spion kanan dicerminkan dengan `spionKanan.scale.x = -1` (**Reflection**, baris 63).
   - `grupMotor` dikembalikan ke `main.js` agar posisinya bisa digeser maju/mundur lewat slider **Translation (Z)**.
2. **Halaman Samping & Pohon Rindang (`baris 78–123`)**
   - Terdiri dari rumput samping, pagar tembok, batang pohon `CylinderGeometry`, dan 4 gugus daun `DodecahedronGeometry`.
3. **Kursi Bangku Bambu, 2 Orang Merokok Sambil Scroll HP & Tali Jemuran (`js/lingkungan.js`)**
   - Kursi bangku bambu dirakit dari 6 kaki silinder, 15 bilah bambu horizontal, sandaran bambu belakang, serta asbak dan 2 gelas kopi di tengahnya.
   - Di atas bangku duduk **2 penghuni kontrakan** (`buatOrangDudukMerokok`): satu lengan memegang smartphone menyala dengan animasi **scroll HP** (`sikuHP.rotation.x` & `kartuFeed.position.y`), sementara lengan lainnya memegang rokok berbara merah yang bergerak mendekat ke mulut (**Rotation**), bara menyala (**Scaling**), dan mengeluarkan kepulan asap rokok (**Translation** naik + **Scaling** mengembang).
   - 4 helai baju digantung pada grup `pivot` di atas tali (`daftarJemuran`) agar bisa berayun bolak-balik pada sumbu X (**Rotation**).
4. **Jalan Akses & 2 Lampu Jalan (`baris 191–215`)**
   - Jalan abu-abu sepanjang `30m` di `Z = 12.15` beserta 2 tiang lampu jalan + `tambahLampuTitik(...)` yang otomatis terang saat Mode Malam.
5. **2 Kolam Ikan Depan (`baris 220–277`)**
   - Dinding kolam, air biru transparan (`opacity: 0.68`), dan 4 ekor ikan (`ConeGeometry`) per kolam.
   - Setiap ikan dipasang pada `pivotIkan` di tengah kolam dengan jarak jari-jari berbeda. Saat `pivotIkan.rotation.y` diputar, ikan berenang melingkar (**Rotation**).
6. **Area Bakar Sampah & Warga (`baris 282–351`)**
   - Gundukan sampah (`DodecahedronGeometry`), nyala api kerucut (`apiMesh`) yang berkedip dengan **Scaling**, 5 gumpal asap (`daftarAsap`) yang bergerak naik (**Translation**) sambil membesar (**Scaling**), `PointLight` api oranye, dan figur warga dari kombinasi silinder, kotak, serta bola.

---

### Bagian Bersama (Demo & Interaksi) — `js/main.js` (337 Baris)
1. **Perakitan 3 Modul (`baris 9–45`)**: memanggil `buatSceneDasar()`, `buatSemuaBangunan()`, dan `buatLingkungan()`.
2. **3 Slider Transformasi Geometri (`baris 156–188`)**:
   - Rotasi Kawasan: `kawasanGroup.rotation.y = THREE.MathUtils.degToRad(derajat)`
   - Skala Kawasan: `kawasanGroup.scale.setScalar(skala)`
   - Translasi 5 Motor: `lingkungan.grupMotor.position.z = geserZ`
3. **Raycaster Klik Interaktif (`baris 190–250`)**:
   - Memastikan user mengklik (jarak geser pointer `<= 5px`, bukan drag kamera).
   - Mengubah posisi klik layar ke koordinat *Normalized Device Coordinates* (`[-1, 1]`).
   - Menembakkan sinar `raycaster.setFromCamera(mouseNDC, camera)` ke `daftarInteraktif`.
   - Mengabaikan atap saat mode atap transparan/sembunyi (`if (hit.object.userData.adalahAtap && modeAtap !== 2) continue`).
   - Menampilkan info ke kartu kanan atas, menaruh cincin penanda `selectMarker` di titik klik, dan membuka/menutup pintu jika objek punya `userData.pintu`.
4. **Animation Loop Berbasis Delta Time (`baris 263–326`)**:
   - Menggunakan `delta = Math.min(clock.getDelta(), 0.05)` agar kecepatan animasi konsisten di semua monitor (60Hz maupun 144Hz).
   - Menjalankan ayunan pintu, putaran kipas, roda motor, ayunan jemuran, renang ikan, kedip api, asap naik, denyut `selectMarker`, serta `controls.update()` + `renderer.render()`.

---

## 4. Ringkasan 5 Jenis Transformasi Geometri

| No | Jenis Transformasi | Cara Kerja / API Three.js | Contoh di Scene | File & Baris |
|---|---|---|---|---|
| 1 | **Translation** | Mengubah posisi `mesh.position.set(x, y, z)` atau `position.z` / `position.y` | Tata letak 3 rumah, geser 5 motor via slider Z, partikel asap naik ke atas | `js/main.js` (173, 310), `js/lingkungan.js` (36) |
| 2 | **Rotation** | Mengubah rotasi `rotation.x / y / z` terhadap poros/pivot | Ayunan semua pintu 90°, putaran kawasan Y, kipas angin, roda motor, ikan berenang, jemuran | `js/main.js` (159, 279–300), `js/bangunan.js` (172) |
| 3 | **Scaling** | Mengubah ukuran `scale.setScalar(s)` atau `scale.set(x, y, z)` | Skala kawasan global via slider, kedip kobaran api unggun, asap membesar, denyut cincin klik | `js/main.js` (166, 305, 312, 319) |
| 4 | **Shearing** | Perkalian matriks 4×4 `Matrix4.set(...)` + `applyMatrix4()` dengan $y' = y + k \cdot z$ | Kemiringan atap kanopi asbes sepanjang 20,6 m (`kShear = -0.15`) | `js/bangunan.js` (494–503) |
| 5 | **Reflection** | Pencerminan sumbu X menggunakan faktor skala negatif `scale.x = -1` | Daun pintu gerbang utama kanan, bingkai jendela kanan, spion kanan 5 motor, dan 2 bantal sisi kanan | `js/bangunan.js` (159, 180, 310), `js/lingkungan.js` (63) |

---

## 5. Skenario Live Demo (Saat Presentasi)

Ikuti urutan klik berikut agar demo berjalan mulus dalam ~3 menit:
1. Buka `simulasi_3d_kontrakan_jogja.html` lewat **VS Code Live Server** (atau `python -m http.server 8000`).
2. **Tunjukkan kontrol mouse**: putar kawasan dengan drag kiri, zoom in/out dengan scroll, geser dengan drag kanan (`OrbitControls`).
3. **Klik 4 tombol sudut kamera**: `Sudut Kanan` → `Sudut Kiri` → `Tampak Atas` (tunjukkan denah dalam ruangan) → kembali ke `Depan (Utama)`.
4. **Klik langsung daun pintu merah** di layar (misal gerbang utama atau pintu kamar) → tunjukkan pintu berayun 90° dan kartu **Info Objek 3D** di kanan atas berubah otomatis.
5. **Klik objek lain**: klik kolam ikan, motor, atau area bakar sampah untuk membuktikan Raycasting bekerja di banyak objek.
6. **Uji tombol kontrol bangunan**: klik `Buka Semua Pintu`, ubah `Atap` (`Transparan` → `Solid Genteng` → `Sembunyi`), lalu klik `Mode: Siang Hari` menjadi `Mode: Malam (Lampu ON)` untuk melihat lampu ruangan dan lampu jalan menyala.
7. **Uji 3 slider Transformasi Geometri**: geser `Rotation Kawasan (Y)`, `Scaling Kawasan`, dan `Translation 5 Motor (Z)`, lalu tekan `Reset`.

---

## 6. Bank Pertanyaan & Jawaban Tanya Jawab Dosen (Sesi 5 Menit)

### Pertanyaan untuk Anggota 1 (`js/scene.js`)
1. **T: Apa bedanya `AmbientLight`, `DirectionalLight`, dan `PointLight` di kode kamu?**
   - **J:** `AmbientLight` memberi cahaya dasar merata ke semua sudut agar bagian yang membelakangi matahari tidak gelap total. `DirectionalLight` memancarkan cahaya sejajar seperti matahari dan menghasilkan bayangan (*shadow*). `PointLight` memancar ke segala arah dari satu titik, kami pakai untuk lampu ruangan dan lampu jalan.
2. **T: Kenapa `PerspectiveCamera` memakai parameter `(45, lebar/tinggi, 0.1, 250)`?**
   - **J:** `45` adalah sudut pandang (*FOV*) yang mendekati pandangan mata normal tanpa distorsi cembung, `lebar/tinggi` menjaga rasio layar agar objek tidak gepeng saat resize, dan `0.1`–`250` adalah batas jarak terdekat dan terjauh yang dirender GPU.
3. **T: Bagaimana cara preset sudut kamera (`Depan`, `Kanan`, `Kiri`, `Atas`) berpindah dengan halus?**
   - **J:** Di fungsi `updateKamera()`, posisi kamera dan target `OrbitControls` digeser bertahap menuju titik tujuan menggunakan `Vector3.lerp(..., 0.1)` pada setiap frame animasi.
4. **T: Kenapa di `scene.js` ada `isiKawasan.position.set(-4.5, 0, -9.0)` di dalam `kawasanGroup`?**
   - **J:** Karena pusat bangunan berada di sekitar `(4.5, 0, 9.0)`. Dengan menggeser `isiKawasan` ke `(-4.5, 0, -9.0)` di dalam `kawasanGroup`, titik pusat kawasan tepat berada di `(0, 0, 0)`, sehingga saat diputar atau diskala posisinya tetap di tengah layar.

### Pertanyaan untuk Anggota 2 (`js/bangunan.js`)
5. **T: Apakah tekstur genteng dan lantai memakai gambar eksternal?**
   - **J:** Tidak Pak. Di `buatTeksturKeramik()` dan `buatTeksturGenteng()`, kami menggambar polanya secara prosedural memakai `<canvas>` HTML5 (`fillRect`, `strokeRect`), lalu diubah menjadi tekstur Three.js lewat `THREE.CanvasTexture`.
6. **T: Apa perbedaan `MeshStandardMaterial` dan `MeshPhongMaterial` yang dipakai di bangunan?**
   - **J:** `MeshStandardMaterial` memakai pendekatan PBR (*roughness* dan *metalness*) untuk dinding, kayu, dan asbes. `MeshPhongMaterial` kami pakai di keramik lantai WC dan kloset (`matKeramikKloset`, `matLantaiWC`) karena memiliki properti `shininess` dan `specular` untuk kilap permukaan keramik.
7. **T: Bagaimana cara kerja animasi pintu agar berayun dari engselnya, bukan memutar di tengah pintu?**
   - **J:** Di `buatPintu()`, kami membuat `THREE.Group()` bernama `pivot` tepat di koordinat engsel, lalu daun pintunya digeser sejauh `lebar / 2` di dalam `pivot`. Jadi ketika `pivot.rotation.y` diputar 90°, daun pintu berayun pada engselnya.
8. **T: Jelaskan transformasi Shearing pada kanopi asbes!**
   - **J:** Kami membentuk matriks 4×4 `THREE.Matrix4().set(...)` dengan nilai `kShear = -0.15` pada baris Y kolom Z, lalu menerapkannya ke geometri kanopi lewat `geoKanopi.applyMatrix4(matriksShear)`. Secara matematis koordinat $y' = y - 0{,}15z$, sehingga kanopi miring ke bawah ke arah depan tanpa dirotasi.
9. **T: Mana contoh transformasi Reflection di bagian bangunan?**
   - **J:** Kami memakai `scale.x = -1` pada daun pintu gerbang utama sebelah kanan (`cermin: true`), bingkai jendela kanan, dan dua bantal di sisi kanan tempat tidur. Untuk pintu cermin, posisi gagangnya dikalikan `-1` agar tetap di sisi kunci.

### Pertanyaan untuk Anggota 3 (`js/lingkungan.js` & Animasi)
10. **T: Bagaimana cara membuat ikan berenang melingkar di dalam kolam?**
    - **J:** Setiap ikan (`ConeGeometry`) diletakkan sedikit menjauh dari pusat kolam (`z = 0.55 + i * 0.22`) di dalam grup `pivotIkan` yang berada di tengah kolam. Saat `pivotIkan.rotation.y` ditambah tiap frame di `main.js`, ikan otomatis berenang mengelilingi kolam.
11. **T: Transformasi apa saja yang ada di area bakar sampah?**
    - **J:** Ada dua: **Scaling** pada nyala api (`apiMesh.scale.set(1, kedip, 1)`) yang membesar-mengecil memakai fungsi `Math.sin`, serta **Translation** (posisi Y naik) dan **Scaling** (mengembang) pada 5 gumpal asap.
12. **T: Bagaimana 5 motor bisa digeser bersamaan dengan satu slider?**
    - **J:** Kelima motor dimasukkan ke dalam satu wadah `grupMotor`. Saat slider digeser, `main.js` cukup mengubah `lingkungan.grupMotor.position.z = geserZ` (**Translation**).

### Pertanyaan Umum / Raycasting (`js/main.js`)
13. **T: Bagaimana cara kerja fitur klik objek bisa memunculkan informasi?**
    - **J:** Kami memakai `THREE.Raycaster`. Posisi klik mouse diubah ke koordinat `[-1, 1]` (*Normalized Device Coordinates*), lalu `raycaster.setFromCamera(mouseNDC, camera)` mencari objek pertama di `daftarInteraktif` yang terkena sinar. Data `userData.info` pada objek tersebut lalu ditampilkan ke kartu kanan atas.
14. **T: Kenapa saat atap transparan kita masih bisa mengklik kamar di dalamnya?**
    - **J:** Mesh atap diberi penanda `userData.adalahAtap = true`. Di `main.js` saat memeriksa hasil `raycaster`, jika `modeAtap !== 2` (bukan solid), objek atap dilewati (`continue`) sehingga klik langsung mengenai lantai atau furnitur di bawahnya.
15. **T: Apa fungsi `delta` dari `clock.getDelta()` di `animate()`?**
    - **J:** `delta` menghitung selisih waktu antar-frame dalam detik. Mengalikan kecepatan putaran dengan `delta` membuat kecepatan kipas, pintu, dan ikan tetap sama baik di laptop 60Hz maupun 144Hz.
