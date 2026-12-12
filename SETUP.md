# DuniaKomik — setup admin upload

Versi ini menambahkan dashboard admin. Website statis GitHub Pages **tidak menyimpan file upload sendiri**; Supabase dipakai untuk login admin, database komik/chapter/halaman, dan penyimpanan gambar.

## 1. Buat project Supabase
Buka https://supabase.com/ dan buat project. Simpan Project URL dan publishable/anon key dari **Project Settings → API**. Jangan pernah menaruh `service_role` key di website atau membagikannya.

## 2. Buat tabel dan bucket
Buka **SQL Editor → New query**, tempel seluruh isi `supabase-setup.sql`, lalu jalankan.

## 3. Buat akun admin
Di Supabase buka **Authentication → Users → Add user**. Buat email dan password admin. Setelah user dibuat, salin User UID. Di SQL Editor jalankan:
```sql
insert into public.admin_users(user_id) values ('GANTI_DENGAN_USER_UID');
```
Jangan aktifkan pendaftaran publik. Hanya buat akun admin sendiri.

## 4. Isi konfigurasi
Buka `config.js`, ganti:
- `TEMPEL_PROJECT_URL_DI_SINI`
- `TEMPEL_PUBLISHABLE_OR_ANON_KEY_DI_SINI`

Gunakan hanya Project URL dan publishable/anon key. Jangan gunakan `service_role` key.

## 5. Upload ke GitHub
Unggah dan commit semua file dari folder ini ke repository yang sama, dengan `index.html` di root. Aktifkan/biarkan GitHub Pages dari branch `main`, folder `/ (root)`.

## 6. Gunakan dashboard
Buka `https://USERNAME.github.io/NAMA-REPOSITORY/admin.html`, login dengan akun admin. Upload cover komik, lalu pilih komik untuk menambahkan chapter dan gambar halaman.

Catatan:
- File gambar akan tersimpan di Supabase Storage.
- Komik/chapter tersimpan di database dan tampil di katalog publik.
- Urutkan nama gambar sebelum memilih beberapa file agar halaman masuk sesuai urutan.
- Publikasikan hanya karya sendiri atau karya yang izin publikasinya jelas.
- Jangan bagikan password admin atau key rahasia.
