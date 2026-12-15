import Link from "next/link";

export default function HomePage() {
  const routes = [
    {
      path: "/baseline-csr",
      badge: "CSR (Baseline Bermasalah)",
      badgeClass: "badge-csr",
      title: "Katalog CSR Tanpa Optimasi",
      desc: "Data diambil di client via useEffect dengan delay, banner muncul telat (memicu CLS), dan ada kalkulasi berat saat klik (memicu INP tinggi). Gunakan rute ini untuk Baseline Profiling."
    },
    {
      path: "/ssg",
      badge: "SSG (Static Site Generation)",
      badgeClass: "badge-ssg",
      title: "Halaman Panduan & Info Statis",
      desc: "Dirender penuh saat build time. Sangat cepat (LCP rendah), ideal untuk konten yang jarang berubah dan ramah SEO."
    },
    {
      path: "/isr",
      badge: "ISR (Revalidate 30 detik)",
      badgeClass: "badge-isr",
      title: "Katalog Produk Ter-cache",
      desc: "Disajikan statis dari cache, namun diperbarui otomatis di latar belakang setiap 30 detik. Bandingkan timestamp saat reload."
    },
    {
      path: "/ssr",
      badge: "SSR (Server-Side Rendering)",
      badgeClass: "badge-ssr",
      title: "Flash Sale & Stok Real-Time",
      desc: "HTML dirender ulang di server pada setiap request. Data selalu segar, namun perhatikan peningkatan TTFB."
    },
    {
      path: "/streaming",
      badge: "SSR + Streaming (Suspense)",
      badgeClass: "badge-stream",
      title: "Detail Produk & Ulasan Bertahap",
      desc: "Konten utama dikirim langsung ke browser, sementara bagian ulasan yang lambat di-stream menyusul menggunakan React Suspense."
    }
  ];

  return (
    <div>
      <section className="hero">
        <h1>Lab Praktikum: Analisis Strategi Rendering Modern</h1>
        <p style={{ marginTop: "0.75rem", color: "#475569" }}>
          Aplikasi <strong>TokoKampus</strong> ini dirancang untuk membantu Anda menguji langsung perbedaan
          <strong> CSR, SSG, ISR, SSR, dan Streaming</strong> menggunakan Chrome DevTools (Tab Lighthouse &amp; Performance).
        </p>
        <div className="meta-box">
          <strong>Penting:</strong> Untuk hasil pengukuran Core Web Vitals (LCP, INP, CLS) yang akurat,
          selalu jalankan dalam mode produksi: <code>npm run build &amp;&amp; npm start</code>, lalu buka di jendela <strong>Incognito</strong>.
        </div>
      </section>

      <section className="grid">
        {routes.map((r) => (
          <Link key={r.path} href={r.path} className="card">
            <span className={`badge ${r.badgeClass}`}>{r.badge}</span>
            <h3>{r.title}</h3>
            <p style={{ fontSize: "0.92rem", color: "#475569" }}>{r.desc}</p>
            <span style={{ marginTop: "auto", color: "#2563eb", fontWeight: 600, fontSize: "0.9rem" }}>
              Buka rute {r.path} &rarr;
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
