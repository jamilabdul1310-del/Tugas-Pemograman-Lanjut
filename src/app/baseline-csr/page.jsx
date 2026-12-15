"use client";

import { useEffect, useState } from "react";
import { formatRupiah } from "@/lib/data";

// Fungsi berat yang sengaja memblokir main thread untuk simulasi INP buruk
function simulateHeavyClientWork() {
  const start = performance.now();
  let total = 0;
  while (performance.now() - start < 280) {
    total += Math.sqrt(Math.random() * 10000);
  }
  return Math.round(total);
}

export default function BaselineCsrPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLateBanner, setShowLateBanner] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [lastWorkMs, setLastWorkMs] = useState(null);

  useEffect(() => {
    // 1. Fetch data di client-side (menunda LCP)
    fetch("/api/products?delay=1500")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.items || []);
        setLoading(false);
      });

    // 2. Banner promo muncul belakangan tanpa reservasi tinggi (memicu CLS)
    const timer = setTimeout(() => {
      setShowLateBanner(true);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const handleAddToCart = () => {
    const t0 = performance.now();
    simulateHeavyClientWork();
    const duration = Math.round(performance.now() - t0);
    setLastWorkMs(duration);
    setCartCount((prev) => prev + 1);
  };

  return (
    <div>
      {/* Elemen ini sengaja tidak diberi placeholder tinggi agar memicu Layout Shift (CLS) */}
      {showLateBanner && (
        <div
          style={{
            background: "#dc2626",
            color: "#ffffff",
            padding: "1.5rem",
            borderRadius: "10px",
            marginBottom: "1.25rem",
            fontWeight: 600
          }}
        >
          PROMO KILAT MAHASISWA! Banner ini muncul terlambat (1.8 detik) dan mendorong konten di bawahnya (CLS).
        </div>
      )}

      <section className="hero">
        <span className="badge badge-csr">Baseline CSR (Unoptimized)</span>
        <h1>Katalog Produk — Client-Side Rendering</h1>
        <p style={{ marginTop: "0.5rem", color: "#475569" }}>
          HTML awal yang dikirim server tidak berisi daftar produk. Browser harus mengunduh JavaScript,
          menjalankan <em>hydration</em>, lalu melakukan <code>fetch()</code> ke API sebelum konten utama tampil.
        </p>
        <div className="meta-box">
          <strong>Keranjang:</strong> {cartCount} item
          {lastWorkMs !== null && (
            <span> | Blocking main-thread terakhir saat klik: <strong>{lastWorkMs} ms</strong></span>
          )}
        </div>
      </section>

      {loading ? (
        <div className="skeleton">Memuat produk di sisi klien (Client-Side Fetch 1.5 detik)...</div>
      ) : (
        <section className="grid">
          {products.map((item) => (
            <article key={item.id} className="card">
              <small style={{ color: "#64748b" }}>{item.category}</small>
              <h3>{item.name}</h3>
              <p style={{ fontSize: "0.9rem", color: "#475569" }}>{item.summary}</p>
              <div className="price">{formatRupiah(item.price)}</div>
              <button className="btn" onClick={handleAddToCart} style={{ marginTop: "auto" }}>
                + Tambah ke Keranjang (Simulasi INP Berat)
              </button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
