# SewaRapi Admin

Web pengelola platform (khusus admin):

- **Dashboard**: pendapatan, tenant baru, booking, konversi uji coba, toko yang perlu ditindaklanjuti.
- **Tenant**: cari, filter, ubah status dan kode toko, halaman detail per toko.
- **Langganan**: tagihan, cek status pembayaran, kirim pengingat.
- **Pengguna**: daftar akun (hanya baca).
- **WhatsApp**: status pengiriman, kirim ulang pesan yang gagal.
- **Log aktivitas**: jejak perubahan di platform.

Datanya diambil dari API `/api/admin/*` di proyek `sewarapi`.

## Menjalankan di lokal

1. Backend (`../sewarapi`): `php artisan migrate`, lalu `php artisan serve` (port 8000).
2. Di folder ini: `npm install`, lalu `npm run dev` dan buka http://localhost:5173.

Masuk memakai email dan kata sandi akun admin (tabel `admins`, terpisah dari `users`).
Buat admin baru, atau ganti kata sandinya, dengan `php artisan admin:create` di backend.

Jika backend tidak di port 8000, salin `.env.example` ke `.env` dan ubah `API_PROXY_TARGET`.

## Produksi

- Build dengan `VITE_API_URL=https://domain-backend npm run build`, lalu sajikan folder `dist/` lewat HTTPS.
- Di backend set `ADMIN_URL=https://domain-admin` (dipakai untuk CORS), lalu `php artisan config:cache`.
- Token login berlaku 8 jam (`ADMIN_TOKEN_MINUTES` di backend) dan disimpan per tab browser.
