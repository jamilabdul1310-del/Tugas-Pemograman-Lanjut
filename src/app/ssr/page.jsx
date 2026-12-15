import { getProductsWithDelay, formatRupiah } from "@/lib/data";

// Memaksa rendering di server pada setiap request
export const dynamic = "force-dynamic";

export default async function SsrPage() {
  const { generatedAt, items } = await getProductsWithDelay(900);

  return (
    <div>
      <section className="hero">
        <span className="badge badge-ssr">SSR — Server-Side Rendering</span>
        <h1>Flash Sale &amp; Stok Real-Time (SSR)</h1>
        <p style={{ marginTop: "0.5rem", color: "#475569" }}>
          Halaman ini dirender penuh di server setiap kali ada permintaan. Sangat ramah SEO dan data stok selalu mutakhir,
          namun perhatikan <strong>TTFB (Time to First Byte)</strong> pada tab Network karena server menunggu query 900 ms.
        </p>
        <div className="meta-box">
          <strong>Dirender di Server Pada:</strong> <code>{generatedAt}</code>
          <br />
          <em>Setiap kali Anda menekan Refresh, timestamp dan angka stok akan langsung diperbarui.</em>
        </div>
      </section>

      <section className="grid">
        {items.map((item) => (
          <article key={item.id} className="card">
            <small style={{ color: "#b45309", fontWeight: 600 }}>Stok Live: {item.liveStock} unit</small>
            <h3>{item.name}</h3>
            <p style={{ fontSize: "0.9rem", color: "#475569" }}>{item.summary}</p>
            <div className="price">{formatRupiah(item.price)}</div>
          </article>
        ))}
      </section>
    </div>
  );
}
