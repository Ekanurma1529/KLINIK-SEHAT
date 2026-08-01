# Web Klinik — Vercel + Supabase + n8n + Telegram

Proyek ini **tidak menggunakan OpenAI**. Telegram hanya menerima notifikasi admin.

## Arsitektur

1. **Next.js**: tampilan web dan dashboard admin.
2. **Supabase**: Authentication dan database pasien, dokter, jadwal.
3. **n8n**: menerima webhook dari web dan mengirim notifikasi.
4. **Telegram**: bot penerima notifikasi, bukan chatbot.
5. **Vercel**: hosting web.

## Fitur

- Login admin menggunakan Supabase Auth.
- Dashboard jumlah pasien, dokter, jadwal, dan kunjungan hari ini.
- CRUD data pasien.
- CRUD data dokter.
- CRUD jadwal kunjungan dan status kunjungan.
- Notifikasi Telegram saat data dibuat, diubah, atau dihapus.
- Row Level Security Supabase.

## 1. Buat database Supabase

1. Buka proyek Supabase.
2. Masuk ke **SQL Editor**.
3. Buka file `supabase/schema.sql` dari proyek ini.
4. Salin seluruh SQL, lalu klik **Run**.
5. Masuk ke **Authentication > Users > Add user**.
6. Buat akun admin, contoh `admin@klinik.com` dan password Anda.

> Jangan gunakan service role key di browser. Web ini memakai anon/publishable key dengan RLS.

## 2. Atur workflow n8n

Anda dapat mengimpor file `n8n/workflow-klinik-notifikasi.json`.

Setelah import:

1. Buka node **Cek Secret**.
2. Ganti `GANTI_DENGAN_SECRET_YANG_SAMA_DENGAN_VERCEL` dengan secret bebas yang panjang, misalnya `klinik-2026-ubah-lagi-9x7...`.
3. Buka node **Kirim Notifikasi Telegram**.
4. Pilih credential Telegram bot yang sudah berhasil Anda tes.
5. Ganti `GANTI_CHAT_ID_ADMIN` dengan chat ID Telegram Anda.
6. Aktifkan workflow.
7. Salin **Production URL** dari node Webhook, bukan Test URL.

Contoh Production URL:

`https://akun-anda.app.n8n.cloud/webhook/klinik-notifikasi`

## 3. Atur web di komputer

Buka terminal di folder proyek:

```bash
npm install
```

Salin file environment:

Windows CMD:

```bat
copy .env.example .env.local
```

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Isi `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ANON_ATAU_PUBLISHABLE_KEY
N8N_WEBHOOK_URL=https://AKUN_ANDA.app.n8n.cloud/webhook/klinik-notifikasi
N8N_WEBHOOK_SECRET=SECRET_YANG_SAMA_DENGAN_NODE_CEK_SECRET
NEXT_PUBLIC_CLINIC_NAME=Klinik Sehat Bersama
```

Jalankan:

```bash
npm run dev
```

Buka `http://localhost:3000`.

## 4. Cara mendapatkan key Supabase

Di Supabase buka **Project Settings > API Keys**:

- `NEXT_PUBLIC_SUPABASE_URL`: Project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: anon key / publishable key.

Jangan masukkan service role key ke variabel `NEXT_PUBLIC_*`.

## 5. Deploy ke GitHub dan Vercel

```bash
git init
git add .
git commit -m "Web klinik"
git branch -M main
git remote add origin URL_REPOSITORY_GITHUB_ANDA
git push -u origin main
```

Di Vercel:

1. **Add New > Project**.
2. Pilih repository GitHub proyek ini.
3. Tambahkan seluruh environment variable dari `.env.local`.
4. Klik **Deploy**.
5. Setelah environment diubah, lakukan Redeploy.

## Alur notifikasi

Contoh ketika admin menambah jadwal:

`Form web → Supabase menyimpan jadwal → /api/notify memverifikasi login → webhook n8n → Telegram Send Message → admin menerima notifikasi`

## Catatan keamanan

- File `.env.local` sudah masuk `.gitignore`.
- Webhook n8n dilindungi `x-webhook-secret`.
- API notifikasi hanya menerima request yang membawa access token user Supabase yang valid.
- Data medis pada proyek nyata memerlukan kontrol akses, audit, backup, dan kebijakan privasi yang lebih ketat. Proyek ini cocok sebagai dasar UAS/prototipe.
