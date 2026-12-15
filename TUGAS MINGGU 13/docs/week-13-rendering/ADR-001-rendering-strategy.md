# ADR-001: Pemilihan Strategi *Rendering* Modern

- **Tanggal:** 2026-12-07
- **Status:** Diusulkan
- **Penyusun:** [Ihwan Muh Jamil & 60900124067]
- **Proyek / Repositori:** TokoKampus — [https://github.com/jamilabdul1310-del/Tugas-Pemograman-Lanjut.git]

## 1. Context (Konteks & Permasalahan)

### Ringkasan Kebutuhan Aplikasi

- **Jenis Aplikasi:** E-commerce kampus (katalog produk, detail produk, flash sale, panduan/garansi, keranjang).
- **Kebutuhan SEO:** **Tinggi** untuk katalog, detail produk, dan halaman panduan/garansi (harus terindeks). **Rendah** untuk keranjang, checkout, dan akun (di balik interaksi/autentikasi).
- **Karakteristik Data:** Panduan/kebijakan: statis. Katalog & harga: berubah per menit–jam. Stok flash sale: real-time. Ulasan: lambat dimuat (±1,8 s) dan tidak kritis. Keranjang: per pengguna.

### Temuan Baseline Profiling (Kondisi Awal)

Detail: [`./baseline-profiling/laporan-profiling.md`](./baseline-profiling/laporan-profiling.md) (Lighthouse Mobile; Chromium 4x CPU slowdown, Slow 4G).

| Halaman / Rute | Strategi Awal | LCP | INP | CLS | Hambatan Utama (Bottleneck) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `/baseline-csr` | CSR | 0,8 s (Lighthouse); produk tampil ±2,9 s | 312 ms (TBT 300 ms) | 0,122 | Fetch di client setelah hydration (HTML tanpa produk); banner 1,8 s tanpa reservasi tinggi; *busy loop* 280 ms di `onClick` memblokir main-thread. |
| `/ssr` (pembanding) | SSR | 0,8 s (Lighthouse); 1,19 s (throttled) | – (TBT 90 ms) | 0 | TTFB ±910 ms karena server menunggu query 900 ms pada setiap request. |
| `/isr`, `/ssg`, `/streaming` (pembanding) | ISR / SSG / SSR+Streaming | ±0,43 s (throttled) | – (TBT 70–190 ms) | 0 | TTFB ±10 ms; tidak ada bottleneck berarti. |

## 2. Decision (Keputusan Arsitektur)

Kami memutuskan menerapkan pendekatan *hybrid rendering* dengan pemetaan berikut:

| Halaman / Rute | Strategi Terpilih | Teknik Pendukung (Caching / Streaming / Hydration) |
| :--- | :---: | :--- |
| `/` (beranda) dan `/panduan-belanja` (`/ssg`) | **SSG** | CDN edge caching (`s-maxage` panjang), hydration minimal, rebuild saat konten kebijakan berubah. |
| `/katalog` (`/isr`) dan `/produk/[id]` | **ISR** | `revalidate = 30` (atau 60 s), *on-demand revalidation* saat stok/harga diperbarui admin, `stale-while-revalidate`. |
| `/flash-sale` (`/ssr`) | **SSR** | `force-dynamic`, query data dioptimalkan (cache di lapisan data/Redis), pembungkusan bagian berat dengan Suspense. |
| Ulasan pada detail produk (`/streaming`) | **SSR + Streaming** | `<Suspense>` dengan skeleton berukuran tetap sehingga konten utama tampil seketika dan ulasan menyusul. |
| `/cart`, `/akun`, `/checkout` | **CSR** (komponen client) | Hanya komponen interaktif memakai `"use client"`, SWR/TanStack Query untuk cache klien, code splitting; tidak diindeks. |

Selain itu, `/baseline-csr` **tidak** dipertahankan sebagai pola produksi: katalog dipindah dari CSR ke ISR.

## 3. Justification (Justifikasi Metrik & Arsitektur)

1. **Katalog & detail produk menggunakan ISR (bukan CSR):**
   - **Alasan Performa:** CSR baseline menunjukkan waterfall JS → fetch (produk tampil ±2,9 s) dan CLS 0,122. ISR menyajikan HTML berisi produk dari cache dengan TTFB ±10 ms, LCP ±0,43 s, CLS 0 (terukur pada `/isr`).
   - **Alasan Bisnis/SEO:** HTML awal memuat nama dan harga produk (SEO Tinggi; pada CSR 0 kemunculan). Data berubah periodik sehingga basi ≤30 detik dapat ditoleransi, dan on-demand revalidation menutup celah saat stok berubah.

2. **Flash sale menggunakan SSR (bukan ISR/SSG):**
   - **Alasan Performa:** TTFB ±910 ms menaikkan LCP menjadi ±1,19 s, tetapi masih dapat dikurangi dengan caching data dan streaming bagian berat; CLS dan TBT sudah baik (0 dan 90 ms).
   - **Alasan Bisnis/SEO:** Stok harus akurat per request agar pembeli tidak melihat stok palsu; HTML lengkap menjaga SEO dan CLS.

3. **Panduan & garansi menggunakan SSG:**
   - **Alasan Performa:** Skor Lighthouse 100, TTFB ±10 ms, TBT 70 ms, CLS 0 — terbaik di antara semua rute.
   - **Alasan Bisnis/SEO:** Konten jarang berubah dan wajib terindeks; tanpa biaya render saat runtime.

4. **Ulasan memakai Streaming:**
   - **Alasan Performa:** Query lambat 1,8 s tidak menahan konten utama (TTFB ±10 ms, LCP ±0,43 s) dan skeleton tetap mencegah layout shift (CLS 0).
   - **Alasan Bisnis/SEO:** Informasi produk (kritis) tampil seketika, ulasan (sekunder) menyusul.

5. **Keranjang/checkout/akun menggunakan CSR terkontrol:**
   - **Alasan Performa:** Interaksi tinggi dan data per pengguna cocok di client; INP dijaga dengan memindahkan kerja berat (284–307 ms *long task* pada baseline) keluar dari event handler (Web Worker / `requestIdleCallback` / pemecahan tugas) serta memberi placeholder tinggi tetap untuk banner.
   - **Alasan Bisnis/SEO:** Halaman privat tidak perlu diindeks, sehingga kelemahan SEO CSR tidak berdampak.

## 4. Consequences (Konsekuensi & Mitigasi)

### Dampak Positif

- LCP halaman publik (katalog, panduan) sekitar 0,4 s pada pengukuran throttled karena HTML siap dari cache/CDN.
- CLS publik 0 setelah banner dan area dinamis diberi reservasi ruang; CLS baseline 0,122 dapat dihilangkan.
- Beban server turun karena halaman statis/ISR tidak dirender per request; SSR hanya untuk flash sale.
- Konten katalog terindeks mesin pencari karena tersedia di HTML awal.

### Dampak Negatif (Trade-off) & Rencana Mitigasi

- **Risiko 1:** Pada ISR, pengguna dapat melihat stok/harga basi hingga ±30 detik.
  - **Mitigasi:** Gunakan *on-demand revalidation* (webhook/`revalidatePath`) saat admin mengubah data; tampilkan stok final dan validasi ulang di checkout (SSR/API).
- **Risiko 2:** SSR flash sale memiliki TTFB tinggi (±910 ms) dan membebani server saat trafik melonjak.
  - **Mitigasi:** Cache hasil query singkat (Redis/`unstable_cache` beberapa detik), streaming bagian berat, dan *rate limiting*/autoscaling.
- **Risiko 3:** Kompleksitas konfigurasi cache dan pipeline build bertambah; build time naik seiring jumlah halaman.
  - **Mitigasi:** Dokumentasikan aturan `Cache-Control`/`revalidate` di repositori, batasi pre-render dengan `generateStaticParams` seperlunya, dan pantau metrik berkala menggunakan Lighthouse CI.
- **Risiko 4:** Komponen CSR di keranjang berpotensi mengulang masalah INP.
  - **Mitigasi:** Terapkan anggaran performa (INP < 200 ms, TBT < 200 ms) pada Lighthouse CI dan tinjau *long task* di tab Performance sebelum rilis.

## 5. Referensi & Lampiran

- Matriks Perbandingan: [`./matriks-perbandingan.md`](./matriks-perbandingan.md)
- Hasil *Baseline Profiling*: [`./baseline-profiling/`](./baseline-profiling/)
