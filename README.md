# DuitKu — PWA with WhatsApp Integration

Aplikasi Manajemen Keuangan pribadi yang terintegrasi dengan WhatsApp menggunakan Meta Cloud API, dideploy di Railway, dan menggunakan Supabase sebagai database.

## Fitur Utama
- **WhatsApp Sync:** Catat transaksi langsung melalui pesan WhatsApp.
- **PWA (Progressive Web App):** Instal di HP dan gunakan secara offline.
- **Cloud Sync:** Data tersinkronisasi otomatis antara perangkat dan database Supabase.
- **Laporan PDF:** Export laporan keuangan bulanan atau total.

## Cara Menjalankan Secara Lokal

### 1. Persiapan Database (Supabase)
1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka menu **SQL Editor** dan jalankan isi dari file `schema.sql` untuk membuat tabel yang diperlukan.
3. Dapatkan **Project URL** dan **Anon Key** dari menu **Settings > API**.

### 2. Persiapan WhatsApp (Meta Cloud API)
1. Buat aplikasi di [Meta for Developers](https://developers.facebook.com).
2. Tambahkan produk **WhatsApp** ke aplikasi Anda.
3. Dapatkan **Temporary Access Token**, **Phone Number ID**, dan tentukan **Verify Token** Anda sendiri.
4. Set up **Webhook** dan arahkan ke URL server Anda (misalnya: `https://domain-anda.railway.app/webhook`).

### 3. Konfigurasi Environment
Buat file `.env` (copy dari `.env.example`) dan isi variabel berikut:
```env
SUPABASE_URL=url_supabase_anda
SUPABASE_KEY=key_anon_supabase_anda
WHATSAPP_TOKEN=token_meta_anda
WHATSAPP_PHONE_NUMBER_ID=id_nomor_meta_anda
VERIFY_TOKEN=token_verifikasi_webhook_pilihan_anda
APP_SECRET=meta_app_secret_anda
```

### 4. Menjalankan Server
```bash
npm install
npm start
```
Aplikasi akan berjalan di `http://localhost:3000`.

## Cara Penggunaan di WhatsApp
Kirim pesan ke nomor WhatsApp yang telah dikonfigurasi dengan format:
- `Masuk [jumlah] [deskripsi]` (Contoh: `Masuk 50000 Gaji`)
- `Keluar [jumlah] [deskripsi]` (Contoh: `Keluar 15000 Bakso`)

## Deployment ke Railway
1. Push kode ini ke GitHub.
2. Hubungkan repositori GitHub ke [Railway](https://railway.app).
3. Tambahkan semua variabel environment di atas ke menu **Variables** di Railway.
4. Railway akan otomatis mendeteksi `Procfile` dan menjalankan aplikasi.
