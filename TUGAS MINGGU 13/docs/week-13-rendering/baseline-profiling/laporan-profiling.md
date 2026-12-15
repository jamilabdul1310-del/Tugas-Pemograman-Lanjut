# Laporan Baseline Browser Profiling — Pekan 13

- **Tanggal:** 2026-12-07
- **Penyusun:** [Ihwan Muh Jamil & 60900124067]
- **Aplikasi:** tokokampus-rendering-lab (Next.js 14.2.15, App Router), mode produksi (`npm run build && npm start`)
- **Metode:** Lighthouse 13 (Mobile, Performance + SEO) dan Chromium dengan CPU 4x slowdown + jaringan ~Slow 4G (latensi 150 ms, 1,6 Mbps), cache dimatikan, median 3 kali percobaan.

## 1. Perbandingan Metrik

| Metrik | `/baseline-csr` (CSR) | `/ssg` | `/isr` | `/ssr` | `/streaming` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Skor Performance / SEO (Lighthouse) | 90 / 100 | 100 / 100 | 97 / 100 | 100 / 100 | 100 / 100 |
| LCP – Lighthouse (simulasi) | 0,8 s | 0,8 s | 0,8 s | 0,8 s | 0,8 s |
| LCP – Chromium throttled | 0,44 s | 0,43 s | 0,43 s | **1,19 s** | 0,43 s |
| TBT (Lighthouse) | **300 ms** | 70 ms | 190 ms | 90 ms | 80 ms |
| INP (klik keranjang, 4x CPU) | **312 ms** | – | – | – | – |
| CLS | **0,122** | 0 | 0 | 0 | 0 |
| TTFB dokumen HTML (Lighthouse) | 50 ms | 10 ms | 10 ms | **910 ms** | 10 ms |
| Daftar produk ada di HTML awal? | Tidak | Tidak (konten statis) | Ya | Ya | Ya |
| Konten produk tampil | ±2,9 s (setelah fetch) | langsung | langsung | setelah 0,9 s TTFB | langsung (ulasan menyusul 1,8 s) |

Catatan: INP dari Lighthouse mode navigasi tidak tersedia, sehingga INP diukur dengan Event Timing API (durasi interaksi terpanjang) pada klik tombol keranjang.

## 2. Lampiran

![Lighthouse baseline CSR](./lighthouse-baseline-csr.png)

![Flame chart Performance CSR](./performance-flamechart-csr.png)

Data mentah: `lighthouse-baseline-csr.report.json` dan `lighthouse-isr.report.json` (pembanding ISR: `lighthouse-isr.png`).

## 3. Bottleneck Utama

1. **Banner promo tanpa reservasi tinggi memicu CLS 0,122 (> 0,1 = "needs improvement").** `showLateBanner` baru `true` setelah `setTimeout` 1,8 detik dan dirender di atas `section.hero`, sehingga seluruh konten di bawahnya (seluas ±479 px) terdorong ke bawah. Lighthouse mencatat elemen penyebab `section.hero`.
2. **Komputasi sinkron di event handler memblokir main-thread (INP 312 ms, TBT 300 ms).** `simulateHeavyClientWork()` menjalankan *busy loop* 280 ms di dalam `onClick`. Flame chart menunjukkan satu *Long Task* ±300 ms (`RunTask → EventDispatch → FunctionCall`) setiap klik, jauh di atas batas 50 ms dan di atas ambang INP "baik" 200 ms.
3. **Data produk diambil lewat `fetch` setelah hydration (client-side waterfall).** HTML awal tidak memuat satu pun produk (0 kemunculan "Laptop Ultrabook"); produk baru tampil ±2,9 detik setelah navigasi (JS → hydration → `/api/products?delay=1500`). Pada lab ini LCP terbaca cepat karena elemen LCP adalah judul hero yang ikut di-prerender, bukan daftar produk, sehingga dampak waterfall ini tidak tertangkap LCP tetapi terlihat pada Speed Index (1,4 s vs 0,8 s) dan *time to content*.

## 4. Temuan Pembanding

- `/ssr`: TTFB ±910 ms (server menunggu query 900 ms) membuat LCP naik menjadi ±1,19 s pada pengukuran throttled, meski CLS dan TBT bagus.
- `/streaming`: TTFB ±10 ms; bagian utama tampil seketika dan ulasan (1,8 s) menyusul via Suspense tanpa menggeser tata letak (CLS 0).
- `/ssg` dan `/isr`: dilayani dari cache (`x-nextjs-cache: HIT/STALE`, `s-maxage` terpasang), TTFB paling rendah.

## 5. Keterbatasan

Pengukuran dijalankan di Chromium headless pada lingkungan cloud, bukan perangkat fisik; skor Lighthouse memakai simulasi throttling sehingga angka dapat berbeda dari Chrome DevTools di laptop Anda. Gambar flame chart dirender ulang dari trace Chromium (bukan tangkapan panel DevTools). Disarankan mengulang pengukuran di Chrome Incognito dan mengganti angka/screenshot jika dosen mensyaratkan tangkapan layar DevTools asli.
