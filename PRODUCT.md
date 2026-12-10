# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Warga RT 04 / RW 17 Perumahan Pondok Tirta Mandala** (Blok P, Q, R, S, dan Al-Hikmah 1): Mayoritas mengakses portal lewat smartphone dari tautan grup WhatsApp untuk membaca warta dan agenda pengumuman, melihat struktur pengurus RT, mengakses kontak darurat cepat, mengecek syarat surat pengantar, dan mengirimkan aspirasi/laporan ke pengurus.
- **Pengurus RT 04 (Ketua RT, Sekretaris, Bendahara, Seksi-Seksi, dan Koordinator Humas Blok)**: Mengelola warta pengumuman dan memperbarui data pengurus secara real-time.

## Product Purpose

Menyediakan portal warta dan pelayanan warga tingkat RT yang informatif, bebas hambatan teknis, cepat, segar (fresh modern civic), dan dapat diakses publik 24 jam secara gratis di GitHub Pages tanpa ketergantungan pada backend server rumit atau database pihak ketiga.

## Positioning

Portal Warta Pelayanan Warga RT 04 yang memadukan papan pengumuman lingkungan, informasi kepengurusan terstruktur, kontak darurat siaga 24 jam, panduan surat pengantar, dan kanal pengaduan WhatsApp langsung ke pengurus tanpa risiko kebocoran data pribadi (100% Client-Side Architecture).

## Operating Context

- Dioperasikan dalam lingkungan Perumahan Pondok Tirta Mandala, Kelurahan Sukamaju, Kecamatan Cilodong, Kota Depok.
- Mengakomodasi kebutuhan komunikasi warga lintas blok perumahan: Blok P (Hj. Diah), Blok Q (Reni), Blok R (Eva), Blok S (Ami), dan Blok Al-Hikmah 1 (Evi).
- Pembaruan pengumuman dan struktur pengurus dikelola dengan penyimpanan lokal instan (*LocalStorage*) dan sinkronisasi 1-klik ke repository GitHub.

## Capabilities and Constraints

- **Kapabilitas**:
  - Tampilan publik tanpa login bagi seluruh warga dengan desain segar dan ramah warga (fresh modern civic).
  - Mode otentikasi pengurus (admin login) untuk manajemen data CRUD Pengumuman dan Struktur Pengurus RT.
  - Panduan persyaratan surat pengantar RT (Domisili, KTP/KK, SKTM, Nikah, Kelahiran/Kematian) dengan integrasi pengajuan WhatsApp.
  - Integrasi kontak darurat instan dan kanal pesan WhatsApp (`wa.me`) tanpa server backend.
- **Batasan**:
  - Static Site murni di-hosting di GitHub Pages (`https://rafifalhaki.github.io/RT04/`).
  - Seluruh path aset wajib relative (`./assets/...`).
  - Tidak menggunakan server backend dinamis (PHP/Node runtime) untuk produksi.

## Brand Commitments

- **Identitas**: RT 04 / RW 17 Perumahan Pondok Tirta Mandala, Kelurahan Sukamaju, Kecamatan Cilodong, Kota Depok 16415.
- **Slogan**: "Bersih, Nyaman, Religius".
- **Lambang Resmi**: Logo resmi RT 04 / RW 17 Pondok Tirta Mandala.
- **Tone & Voice**: Bersih, berwibawa, formal kenegaraan/civic, informatif, dan bersahabat bagi warga tetangga.

## Evidence on Hand

- Logo resmi RT 04 / RW 17 (`./assets/images/logo-rt04.jpg`).
- Struktur kepengurusan resmi yang telah disahkan: Dewan Penasehat (H. Hamdan Basar, Sutrisman, Pudji Kartono), Pengurus Inti (Agus Cholif, Ir. Arya Sadewo, Kawanto Wahyu P), serta Seksi Kepemudaan (Rafif), Seksi Lingkungan (Rahadi & Iwan Darmawan), Seksi Sosial (Hj. Maryam), dan Seksi Humas (Pudji Sabdo + 5 Perwakilan Blok).

## Product Principles

1. **Keterbukaan Warta & Informasi**: Pengumuman, agenda kegiatan, dan kontak pengurus selalu jelas dan mudah diakses warga.
2. **Kenyamanan Warga Tanpa Hambatan**: Warga biasa tidak boleh dibebani login atau form berbelit-belit untuk mengakses informasi dan layanan surat.
3. **Desain Civic yang Berwibawa**: Mengutamakan tipografi rapi, keterbacaan tinggi, dan estetika kelembagaan yang sah tanpa elemen visual artifisial / berlebihan.
4. **Mandiri & Nol Biaya Infrastruktur**: Bekerja optimal di GitHub Pages gratis tanpa perlu menyewa VPS atau server database berbayar.
