import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "TokoKampus — Lab Strategi Rendering Modern (Pekan 13)",
  description: "Sample project untuk eksperimen CSR, SSR, SSG, ISR, Streaming, Hydration, dan Core Web Vitals."
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <header className="navbar">
          <Link href="/" className="navbar-brand">
            TokoKampus Rendering Lab
          </Link>
          <nav className="nav-links">
            <Link href="/baseline-csr" className="nav-link">Baseline CSR</Link>
            <Link href="/ssg" className="nav-link">SSG</Link>
            <Link href="/isr" className="nav-link">ISR (30s)</Link>
            <Link href="/ssr" className="nav-link">SSR</Link>
            <Link href="/streaming" className="nav-link">Streaming</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
