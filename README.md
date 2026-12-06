# Simulasi 3D Kawasan Kontrakan Jogja (Three.js)

Proyek Tugas Besar Grafika Komputer menggunakan **Three.js (ES Modules)** yang dibangun secara *programmatic* tanpa model 3D eksternal, dengan struktur kode sederhana dan terbagi rata untuk **3 anggota kelompok**.

## Latar Belakang & Ide
Memvisualisasikan denah dan tata ruang kawasan kontrakan mahasiswa khas Jogja dalam bentuk simulasi 3D interaktif agar tata letak antar bangunan, akses jalan, area parkir motor, dan fasilitas pendukung dapat diamati dari berbagai sudut kamera perspektif.

## Struktur Proyek & Pembagian Tugas (3 Anggota)

```text
GrafikaThreeJS/
├── index.html                        # Pengalihan otomatis ke simulasi
├── simulasi_3d_kontrakan_jogja.html  # Halaman utama + tampilan UI kontrol
├── css/style.css                     # Tampilan panel UI glassmorphism responsif
└── js/
    ├── scene.js       -> [ANGGOTA 1] Scene, PerspectiveCamera, OrbitControls, Cahaya & Preset Sudut Kamera
    ├── bangunan.js    -> [ANGGOTA 2] 3 Bangunan Kontrakan + WC, Pintu, Atap Pelana & Kanopi Shearing
    ├── lingkungan.js  -> [ANGGOTA 3] 5 Motor, 2 Kolam Ikan, Pohon, Meja Bambu, Jemuran, Jalan & Bakar Sampah
    └── main.js        -> [BERSAMA]   Perakit modul, Raycaster klik info, Slider Transformasi & Loop Animasi
```

### Panduan Penjelasan Presentasi (Maks. 15 Menit)
1. **Anggota 1 (`js/scene.js`)**:
   - Menjelaskan inisialisasi `THREE.Scene`, `PerspectiveCamera(45, ...)`, `WebGLRenderer` (dengan `PCFSoftShadowMap`), dan `OrbitControls` (putar, zoom, geser).
   - Menjelaskan sistem pencahayaan (`AmbientLight`, `DirectionalLight` untuk bayangan, `PointLight` ruangan & jalan, serta toggle Mode Siang/Malam) dan 4 preset sudut kamera (**Depan**, **Kanan**, **Kiri**, **Atas**).
2. **Anggota 2 (`js/bangunan.js`)**:
   - Menjelaskan pembuatan 3 bangunan kontrakan + WC vertikal secara *programmatic* (`BoxGeometry`, `CylinderGeometry`), tekstur prosedural `<canvas>` (keramik & genteng), serta variasi material (`MeshStandardMaterial` & `MeshPhongMaterial`).
   - Menjelaskan **Rotation** pintu 90°, **Reflection** (`scale.x = -1`) pada gerbang ganda, jendela, dan bantal, serta **Shearing** (`Matrix4.set()`) pada kemiringan atap kanopi asbes.
3. **Anggota 3 (`js/lingkungan.js`)** + demo **`js/main.js`**:
   - Menjelaskan objek pendukung: 5 motor, 2 kolam ikan + ikan berenang, pohon rindang, meja bambu, tali jemuran, jalan + lampu, dan area bakar sampah.
   - Mendemonstrasikan **Translation** (slider geser motor & asap naik), **Rotation** (roda motor, kipas angin, ikan, jemuran), **Scaling** (skala kawasan, kedip api, penanda klik), serta **Raycasting** (klik objek/pintu untuk menampilkan informasi).

## Cara Menjalankan di VS Code
1. Buka folder `GrafikaThreeJS` di **VS Code**.
2. Klik kanan `simulasi_3d_kontrakan_jogja.html` -> **Open with Live Server** (atau jalankan `python -m http.server 8000` di terminal lalu buka `http://localhost:8000/`).
