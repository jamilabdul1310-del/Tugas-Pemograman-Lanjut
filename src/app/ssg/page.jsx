export const dynamic = "force-static";

export default function SsgPage() {
  const buildTime = new Date().toISOString();

  return (
    <div>
      <section className="hero">
        <span className="badge badge-ssg">SSG — Static Site Generation</span>
        <h1>Panduan Belanja &amp; Kebijakan Garansi TokoKampus</h1>
        <p style={{ marginTop: "0.5rem", color: "#475569" }}>
          Halaman ini dibuat menjadi HTML statis saat proses <code>npm run build</code>.
          Server tidak perlu menjalankan query database atau merender ulang saat pengguna membuka halaman ini.
        </p>
        <div className="meta-box">
          <strong>Waktu Build (Static Timestamp):</strong> <code>{buildTime}</code>
          <br />
          <em>Coba refresh berkali-kali pada mode produksi: timestamp tidak akan berubah karena disajikan langsung dari cache statis.</em>
        </div>
      </section>

      <section className="grid">
        <article className="card">
          <h3>1. Garansi Resmi Mahasiswa</h3>
          <p style={{ fontSize: "0.92rem", color: "#475569" }}>
            Seluruh perangkat elektronik dilengkapi garansi resmi 1–2 tahun dengan layanan klaim cepat di pusat layanan kampus.
          </p>
        </article>
        <article className="card">
          <h3>2. Pengiriman Same-Day</h3>
          <p style={{ fontSize: "0.92rem", color: "#475569" }}>
            Pesanan sebelum pukul 14.00 WITA dikirim di hari yang sama ke area sekitar kampus dan asrama mahasiswa.
          </p>
        </article>
        <article className="card">
          <h3>3. Cicilan 0% Tanpa Kartu Kredit</h3>
          <p style={{ fontSize: "0.92rem", color: "#475569" }}>
            Tersedia skema cicilan khusus pemegang Kartu Tanda Mahasiswa (KTM) aktif hingga 6 bulan.
          </p>
        </article>
      </section>
    </div>
  );
}
