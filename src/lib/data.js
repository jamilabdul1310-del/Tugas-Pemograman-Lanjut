// Mock data produk untuk simulasi e-commerce TokoKampus
export const PRODUCTS = [
  {
    id: 1,
    name: "Laptop Ultrabook Mahasiswa 14\"",
    category: "Elektronik",
    price: 9450000,
    stock: 12,
    rating: 4.8,
    summary: "Ringan 1.2 kg, baterai 12 jam, cocok untuk ngoding dan kuliah."
  },
  {
    id: 2,
    name: "Keyboard Mekanikal Wireless 75%",
    category: "Aksesoris",
    price: 785000,
    stock: 27,
    rating: 4.9,
    summary: "Switch tactile senyap, koneksi multi-device Bluetooth & 2.4GHz."
  },
  {
    id: 3,
    name: "Monitor IPS 24\" 100Hz USB-C",
    category: "Elektronik",
    price: 1890000,
    stock: 8,
    rating: 4.7,
    summary: "Akurasi warna sRGB 99%, satu kabel USB-C untuk display dan daya."
  },
  {
    id: 4,
    name: "Tas Ransel Anti-Air 22L",
    category: "Perlengkapan",
    price: 420000,
    stock: 34,
    rating: 4.6,
    summary: "Kompartemen laptop empuk 15.6 inci dengan port pengisian eksternal."
  },
  {
    id: 5,
    name: "Headphone ANC Studio",
    category: "Audio",
    price: 1250000,
    stock: 15,
    rating: 4.8,
    summary: "Peredam bising aktif untuk fokus belajar di kafe atau perpustakaan."
  },
  {
    id: 6,
    name: "Stand Laptop Aluminium Lipat",
    category: "Aksesoris",
    price: 165000,
    stock: 50,
    rating: 4.9,
    summary: "Ergonomis dengan 6 tingkat ketinggian dan sirkulasi udara optimal."
  }
];

export const REVIEWS = [
  { id: 101, user: "Andi P.", rating: 5, comment: "Pengiriman cepat, performa sangat stabil untuk Docker dan VS Code." },
  { id: 102, user: "Siti R.", rating: 5, comment: "Layar tajam dan bobotnya ringan dibawa ke kampus tiap hari." },
  { id: 103, user: "Budi W.", rating: 4, comment: "Kualitas build solid, hanya charger bawaan sedikit besar." }
];

export function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

export async function simulateDelay(ms = 600) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getProductsWithDelay(ms = 600) {
  await simulateDelay(ms);
  return {
    generatedAt: new Date().toISOString(),
    items: PRODUCTS.map((p) => ({
      ...p,
      // Simulasi stok dinamis
      liveStock: Math.max(1, p.stock - Math.floor(Math.random() * 3))
    }))
  };
}

export async function getReviewsWithDelay(ms = 1800) {
  await simulateDelay(ms);
  return {
    fetchedAt: new Date().toISOString(),
    reviews: REVIEWS
  };
}
