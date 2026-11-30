# Ruang Stok v2.0 - Sistem Informasi Manajemen Inventaris Warung & Kasir

Aplikasi Sistem Informasi Manajemen (SIM) operasional warung yang mengintegrasikan **manajemen inventaris barang**, **pemantauan tanggal kedaluwarsa berbasis FEFO (First-Expired, First-Out)**, **rekomendasi daftar belanja otomatis**, serta **sistem kasir (POS) multi-item** dalam satu antarmuka terpadu.

## Pembaruan Utama v2.0

1. **Kebersihan Karakter & Encoding (Anti-Mojibake)**: Seluruh kode HTML, CSS, dan JavaScript menggunakan karakter ASCII murni, entitas HTML standar, serta ikon SVG presisi sehingga bebas dari karakter aneh saat dibuka atau diedit di IDE Antigravity maupun browser lintas platform.
2. **Arsitektur Hybrid Dual-Mode**:
   - **Mode Server API (Node.js + Express)**: Menyimpan data secara terpusat di `data/inventory.json` dengan antrean tulis aman (*write queue*) dan validasi server.
   - **Mode Lokal Browser (`localStorage`)**: Jika dibuka melalui pratinjau statis (seperti Live Preview di Antigravity) tanpa menjalankan `node server.js`, aplikasi otomatis beralih ke penyimpanan lokal browser dengan logika FEFO dan validator yang identik.
3. **Kasir POS Multi-Item**: Mendukung keranjang transaksi kasir dengan banyak barang dalam satu nota, perhitungan total belanja dan kembalian otomatis, pratinjau alokasi batch FEFO, serta pencegahan nota duplikat (*idempotency*).
4. **Kontrol Batch & Pemusnahan Kedaluwarsa**: Mendukung penarikan/pemusnahan batch kedaluwarsa (*write-off*) agar stok siap jual selalu akurat.

## Cara Menjalankan di Antigravity / Lokal

Prasyarat: Node.js versi 20 atau lebih baru.

```bash
npm install
npm start
```

Buka `http://localhost:3000` di browser.

## Daftar Endpoint API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| `GET` | `/api/health` | Mengecek status server API |
| `GET` | `/api/dashboard` | Mengambil seluruh snapshot produk, batch, dan riwayat |
| `POST` | `/api/products` | Menambahkan master barang baru |
| `POST` | `/api/stock-receipts` | Mencatat penerimaan stok / batch baru dari supplier |
| `POST` | `/api/pos-transactions` | Memproses transaksi kasir (1 item atau keranjang multi-item) |
| `POST` | `/api/batches/dispose` | Menarik/memusnahkan batch kedaluwarsa atau rusak |
| `GET` | `/api/purchase-list` | Mengambil daftar rekomendasi belanja dan estimasi biaya |
| `GET` | `/api/expiring` | Mengambil daftar batch aktif berdasarkan urutan kedaluwarsa |
| `POST` | `/api/demo/reset` | Mengembalikan data demonstrasi ke kondisi awal |
