# TokoKampus — Sample Project Lab Strategi Rendering Modern (Pekan 13)

Sample project berbasis **Next.js (App Router)** ini digunakan untuk praktikum dan tugas **Sub-CPMK-7.1**: menganalisis karakteristik dan *trade-off* strategi *rendering* modern (**CSR, SSG, ISR, SSR, dan Streaming**) serta melakukan **Browser Profiling** (*Core Web Vitals*: LCP, INP, CLS).

## Prasyarat
- Node.js v18.17 atau lebih baru
- Google Chrome (untuk Chrome DevTools: tab **Lighthouse**, **Performance**, dan **Network**)

## Cara Menjalankan (Mode Produksi — Wajib untuk Profiling)

> **Catatan:** Jangan gunakan `npm run dev` saat mengukur performa Lighthouse/Core Web Vitals karena mode pengembangan menonaktifkan caching SSG/ISR dan menyertakan overhead *hot-reload*.

```bash
# 1. Instal dependensi
npm install

# 2. Build aplikasi untuk produksi
npm run build

# 3. Jalankan server produksi
npm start
```

Buka browser Chrome dalam mode **Incognito** di `http://localhost:3000`.

## Peta Rute Eksperimen

| Rute | Strategi | Fokus Pengamatan di Chrome DevTools |
| :--- | :--- | :--- |
| `/baseline-csr` | **CSR** (Unoptimized) | LCP lambat (menunggu fetch 1.5s), CLS tinggi (banner promo muncul terlambat 1.8s), INP buruk saat klik tombol keranjang (blocking main-thread 280ms). |
| `/ssg` | **SSG** | TTFB & LCP sangat cepat; timestamp tetap statis saat di-refresh. |
| `/isr` | **ISR** (`revalidate = 30`) | Secepat SSG saat cache HIT; timestamp berubah setelah >30 detik + reload. |
| `/ssr` | **SSR** (`force-dynamic`) | Data stok selalu baru pada tiap request, tetapi TTFB lebih tinggi (~900ms). |
| `/streaming` | **SSR + Streaming** | Konten utama tampil seketika, bagian ulasan lambat (1.8s) muncul menyusul via React Suspense. |

## Langkah Singkat Baseline Browser Profiling
1. Buka `http://localhost:3000/baseline-csr` di Chrome **Incognito**.
2. Tekan `F12` -> buka tab **Lighthouse** -> pilih *Device: Mobile* dan centang *Performance* & *SEO* -> klik **Analyze page load**.
3. Catat nilai **LCP**, **TBT/INP**, dan **CLS**, lalu simpan tangkapan layar ke `docs/week-13-rendering/baseline-profiling/`.
4. Buka tab **Performance**, aktifkan *CPU 4x slowdown* dan *Slow 4G*, klik **Record**, lalu klik tombol `+ Tambah ke Keranjang` untuk melihat *long task* pada *flame chart*.
5. Bandingkan hasilnya dengan rute `/isr`, `/ssr`, dan `/streaming` sebagai dasar penyusunan **Matriks Perbandingan** dan **ADR**.
