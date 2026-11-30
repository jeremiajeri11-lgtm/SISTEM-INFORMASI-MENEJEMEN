# Ruang Stok v3.0 - Sistem Informasi Inventaris Toko Firdaus

Aplikasi web Sistem Informasi Inventaris yang dirancang khusus untuk **Toko Firdaus** dengan batasan sistem (*system boundary*) yang berfokus murni pada **pengendalian fisik barang, pelacakan batch kedaluwarsa (FEFO), kartu stok, dan stock opname** tanpa mencampurkan modul kasir (POS) maupun akuntansi keuangan.

## Fitur Utama (100% Ranah Inventaris)
1. **Ringkasan Operasional Inventaris:** Pemantauan SKU aktif, total unit fisik layak edar, barang di bawah batas minimum (*reorder*), dan peringatan batch mendekati kedaluwarsa.
2. **Manajemen Stok & Batch (Inbound):** Pencatatan penerimaan barang dari pemasok lengkap dengan kode batch, nomor surat jalan, tanggal kedaluwarsa, dan kuantitas unit.
3. **Barang Keluar Berbasis FEFO (*First-Expired, First-Out*):** Pemotongan stok otomatis dari batch dengan tanggal kedaluwarsa terdekat untuk pengisian rak display, retur pemasok, atau pemakaian internal, disertai simulasi alokasi batch sebelum simpan dan validasi anti-duplikasi nomor dokumen.
4. **Kartu Stok (*Bin Card*):** Buku besar mutasi per barang yang mencatat kronologi stok masuk (+), keluar (-), penyesuaian opname (+/-), dan penarikan kedaluwarsa (-) beserta saldo akhir.
5. **Stock Opname:** Rekonsiliasi stok fisik rak/gudang dengan catatan sistem disertai berita acara selisih stok.
6. **Kontrol Kedaluwarsa & Penarikan (*Write-Off*):** Pemisahan otomatis batch layak edar dan batch kedaluwarsa serta prosedur penarikan stok kedaluwarsa.
7. **Daftar Belanja Ulang & Ekspor CSV:** Rekomendasi jumlah pengadaan ulang berdasarkan target stok ideal per pemasok dan unduhan laporan format CSV.

## Cara Menjalankan di Lokal
```bash
npm install
npm start
```
Buka `http://localhost:3000` di browser.

## Cara Deploy Online Gratis (Render)
1. Push repositori ini ke GitHub.
2. Buka dashboard **Render.com** -> klik **New +** -> pilih **Web Service**.
3. Hubungkan repositori GitHub proyek ini (konfigurasi `render.yaml` otomatis terbaca pada paket `Free`).
4. Klik **Create Web Service** dan tunggu hingga status berubah menjadi **Live**.
