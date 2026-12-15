import { Suspense } from "react";
import { PRODUCTS, formatRupiah, getReviewsWithDelay } from "@/lib/data";

export const dynamic = "force-dynamic";

async function SlowReviewsSection() {
  const { fetchedAt, reviews } = await getReviewsWithDelay(1800);

  return (
    <div style={{ marginTop: "1rem" }}>
      <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "0.75rem" }}>
        Bagian ulasan selesai di-stream dari server pada: <code>{fetchedAt}</code>
      </p>
      <div className="grid">
        {reviews.map((rev) => (
          <article key={rev.id} className="card">
            <strong>{rev.user} — {"★".repeat(rev.rating)}</strong>
            <p style={{ fontSize: "0.92rem", color: "#475569" }}>{rev.comment}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function StreamingPage() {
  const featured = PRODUCTS[0];

  return (
    <div>
      <section className="hero">
        <span className="badge badge-stream">SSR + Streaming (React Suspense)</span>
        <h1>{featured.name}</h1>
        <p style={{ marginTop: "0.5rem", color: "#475569" }}>{featured.summary}</p>
        <div className="price" style={{ marginTop: "0.75rem" }}>{formatRupiah(featured.price)}</div>
        <div className="meta-box">
          Informasi produk di atas dikirim <strong>seketika</strong> oleh server agar LCP cepat,
          sementara ulasan pembeli di bawah (simulasi query lambat 1.8 detik) di-stream bertahap tanpa memblokir seluruh halaman.
        </div>
      </section>

      <section style={{ marginTop: "1.5rem" }}>
        <h2>Ulasan Pembeli</h2>
        <Suspense
          fallback={
            <div className="skeleton">
              Sedang melakukan streaming data ulasan dari server (simulasi 1.8 detik)...
            </div>
          }
        >
          <SlowReviewsSection />
        </Suspense>
      </section>
    </div>
  );
}
