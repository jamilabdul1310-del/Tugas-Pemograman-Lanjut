import { getProductsWithDelay, formatRupiah } from "@/lib/data";

// Halaman statis yang diperbarui otomatis setiap 30 detik di latar belakang
export const revalidate = 30;

export default async function IsrPage() {
  const { generatedAt, items } = await getProductsWithDelay(400);

  return (
    <div>
      <section className="hero">
        <span className="badge badge-isr">ISR — Incremental Static Regeneration (30s)</span>
        <h1>Katalog Produk Ter-cache (ISR)</h1>
        <p style={{ marginTop: "0.5rem", color: "#475569" }}>
          HTML disajikan secepat SSG dari cache, tetapi Next.js akan meregenerasi halaman di latar belakang
          setelah masa berlaku <strong>30 detik</strong> terlewati.
        </p>
        <div className="meta-box">
          <strong>Terakhir Diregenerasi:</strong> <code>{generatedAt}</code>
          <br />
          <em>Reload dalam &lt; 30 detik: timestamp tetap sama (Cache HIT). Tunggu &gt; 30 detik lalu reload dua kali untuk melihat pembaruan latar belakang.</em>
        </div>
      </section>

      <section className="grid">
        {items.map((item) => (
          <article key={item.id} className="card">
            <small style={{ color: "#64748b" }}>{item.category} &bull; Stok: {item.liveStock}</small>
            <h3>{item.name}</h3>
            <p style={{ fontSize: "0.9rem", color: "#475569" }}>{item.summary}</p>
            <div className="price">{formatRupiah(item.price)}</div>
          </article>
        ))}
      </section>
    </div>
  );
}
