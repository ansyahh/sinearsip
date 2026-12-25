<p align="center">
  <img src="public/sinearsip-logo.png" width="72" height="72" alt="Logo SineArsip" />
</p>

# SineArsip

SineArsip adalah katalog film untuk mencari tontonan, melihat trailer dan rating, serta menelusuri karya para aktor dari tahun ke tahun.

[Demo di Vercel](https://sinearsip.vercel.app)

## Fitur

- Carousel film trending dan katalog film mendatang.
- Pencarian judul dengan filter genre dan tahun rilis.
- Detail film dengan sinopsis, rating, trailer YouTube, dan daftar pemeran.
- Filmografi aktor dengan nama karakter, urutan tahun, dan navigasi per dekade.
- Informasi layanan langganan, sewa, dan beli yang tersedia di Indonesia.
- Koleksi Classics dengan film bisu domain publik yang diputar langsung. Sumber tiap versi tercantum di pemutar.
- Watchlist tanpa akun yang disimpan di browser.

## Menjalankan secara lokal

Siapkan Node.js dan npm, lalu jalankan `npm ci`. Salin `.env.example` menjadi `.env` dan isi `VITE_API_KEY` dengan API key TMDB. Nama variabel berawalan `VITE_` tersedia di JavaScript browser, jadi gunakan key yang memang diperuntukkan bagi klien web.

```bash
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Jalankan `npm run build` untuk menghasilkan build produksi di `dist/`, lalu `npm run preview` untuk memeriksanya secara lokal.

## Deploy ke Vercel

Hubungkan repositori GitHub ini ke proyek Vercel dengan preset **Vite** dan pilih `main` sebagai branch Production. Tambahkan `VITE_API_KEY` pada pengaturan environment **Production** sebelum build. Konfigurasi `vercel.json` meneruskan URL seperti `/actor/6193` dan `/moviedetail/27205` ke React Router.

## Menambahkan film ke pemutar

Tambahkan ID film TMDB dan URL video langsung ke objek `movieSources` di [`src/movies.js`](src/movies.js). Gunakan URL HTTPS dari penyimpanan video yang kamu kelola atau path lokal seperti `/films/contoh.mp4` untuk aset di `public/films/`. Browser memerlukan format yang didukung, seperti MP4 atau WebM. Tambahkan hanya film yang lisensinya mengizinkan penayangan di SineArsip.

Film yang punya sumber akan menampilkan tombol **Watch movie** pada halaman detail. Film lain tetap menampilkan opsi penyedia di Indonesia jika tersedia.

## Teknologi dan sumber data

SineArsip memakai React, React Router, Vite, dan CSS. Metadata film dan pemeran diambil dari [TMDB](https://www.themoviedb.org/). Data ketersediaan tontonan disediakan oleh [JustWatch](https://www.justwatch.com/id) melalui TMDB. Trailer diputar melalui YouTube.

## Kontributor

- Ardiansyah
- Iffatun Nisa Nasrullah
- Fadli Ahmad Yazid
